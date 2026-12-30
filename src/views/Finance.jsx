import React, { useState } from 'react';
import { slice, rows, FACILITIES, MARKET, avg, sum, money, fmtDay, forecast, futureDates } from '../data.js';
import { C, Panel, Kpi, Chart, Tabs, Table, Pill, Meter, useApp, bucket, xy, donut, hbar, tooltip, axisX, axisY } from '../ui.jsx';
import { Board } from '../Board.jsx';

function waterfall(steps) {
  let run = 0;
  const base = [], up = [], down = [], total = [];
  steps.forEach(([, v, isTotal]) => {
    if (isTotal) { base.push(0); total.push(v); up.push('-'); down.push('-'); run = v; return; }
    total.push('-');
    if (v >= 0) { base.push(run); up.push(v); down.push('-'); run += v; }
    else { run += v; base.push(run); down.push(-v); up.push('-'); }
  });
  const bar = (name, data, color) => ({ name, type: 'bar', stack: 'w', data, itemStyle: { color }, barMaxWidth: 40 });
  return {
    tooltip: { ...tooltip, formatter: (q) => { const i = q[0].dataIndex; return `${steps[i][0]}: ${money(steps[i][1])}`; } },
    grid: { left: 8, right: 8, top: 10, bottom: 4, containLabel: true },
    xAxis: axisX(steps.map((s) => s[0]), { axisLabel: { interval: 0, rotate: 30, fontSize: 10 } }), yAxis: axisY(),
    series: [bar('base', base, 'transparent'), bar('Increase', up, C.green), bar('Decrease', down, C.red), bar('Total', total, C.violet)],
  };
}

export default function Finance() {
  const { fac, range } = useApp();
  const [mode, setMode] = useState('Weekly');
  const [shift, setShift] = useState(0);
  const { cur, prev } = slice(fac, range.days);
  const T = (f, set = cur) => sum(set, f);
  const k = (label, f, color, extra = {}) => <Kpi label={label} color={color} cur={T(f)} prev={T(f, prev)} series={cur.map(f)} format={money} {...extra} />;
  const names = Object.keys(cur[0].products);
  const prod = names.map((n) => ({ name: n, v: T((r) => r.products[n]), pv: T((r) => r.products[n], prev) })).filter((x) => x.v > 0);
  const months = Array.from({ length: 12 }, (_, i) => {
    const end = 730 - (11 - i) * 30.4;
    const set = rows(fac).slice(Math.round(end - 30.4), Math.round(end));
    return { label: set[set.length - 1].date.toLocaleDateString('en-GB', { month: 'short', year: '2-digit', timeZone: 'UTC' }), set };
  });
  const units = [['Upstream', ['Crude oil', 'Natural gas']], ['Refining', ['LPG', 'Gasoline', 'Diesel', 'Jet fuel', 'Lubricants', 'Bitumen']], ['Chemicals', ['Petrochemicals']]];
  const costs = [['Energy', (r) => r.energyCost], ['Water', (r) => r.waterCost], ['Maintenance', (r) => r.maintenance], ['Logistics', (r) => r.logistics], ['People', (r) => r.staffCost], ['Lifting and production', (r) => r.opex - r.energyCost - r.waterCost - r.maintenance - r.logistics - r.staffCost]];
  const rev = T((r) => r.revenue), tax = T((r) => r.ebitda - r.depreciation - r.net);
  const steps = [['Revenue', rev, true], ['Feedstock', -T((r) => r.feed)], ['Energy', -T((r) => r.energyCost)], ['Maintenance', -T((r) => r.maintenance)], ['Logistics', -T((r) => r.logistics)], ['Other OPEX', -T((r) => r.opex - r.energyCost - r.maintenance - r.logistics)], ['EBITDA', T((r) => r.ebitda), true], ['Depreciation', -T((r) => r.depreciation)], ['Tax', -tax], ['Net profit', T((r) => r.net), true]];
  const variance = [['Revenue', rev, T((r) => r.budget), false], ['OPEX', T((r) => r.opex), T((r) => r.opex, prev) * 1.01, true], ['Energy cost', T((r) => r.energyCost), T((r) => r.energyCost, prev) * 0.985, true], ['Maintenance', T((r) => r.maintenance), range.days * 230000 * (fac === 'ALL' ? FACILITIES.length : 1), true], ['CAPEX', T((r) => r.capex), range.days * 390000 * (fac === 'ALL' ? FACILITIES.length : 1), true]];
  // Forecast revenue = production forecast x recent revenue per boe x price scenario
  const boe = forecast(rows(fac).map((r) => r.boe), 30);
  const recent = rows(fac).slice(-14);
  const perBoe = sum(recent, (r) => r.boe) ? sum(recent, (r) => r.revenue) / sum(recent, (r) => r.boe) : 0;
  const margin = sum(recent, (r) => r.ebitda) / (sum(recent, (r) => r.revenue) || 1);
  const fcRev = boe.map((v) => v * perBoe * (1 + shift / 100));
  const fcEbitda = sum(fcRev) - sum(boe) * perBoe * (1 - margin);
  const hist = rows(fac).slice(-45);
  const facProfit = (fac === 'ALL' ? FACILITIES : FACILITIES.filter((f) => f.id === fac)).map((f) => ({ f: f.short, v: Math.round(sum(slice(f.id, range.days).cur, (r) => r.ebitda)) })).sort((x, y) => y.v - x.v);
  const brent = MARKET.brent.slice(-90).map((x) => x.c);
  const bm = avg(brent), vol = Math.sqrt(avg(brent, (x) => (x - bm) ** 2)) / bm * 100;
  const b = (f) => bucket(cur, mode, f);

  return (
    <div className="grid">
      <Panel span={12} title="Financial picture board" note="Click a card in the picture or a tab under it" className="flush"><Board id="fin" /></Panel>
      <div className="kpis s12 four">
        {k('Total revenue', (r) => r.revenue, C.violet)}
        {k('OPEX', (r) => r.opex, C.blue, { lowerBetter: true })}
        {k('CAPEX', (r) => r.capex, C.amber, { lowerBetter: true })}
        {k('Gross profit', (r) => r.gross, C.cyan)}
        {k('EBITDA', (r) => r.ebitda, C.green)}
        {k('Net profit', (r) => r.net, C.green)}
        {k('Cash flow', (r) => r.cash, C.cyan)}
        <Kpi label="Profit margin" unit="%" color={C.violet} cur={(T((r) => r.net) / (rev || 1)) * 100} prev={(T((r) => r.net, prev) / (T((r) => r.revenue, prev) || 1)) * 100} series={cur.map((r) => (r.net / (r.revenue || 1)) * 100)} />
      </div>
      {rev === 0 && <p className="callout s12">This facility is a cost centre with no direct product revenue, so its profit figures are negative.</p>}

      <Panel span={8} title="Revenue to net profit" note="Waterfall for the selected period"><Chart height={300} option={waterfall(steps)} /></Panel>
      <Panel span={4} title="Product revenue breakdown"><Chart height={300} option={donut(prod.map((x) => ({ name: x.name, value: Math.round(x.v) })), money(rev))} /></Panel>

      <Panel span={7} title="Revenue by business unit" note="Stacked" actions={<Tabs options={['Daily', 'Weekly', 'Monthly']} value={mode} onChange={setMode} />}>
        <Chart option={xy(b((r) => r.revenue).labels, units.map(([name, list]) => ({ name, type: 'bar', stack: 'u', data: b((r) => sum(list, (n) => r.products[n])).values })))} />
      </Panel>
      <Panel span={5} title="Cost structure" note="Production, energy, maintenance and logistics">
        <Chart option={donut(costs.map(([name, f]) => ({ name, value: Math.round(T(f)) })))} />
      </Panel>

      <Panel span={6} title="Monthly trend" note="Last 12 months">
        <Chart option={xy(months.map((m) => m.label), [{ name: 'Revenue', type: 'bar', data: months.map((m) => Math.round(T((r) => r.revenue, m.set))), color: C.violet }, { name: 'EBITDA', data: months.map((m) => Math.round(T((r) => r.ebitda, m.set))), color: C.green }, { name: 'Net profit', data: months.map((m) => Math.round(T((r) => r.net, m.set))) }])} />
      </Panel>
      <Panel span={6} title="Annual comparison" note="Last two 12-month periods">
        <Chart option={xy(['Revenue', 'OPEX', 'EBITDA', 'Net profit', 'CAPEX'], [[0, 365, 'Prior year', C.purple], [365, 730, '2026', C.cyan]].map(([s, e, name, color]) => ({ name, type: 'bar', color, data: ['revenue', 'opex', 'ebitda', 'net', 'capex'].map((key) => Math.round(T((r) => r[key], rows(fac).slice(s, e)))) })))} />
      </Panel>

      <Panel span={8} title="30-day financial forecast" note="Driven by the production forecast and your price scenario"
        actions={<label className="slider">Price change {shift > 0 ? '+' : ''}{shift}%<input id="price-shift" type="range" min="-30" max="30" value={shift} onChange={(e) => setShift(+e.target.value)} /></label>}>
        <Chart option={xy([...hist.map((r) => fmtDay(r.date)), ...futureDates(30)], [{ name: 'Actual revenue', data: [...hist.map((r) => Math.round(r.revenue)), ...Array(30).fill(null)] }, { name: 'Forecast revenue', dashed: true, color: C.amber, data: [...Array(45).fill(null), ...fcRev.map(Math.round)] }])} />
      </Panel>
      <Panel span={4} title="Forecast result" note="Next 30 days">
        <div className="big">{money(sum(fcRev))}<small>revenue</small></div>
        <div className="big">{money(fcEbitda)}<small>EBITDA</small></div>
        <Meter label="Forecast EBITDA margin" value={Math.max(0, (fcEbitda / (sum(fcRev) || 1)) * 100)} color={C.green} />
      </Panel>

      <Panel span={6} title="Variance analysis" note="Budget for costs is based on the prior period run-rate">
        <Table rows={variance} cols={[['Line', (v) => v[0]], ['Actual', (v) => money(v[1])], ['Budget', (v) => money(v[2])], ['Variance', (v) => { if (!v[2]) return <Pill tone="info">n/a</Pill>; const d = (v[1] / v[2] - 1) * 100; const good = v[3] ? d <= 0 : d >= 0; return <Pill tone={good ? 'ok' : Math.abs(d) < 5 ? 'warn' : 'bad'}>{d > 0 ? '+' : ''}{d.toFixed(1)}%</Pill>; }]]} />
      </Panel>
      <Panel span={6} title="Profitability by facility" note="EBITDA this period. Refinery figures are net of feedstock."><Chart option={hbar(facProfit.map((x) => x.f), facProfit.map((x) => x.v), C.green)} /></Panel>

      <Panel span={4} title="Cost optimisation" note="Estimated annual effect">
        <ul className="list recs">
          {[['Condition-based maintenance on rotating equipment', (r) => r.maintenance, 0.08], ['Energy savings programme', (r) => r.energyCost, 0.05], ['Tanker scheduling and demurrage', (r) => r.logistics, 0.04]].map(([x, f, s]) => (
            <li key={x}><div><span>{x}</span><b className="up">{money((T(f) / range.days) * 365 * s)}</b></div></li>
          ))}
        </ul>
      </Panel>
      <Panel span={5} title="Investment performance">
        <Table rows={[['Solar phase 2', 42, 17.5, 'On budget'], ['FCC revamp', 180, 22.1, 'Over 4%'], ['Subsea tie-back', 265, 19.4, 'On budget'], ['Water recycle unit', 28, 12.8, 'Delayed']]} cols={[['Project', (r) => r[0]], ['CAPEX', (r) => `$${r[1]}M`], ['IRR', (r) => r[2] + '%'], ['Delivery', (r) => <Pill tone={r[3] === 'On budget' ? 'ok' : 'warn'}>{r[3]}</Pill>]]} />
      </Panel>
      <Panel span={3} title="Financial risk indicators">
        <Meter label="Brent volatility, 90 days" value={vol} max={15} color={C.warn} />
        <Meter label="Net debt / EBITDA" value={1.4} max={3} right="1.4×" color={C.green} />
        <Meter label="Hedged production" value={35} color={C.cyan} />
        <Meter label="Largest customer share" value={18} color={C.violet} />
      </Panel>
    </div>
  );
}
