import React, { useState } from 'react';
import { slice, rows, FACILITIES, ALERTS, avg, nf, money, compact, fmtDay, forecast, futureDates } from '../data.js';
import { C, Panel, Kpi, Chart, Tabs, Table, Pill, Meter, Stats, useApp, bucket, xy, donut, hbar, useTick, wobble, toneOf } from '../ui.jsx';
import { Flow, SiteMap } from '../flows.jsx';
import { Board } from '../Board.jsx';
import Sim from '../Sim.jsx';

/* [id, label, x, y, share of intake, pressure bar, temp C, tank %, quality, pump, valve] */
const NODES = [
  ['sea', 'Seawater intake', 10, 20, 0.55, 3.2, 22, null, 'TDS 38,000 mg/L', 'Running 2 of 3', 'Open 100%'],
  ['well', 'Well and municipal', 10, 120, 0.45, 4.1, 26, null, 'TDS 1,200 mg/L', 'Running 1 of 2', 'Open 80%'],
  ['treat', 'Pre-treatment', 185, 70, 1, 5.6, 25, null, 'Turbidity 0.6 NTU', 'Running 2 of 2', 'Open 92%'],
  ['ro', 'Reverse osmosis', 360, 70, 0.72, 58, 27, null, 'TDS 180 mg/L', 'Running 3 of 4', 'Open 75%'],
  ['tank', 'Treated storage', 535, 70, 0.98, 2.1, 27, 68, 'Conductivity 310 µS/cm', 'Standby', 'Open 100%'],
  ['cool', 'Cooling towers', 720, 10, 0.55, 4.8, 33, 74, 'pH 8.1', 'Running 3 of 3', 'Open 88%'],
  ['boil', 'Boiler feedwater', 720, 80, 0.25, 42, 104, 61, 'Silica 0.02 mg/L', 'Running 2 of 2', 'Open 64%'],
  ['proc', 'Process use', 720, 150, 0.18, 6.0, 31, null, 'pH 7.4', 'Running 1 of 2', 'Open 70%'],
  ['wwt', 'Wastewater plant', 720, 250, 0.46, 2.4, 30, 52, 'COD 84 mg/L', 'Running 2 of 3', 'Open 90%'],
  ['recy', 'Recycle unit', 450, 250, 0.33, 7.2, 29, 47, 'TDS 420 mg/L', 'Running 2 of 2', 'Open 82%'],
  ['disc', 'Discharge outfall', 900, 250, 0.13, 1.4, 28, null, 'Oil in water 6 ppm', 'Gravity flow', 'Open 55%'],
];
const LINKS = [['sea', 'treat'], ['well', 'treat'], ['treat', 'ro'], ['ro', 'tank'], ['tank', 'cool'], ['tank', 'boil'], ['tank', 'proc'], ['proc', 'wwt', C.violet], ['wwt', 'recy', C.green], ['recy', 'treat', C.green], ['wwt', 'disc', C.amber]];

export default function Water() {
  const { fac, setFac, range, open } = useApp();
  const [node, setNode] = useState('ro');
  const [mode, setMode] = useState('Daily');
  const t = useTick(2000);
  const { cur, prev } = slice(fac, range.days);
  const a = (f) => avg(cur, f), p = (f) => avg(prev, f);
  const k = (label, unit, f, color, extra = {}) => <Kpi label={label} unit={unit} color={color} cur={a(f)} prev={p(f)} series={cur.map(f)} format={compact} lowerBetter {...extra} />;
  const hourly = a((r) => r.water) / 24;
  const info = NODES.find((x) => x[0] === node);
  const nodes = NODES.map((x, i) => ({ id: x[0], label: x[1], x: x[2], y: x[3], w: x[0] === 'disc' ? 140 : 150, sub: `${nf(wobble(hourly * x[4], t, i))} m³/h${x[7] ? `, tank ${x[7]}%` : ''}`, color: x[0] === 'proc' ? C.warn : C.green }));
  const facs = fac === 'ALL' ? FACILITIES : FACILITIES.filter((f) => f.id === fac);
  const waterOf = (id) => avg(slice(id, range.days).cur, (r) => r.water);
  const b = (f) => bucket(cur, mode, f);
  const hist = rows(fac).slice(-60);
  const fc = forecast(rows(fac).map((r) => r.water), 30);
  const night = Array.from({ length: 14 }, (_, i) => {
    const base = hourly * 0.72;
    return +(base * (1 + 0.02 * Math.sin(i * 1.7)) + (i > 8 ? base * 0.018 * (i - 8) : 0)).toFixed(1);
  });
  const pumps = [['P-WI-01', 'Seawater lift', 'sea', 84], ['P-RO-03', 'RO high pressure', 'ro', 71], ['P-CW-02', 'Cooling circulation', 'cool', 88], ['P-BF-01', 'Boiler feed', 'boil', 91], ['P-WW-02', 'Effluent transfer', 'wwt', 66], ['P-RC-01', 'Recycle return', 'recy', 86]]
    .map(([id, name, stage, eff], i) => ({ id, name, stage, eff, flow: wobble(hourly * (0.12 + i * 0.03), t, i), status: eff < 70 ? 'Watch' : 'Running' }));
  const quality = [['Turbidity after pre-treatment', 0.6, 1, 'NTU'], ['RO permeate TDS', 180, 250, 'mg/L'], ['Boiler feed silica', 0.02, 0.05, 'mg/L'], ['Discharge oil in water', 6, 15, 'ppm'], ['Discharge COD', 84, 125, 'mg/L']];

  return (
    <div className="grid">
      <Panel span={12} title="Water management board" note="Click a card in the picture or a tab under it" className="flush"><Board id="water" /></Panel>
      <Panel span={12} title="Water simulator" note="Move the sliders, then run 24 hours. Simulated."><Sim id="water" /></Panel>
      <div className="kpis s12 four">
        {k('Total consumption', 'm³/d', (r) => r.water, C.cyan)}
        {k('Freshwater', 'm³/d', (r) => r.fresh, C.blue)}
        {k('Recycled water', 'm³/d', (r) => r.recycled, C.green, { lowerBetter: false })}
        {k('Produced water', 'm³/d', (r) => r.produced, C.amber)}
        {k('Wastewater volume', 'm³/d', (r) => r.waste, C.violet)}
        {k('Treatment efficiency', '%', (r) => 89 + (r.recycled / r.water) * 16, C.green, { lowerBetter: false, format: (v) => v.toFixed(2) })}
        {k('Daily water cost', '', (r) => r.waterCost, C.violet, { format: money })}
        {k('Water reuse rate', '%', (r) => (r.recycled / r.water) * 100, C.cyan, { lowerBetter: false, format: (v) => v.toFixed(1) })}
      </div>

      <Panel span={9} title="Water process flow" note="Sources, treatment, storage, use, wastewater and recycling. Select a stage.">
        <Flow width={1050} height={340} nodes={nodes} links={LINKS} selected={node} onSelect={setNode} />
      </Panel>
      <Panel span={3} title={info[1]} note="Simulated instrument values">
        <Stats items={[
          ['Flow rate', nf(wobble(hourly * info[4], t, 1)) + ' m³/h'], ['Pressure', nf(wobble(info[5], t, 2), 1) + ' bar'], ['Temperature', nf(wobble(info[6], t, 3, 0.008), 1) + ' °C'],
          ['Tank level', info[7] ? info[7] + '%' : 'No tank'], ['Water quality', info[8]], ['Pump status', info[9]], ['Valve status', info[10]],
        ]} />
      </Panel>

      <Panel span={8} title="Consumption trend" note="m³" actions={<Tabs options={['Daily', 'Weekly', 'Monthly']} value={mode} onChange={setMode} />}>
        <Chart option={xy(b((r) => r.fresh).labels, [{ name: 'Freshwater', type: 'bar', stack: 'w', color: C.blue, data: b((r) => r.fresh).values }, { name: 'Recycled', type: 'bar', stack: 'w', color: C.green, data: b((r) => r.recycled).values }])} />
      </Panel>
      <Panel span={4} title="Use by system" note="Share of consumption">
        <Chart option={donut([['Cooling water', 0.52], ['Boiler feed', 0.23], ['Process', 0.17], ['Utility and domestic', 0.08]].map(([name, s]) => ({ name, value: Math.round(a((r) => r.water) * s) })))} />
      </Panel>

      <Panel span={4} title="Leakage detection" note="Minimum night flow, last 14 nights (m³/h)">
        <Chart height={180} option={xy(night.map((_, i) => `N-${13 - i}`), [{ name: 'Night flow', data: night, area: true, color: C.warn }])} />
        <p className="callout warn">Night flow is up {((night[13] / night[5] - 1) * 100).toFixed(1)}% over 8 nights. Survey the cooling water header and blowdown valve.</p>
      </Panel>
      <Panel span={4} title="30-day demand forecast" note="m³ per day">
        <Chart height={220} option={xy([...hist.map((r) => fmtDay(r.date)), ...futureDates(30)], [{ name: 'Actual', data: [...hist.map((r) => Math.round(r.water)), ...Array(30).fill(null)] }, { name: 'Forecast', dashed: true, color: C.violet, data: [...Array(60).fill(null), ...fc.map(Math.round)] }])} />
      </Panel>
      <Panel span={4} title="Recycling optimisation" note="Against a 45% reuse target">
        <Meter label="Current reuse" value={(a((r) => r.recycled) / a((r) => r.water)) * 100} max={45} color={C.green} />
        <ul className="list recs">
          <li><div><span>Raise cooling tower cycles from 4 to 5</span><b className="up">-{compact(a((r) => r.water) * 0.031)} m³/d</b></div></li>
          <li><div><span>Route RO reject to utility washdown</span><b className="up">-{compact(a((r) => r.water) * 0.018)} m³/d</b></div></li>
          <li><div><span>Recover clean steam condensate</span><b className="up">-{compact(a((r) => r.water) * 0.022)} m³/d</b></div></li>
        </ul>
      </Panel>

      <Panel span={7} title="Pump performance">
        <Table rows={pumps} onRow={(r) => setNode(r.stage)} cols={[['Tag', (r) => <b>{r.id}</b>], ['Service', (r) => r.name], ['Flow m³/h', (r) => nf(r.flow)], ['Efficiency', (r) => r.eff + '%'], ['Status', (r) => <Pill tone={toneOf(r.status)}>{r.status}</Pill>]]} />
      </Panel>
      <Panel span={5} title="Water quality against limits">
        {quality.map(([name, v, lim, u]) => <Meter key={name} label={name} value={v} max={lim} color={v / lim > 0.8 ? C.warn : C.green} right={`${v} / ${lim} ${u}`} />)}
      </Panel>

      <Panel span={5} title="Intake and discharge map" note="Select a facility to filter"><SiteMap value={waterOf} unit="m³" color={C.blue} onPick={(id) => setFac(fac === id ? 'ALL' : id)} /></Panel>
      <Panel span={4} title="Consumption by facility" note="m³ per day"><Chart option={hbar(facs.map((f) => f.short), facs.map((f) => Math.round(waterOf(f.id))), C.blue)} /></Panel>
      <Panel span={3} title="Abnormal consumption alerts">
        <ul className="list">
          {ALERTS.filter((x) => x.id === 'A3').map((x) => <li key={x.id}><button onClick={() => open({ type: 'alert', alert: x })}><Pill tone="warn">{x.time}</Pill><span>{x.title}</span></button></li>)}
        </ul>
        <Stats items={[['Discharge permit', 'Within limits', 'up'], ['Last outfall sample', '28 Dec 06:00'], ['Samples passed, 30 days', '30 of 30']]} />
      </Panel>
    </div>
  );
}
