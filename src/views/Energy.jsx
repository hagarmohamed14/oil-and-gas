import React, { useState } from 'react';
import { slice, rows, FACILITIES, SOURCES, TARIFF, EQUIPMENT, avg, sum, nf, money, compact, fmtDay, forecast } from '../data.js';
import { C, SERIES, Panel, Kpi, Chart, Tabs, Table, Pill, Meter, useApp, bucket, xy, hbar, tooltip, useTick, wobble } from '../ui.jsx';
import { Flow, SiteMap } from '../flows.jsx';
import { Board } from '../Board.jsx';
import Sim from '../Sim.jsx';

const UNITS = { OFF: ['Separation', 'Gas compression', 'Water injection'], FLD: ['Artificial lift', 'Gathering', 'Injection'], GAS: ['Sweetening', 'Dehydration', 'NGL recovery'], REF: ['Crude distillation', 'FCC', 'Hydrotreating', 'Reforming'], PET: ['Cracker', 'Polymerisation', 'Utilities'], STO: ['Tank mixing', 'Transfer'], PIP: ['Pump stations', 'Cathodic protection'], EXP: ['Loading', 'Vapour recovery'] };
const SPLIT = [0.38, 0.27, 0.21, 0.14];

export default function Energy() {
  const { fac, setFac, range, open } = useApp();
  const [mode, setMode] = useState('Daily');
  const t = useTick(2000);
  const { cur, prev } = slice(fac, range.days);
  const a = (f) => avg(cur, f), p = (f) => avg(prev, f);
  const k = (label, unit, f, color, extra = {}) => <Kpi label={label} unit={unit} color={color} cur={a(f)} prev={p(f)} series={cur.map(f)} format={compact} lowerBetter {...extra} />;
  const facs = fac === 'ALL' ? FACILITIES : FACILITIES.filter((f) => f.id === fac);
  const mwhOf = (id) => avg(slice(id, range.days).cur, (r) => r.mwh);
  const total = a((r) => r.mwh);
  const src = SOURCES.map(([key, name]) => ({ key, name, v: a((r) => r.energy[key]), cost: a((r) => r.energy[key]) * TARIFF[key] }));
  const units = facs.flatMap((f) => UNITS[f.id].map((u, i) => {
    const w = SPLIT.slice(0, UNITS[f.id].length);
    return { name: `${f.short}: ${u}`, v: (mwhOf(f.id) * w[i]) / sum(w) };
  })).sort((x, y) => y.v - x.v).slice(0, 10);

  const sankey = {
    tooltip: { ...tooltip, trigger: 'item', valueFormatter: (v) => nf(v) + ' MWh/d' },
    series: [{
      type: 'sankey', left: 4, right: 110, top: 8, bottom: 8, nodeGap: 10, emphasis: { focus: 'adjacency' }, lineStyle: { color: 'gradient', opacity: 0.35 },
      label: { color: C.text, fontSize: 11 },
      data: [...src.map((s, i) => ({ name: s.name, itemStyle: { color: SERIES[i] } })), { name: 'Site energy bus', itemStyle: { color: C.violet } }, ...facs.map((f) => ({ name: f.short, itemStyle: { color: '#777' } }))],
      links: [...src.map((s) => ({ source: s.name, target: 'Site energy bus', value: Math.round(s.v) })), ...facs.map((f) => ({ source: 'Site energy bus', target: f.short, value: Math.round(mwhOf(f.id)) }))],
    }],
  };
  const b = bucket(cur, mode, (r) => r.mwh);
  const stacked = xy(b.labels, SOURCES.map(([key, name]) => ({ name, type: 'bar', stack: 's', data: bucket(cur, mode, (r) => r.energy[key]).values })));
  const baseValue = avg(rows(fac).slice(-730, -365), (r) => r.mwh);
  const hours = Array.from({ length: 24 }, (_, h) => h);
  const shape = (h) => 0.86 + 0.13 * Math.sin(((h - 7) / 24) * Math.PI * 2) + 0.05 * Math.exp(-((h - 19) ** 2) / 6);
  const scale = total / 24 / avg(hours, shape);
  const load = xy(hours.map((h) => String(h).padStart(2, '0') + ':00'), [
    { name: 'Load today (MW)', data: hours.map((h) => +(scale * shape(h)).toFixed(1)), area: true },
    { name: 'Predicted tomorrow', data: hours.map((h) => +(scale * shape(h) * (1.018 + 0.012 * Math.sin(h))).toFixed(1)), color: C.amber, dashed: true },
  ]);
  const peak = Math.max(...hours.map((h) => scale * shape(h) * (1.018 + 0.012 * Math.sin(h))));
  const barrels = (r) => r.boe || 1;
  const eff = xy(cur.map((r) => fmtDay(r.date)), [{ name: 'kWh per boe', data: cur.map((r) => +((r.mwh * 1000) / barrels(r)).toFixed(2)), area: true, color: C.violet }]);
  const hasBoe = a((r) => r.boe) > 0;
  const limit = avg(cur, (r) => r.mwh) * 1.04;
  const abnormal = cur.filter((r) => r.mwh > limit).slice(-5).reverse();
  const eq = EQUIPMENT.filter((e) => (fac === 'ALL' || e.fid === fac) && ['Pump', 'Compressor', 'Turbine', 'Motor', 'Furnace'].includes(e.type));
  const kw = { Pump: 640, Compressor: 4200, Turbine: 900, Motor: 310, Furnace: 7800 };

  return (
    <div className="grid">
      <Panel span={12} title="Energy management board" note="Click a card in the picture or a tab under it" className="flush"><Board id="energy" /></Panel>
      <Panel span={12} title="Energy simulator" note="Move the sliders, then run 24 hours. Simulated."><Sim id="energy" /></Panel>
      <div className="kpis s12 four">
        {k('Electricity (grid + solar)', 'MWh/d', (r) => r.energy.grid + r.energy.solar, C.cyan)}
        {k('Gas fuel', 'MWh/d', (r) => r.energy.gas, C.violet)}
        {k('Diesel', 'kL/d', (r) => r.energy.diesel / 3.6, C.amber)}
        {k('Steam demand', 't/d', (r) => (r.energy.whr + r.energy.gas * 0.3) * 1.4, C.blue)}
        {k('Renewable share', '%', (r) => (r.energy.solar / r.mwh) * 100, C.green, { lowerBetter: false, format: (v) => v.toFixed(2) })}
        {k('Daily energy cost', '', (r) => r.energyCost, C.violet, { format: money })}
        {hasBoe && k('Energy cost per boe', '$', (r) => r.energyCost / barrels(r), C.amber, { format: (v) => v.toFixed(2) })}
        {k('Peak demand', 'MW', (r) => (r.mwh / 24) * 1.14, C.red, { format: (v) => nf(v) })}
      </div>

      <Panel span={12} title="Energy flow" note="Sources to consumers, average MW this period">
        <Flow height={360}
          nodes={[
            ...src.map((s, i) => ({ id: s.key, label: s.name.replace(' generators', ' gensets').replace('Waste heat recovery', 'Waste heat'), sub: `${nf(s.v / 24, 1)} MW`, x: 10, y: 10 + i * 70, w: 170, color: SERIES[i] })),
            { id: 'bus', label: 'Distribution', sub: `${nf(total / 24)} MW total`, x: 420, y: 150, w: 160, color: C.violet },
            { id: 'proc', label: 'Process units', sub: `${nf((total * 0.62) / 24)} MW`, x: 810, y: 40, w: 170 },
            { id: 'util', label: 'Utilities', sub: `${nf((total * 0.26) / 24)} MW`, x: 810, y: 150, w: 170 },
            { id: 'aux', label: 'Buildings and losses', sub: `${nf((total * 0.12) / 24)} MW`, x: 810, y: 260, w: 170, color: C.warn },
          ]}
          links={[...src.map((s, i) => [s.key, 'bus', SERIES[i]]), ['bus', 'proc'], ['bus', 'util'], ['bus', 'aux', C.amber]]}
        />
      </Panel>

      <Panel span={7} title="Sankey energy distribution" note="MWh per day"><Chart option={sankey} height={340} /></Panel>
      <Panel span={5} title="Facility energy map" note="Select a facility to filter every view"><SiteMap value={mwhOf} unit="MWh" color={C.amber} onPick={(id) => setFac(fac === id ? 'ALL' : id)} /></Panel>

      <Panel span={8} title="Consumption by source" note="MWh" actions={<Tabs options={['Daily', 'Weekly', 'Monthly']} value={mode} onChange={setMode} />}><Chart option={stacked} height={270} /></Panel>
      <Panel span={4} title="Energy sources" note="Share and daily cost">
        {src.map((s, i) => <Meter key={s.key} label={`${s.name}, ${money(s.cost)}`} value={(s.v / total) * 100} color={SERIES[i]} />)}
      </Panel>

      <Panel span={6} title="Load profile and peak prediction" note={`Predicted peak tomorrow: ${nf(peak)} MW around 13:00`}><Chart option={load} /></Panel>
      <Panel span={6} title="Baseline vs actual" note="Baseline is the average of the year before last"><Chart option={xy(b.labels, [{ name: 'Actual MWh', data: b.values, area: true }, { name: 'Baseline', data: b.values.map(() => Math.round(baseValue * (mode === 'Daily' ? 1 : mode === 'Weekly' ? 7 : 30))), color: C.amber, dashed: true }])} /></Panel>

      <Panel span={4} title="Consumption by facility" note="MWh per day"><Chart option={hbar(facs.map((f) => f.short), facs.map((f) => Math.round(mwhOf(f.id))), C.cyan)} /></Panel>
      <Panel span={4} title="Top production units" note="MWh per day"><Chart option={hbar(units.map((u) => u.name), units.map((u) => Math.round(u.v)))} /></Panel>
      <Panel span={4} title="Energy intensity trend" note={hasBoe ? 'kWh per barrel of oil equivalent' : 'This facility has no production volume'}>{hasBoe ? <Chart option={eff} /> : <p className="empty">Intensity is calculated for producing and processing sites.</p>}</Panel>

      <Panel span={7} title="Equipment energy performance" note="Live-style simulated readings">
        <Table rows={eq} onRow={(e) => open({ type: 'equipment', id: e.id })} cols={[
          ['Tag', (e) => <b>{e.id}</b>], ['Equipment', (e) => e.name], ['Power kW', (e) => nf(wobble((kw[e.type] * e.load) / 100, t, e.health))], ['Load', (e) => e.load + '%'],
          ['Efficiency', (e) => <Pill tone={e.health < 70 ? 'bad' : e.health < 80 ? 'warn' : 'ok'}>{nf(68 + e.health * 0.22, 1)}%</Pill>],
        ]} />
      </Panel>
      <Panel span={5} title="Abnormal consumption" note="Days more than 4% above the period average">
        <ul className="list">
          {abnormal.map((r) => <li key={r.date}><div><Pill tone="warn">{fmtDay(r.date)}</Pill><span>{compact(r.mwh)} MWh</span><b>+{((r.mwh / avg(cur, (x) => x.mwh) - 1) * 100).toFixed(1)}%</b></div></li>)}
          {!abnormal.length && <li className="empty">No abnormal days in this period.</li>}
        </ul>
        <h4>Savings opportunities</h4>
        <ul className="list recs">
          {[['Recover more flue gas heat on crude furnace F-101', 0.018], ['Wash export compressor K-204 to restore efficiency', 0.009], ['Shift batch pumping out of the evening peak', 0.006], ['Fit variable speed drives on cooling water motors', 0.008]].map(([x, f]) => (
            <li key={x}><div><span>{x}</span><b className="up">{money(a((r) => r.energyCost) * 365 * f)}/yr</b></div></li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
