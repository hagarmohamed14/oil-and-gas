import React, { useState } from 'react';
import { slice, rows, FACILITIES, EQUIPMENT, avg, sum, nf, money, compact, fmtDay, forecast, futureDates, facility } from '../data.js';
import { C, Panel, Kpi, Chart, Table, Pill, Meter, useApp, xy, hbar, tooltip, axisX, axisY, toneOf } from '../ui.jsx';
import { Board } from '../Board.jsx';
import Sim from '../Sim.jsx';

export const oeeOf = (r) => r.availability * (r.plan ? Math.min(1, (r.boe / r.plan) * (r.availability < 97 ? 1.02 : 0.97)) : 0.97) * 0.985;

export default function Efficiency() {
  const { fac, range, open } = useApp();
  const [pick, setPick] = useState('P-201');
  const { cur, prev } = slice(fac, range.days);
  const a = (f) => avg(cur, f), p = (f) => avg(prev, f);
  const eq = EQUIPMENT.filter((e) => fac === 'ALL' || e.fid === fac);
  const k = (label, unit, f, color, extra = {}) => <Kpi label={label} unit={unit} color={color} cur={a(f)} prev={p(f)} series={cur.map(f)} {...extra} />;
  const labels = cur.map((r) => fmtDay(r.date));
  const hasProd = a((r) => r.boe) > 0;
  const gap = a((r) => r.plan) - a((r) => r.boe);
  const lossBase = Math.max(Math.abs(gap), a((r) => r.plan) * 0.012);
  const losses = [['Unplanned downtime', 0.42], ['Planned maintenance', 0.23], ['Reduced rate', 0.18], ['Feed constraints', 0.1], ['Off-spec product', 0.07]];
  const facs = (fac === 'ALL' ? FACILITIES : [facility(fac)]).map((f) => {
    const s = slice(f.id, range.days).cur;
    return { ...f, avail: avg(s, (r) => r.availability), down: sum(s, (r) => r.downtime), util: f.oil + f.gas + f.throughput ? avg(s, (r) => (r.boe / r.plan) * 100) : null, cost: avg(s, (r) => r.boe) ? sum(s, (r) => r.opex) / sum(s, (r) => r.boe) : null };
  });
  const units = [['Crude distillation', 96, 92], ['Catalytic cracker', 93, 97], ['Hydrotreater', 91, 84], ['Reformer', 89, 81], ['Product blending', 88, 66], ['Sulphur recovery', 94, 91], ['Gas sweetening', 95, 88], ['Ethylene cracker', 90, 94]];
  const hist = rows(fac).slice(-60);
  const fc = forecast(rows(fac).map((r) => r.boe), 30);
  const scatter = {
    tooltip: { ...tooltip, trigger: 'item', formatter: (q) => `${q.data[2]}<br/>Failure probability ${q.data[1]}%<br/>Remaining life ${q.data[0]} days` },
    grid: { left: 10, right: 20, top: 14, bottom: 30, containLabel: true },
    xAxis: axisY({ name: 'Remaining useful life, days', nameLocation: 'middle', nameGap: 26 }), yAxis: axisY({ name: '% failure', nameGap: 6 }),
    series: [{ type: 'scatter', symbolSize: (d) => 9 + d[1] / 3, data: eq.map((e) => ({ value: [e.rul, e.failure, e.id], itemStyle: { color: e.status === 'Critical' ? C.red : e.status === 'Watch' ? C.warn : C.cyan } })) }],
  };
  // echarts formatter receives value arrays when data items are objects
  scatter.tooltip.formatter = (q) => `${q.value[2]}<br/>Failure probability ${q.value[1]}%<br/>Remaining life ${q.value[0]} days`;
  const sel = eq.find((e) => e.id === pick) || eq[0];

  return (
    <div className="grid">
      <Panel span={12} title="Reliability picture board" note="Click a card in the picture or a tab under it" className="flush"><Board id="rel" /></Panel>
      <Panel span={12} title="Performance picture board" note="Click a card in the picture or a tab under it" className="flush"><Board id="perf" /></Panel>
      <Panel span={12} title="OEE picture board" note="Click a card in the picture or a tab under it" className="flush"><Board id="oee" /></Panel>
      <Panel span={12} title="OEE picture simulator" note="Move the sliders, then run 24 hours. Simulated."><Sim id="oee" /></Panel>
      <Panel span={12} title="Process picture board" note="Click a card in the picture or a tab under it" className="flush"><Board id="popt" /></Panel>
      <Panel span={12} title="Process picture simulator" note="Move the sliders, then run 24 hours. Simulated."><Sim id="popt" /></Panel>
      <div className="kpis s12 four">
        {k('OEE', '%', oeeOf, C.violet)}
        {k('Operational efficiency index', '%', (r) => r.efficiency, C.cyan)}
        {k('Plant availability', '%', (r) => r.availability, C.green)}
        {k('Equipment reliability', '%', (r) => 100 - (100 - r.availability) * 0.62, C.blue)}
        {k('Production yield', '%', (r) => 92 + r.availability * 0.05, C.cyan)}
        {k('Throughput', 'boe/d', (r) => r.boe, C.amber, { format: compact })}
        {k('Downtime', 'h/d', (r) => r.downtime, C.red, { lowerBetter: true, format: (v) => v.toFixed(2) })}
        {k('Maintenance performance', '%', (r) => 78 + r.availability * 0.15 - r.downtime * 0.2, C.violet)}
      </div>

      {hasProd && <>
        <Panel span={8} title="Actual vs planned production" note="boe per day"><Chart option={xy(labels, [{ name: 'Actual', data: cur.map((r) => Math.round(r.boe)), type: 'bar', color: C.violet }, { name: 'Plan', data: cur.map((r) => Math.round(r.plan)), color: C.amber }])} /></Panel>
        <Panel span={4} title="Production losses" note={`About ${compact(lossBase)} boe/d by cause`}><Chart option={hbar(losses.map((l) => l[0]), losses.map((l) => Math.round(lossBase * l[1])), C.red)} /></Panel>
      </>}

      <Panel span={5} title="Bottleneck analysis" note="Unit load against capacity. Above 90% constrains the chain.">
        {units.map(([n, , load]) => <Meter key={n} label={n + (load > 92 ? ' (bottleneck)' : '')} value={load} color={load > 92 ? C.red : load > 85 ? C.warn : C.cyan} />)}
      </Panel>
      <Panel span={7} title="Unit-level performance">
        <Table rows={units} cols={[['Unit', (u) => u[0]], ['Availability', (u) => u[1] + '%'], ['Load', (u) => u[2] + '%'], ['Specific energy', (u) => nf(1.1 + (100 - u[1]) / 9, 2) + ' GJ/t'], ['State', (u) => <Pill tone={u[2] > 92 ? 'bad' : u[1] < 90 ? 'warn' : 'ok'}>{u[2] > 92 ? 'Constrained' : u[1] < 90 ? 'Watch' : 'Healthy'}</Pill>]]} />
        <h4>Process optimisation</h4>
        <ul className="list recs">
          <li><div><span>Debottleneck the catalytic cracker air blower</span><b className="up">+2,100 bbl/d</b></div></li>
          <li><div><span>Tighten distillation cut points with advanced process control</span><b className="up">+0.6% yield</b></div></li>
        </ul>
      </Panel>

      <Panel span={4} title="Production cost per barrel" note="OPEX per boe by facility">
        <Chart option={hbar(facs.filter((f) => f.cost).map((f) => f.short), facs.filter((f) => f.cost).map((f) => +f.cost.toFixed(2)), C.amber)} />
      </Panel>
      <Panel span={4} title="Downtime by facility" note="Hours this period"><Chart option={hbar(facs.map((f) => f.short), facs.map((f) => Math.round(f.down)), C.red)} /></Panel>
      <Panel span={4} title="Energy efficiency" note="kWh per boe">
        {hasProd ? <Chart option={xy(labels, [{ name: 'kWh/boe', data: cur.map((r) => +((r.mwh * 1000) / r.boe).toFixed(2)), area: true, color: C.green }])} /> : <p className="empty">No production volume at this facility.</p>}
      </Panel>

      <Panel span={7} title="Equipment utilisation and prediction" note="Select a row for full equipment details">
        <Table rows={eq} onRow={(e) => { setPick(e.id); open({ type: 'equipment', id: e.id }); }} cols={[
          ['Tag', (e) => <b>{e.id}</b>], ['Equipment', (e) => e.name], ['Utilisation', (e) => e.utilization + '%'], ['Failure prob.', (e) => <Pill tone={e.failure > 30 ? 'bad' : e.failure > 14 ? 'warn' : 'ok'}>{e.failure}%</Pill>], ['RUL', (e) => e.rul + ' d'], ['Status', (e) => <Pill tone={toneOf(e.status)}>{e.status}</Pill>],
        ]} />
      </Panel>
      <Panel span={5} title="Failure probability vs remaining life" note="Select a point"><Chart height={320} option={scatter} onClick={(q) => open({ type: 'equipment', id: q.value[2] })} /></Panel>

      {sel && <Panel span={6} title={`Performance degradation: ${sel.id}`} note="Health score, last 60 days. Select a table row to change.">
        <Chart option={xy(sel.trend.map((_, i) => `-${59 - i}d`), [{ name: 'Health score', data: sel.trend, area: true, color: sel.health < 70 ? C.red : C.cyan }])} />
      </Panel>}
      <Panel span={6} title="Early anomaly detection">
        <ul className="list">
          {eq.filter((e) => e.status !== 'Running').map((e) => (
            <li key={e.id}><button onClick={() => open({ type: 'equipment', id: e.id })}><Pill tone={toneOf(e.status)}>{e.id}</Pill><span>Vibration {e.vibration} mm/s, temperature {e.temp} °C</span><b>{e.rul} d</b></button></li>
          ))}
          {!eq.some((e) => e.status !== 'Running') && <li className="empty">No anomalies on this facility’s equipment.</li>}
        </ul>
      </Panel>
      {hasProd && <Panel span={12} title="Production forecast" note="Next 30 days, trend projection">
        <Chart option={xy([...hist.map((r) => fmtDay(r.date)), ...futureDates(30)], [{ name: 'Actual', data: [...hist.map((r) => Math.round(r.boe)), ...Array(30).fill(null)], area: true }, { name: 'Forecast', dashed: true, color: C.violet, data: [...Array(60).fill(null), ...fc.map(Math.round)] }])} />
      </Panel>}
    </div>
  );
}
