import React, { useMemo, useState } from 'react';
import { OverviewPhoto } from '../Photos.jsx';
import { COMMODITIES, MARKET, ALERTS, EVENTS, FACILITIES, TANKS, slice, rows, forecast, futureDates, fmtDay, dates, avg, sum, nf, money, compact, facility } from '../data.js';
import { C, Panel, Kpi, Chart, Tabs, Pill, toneOf, Meter, Spark, useApp, xy, gauge, donut, tooltip, axisX, axisY } from '../ui.jsx';

export function candleOption(id, n) {
  const d = MARKET[id].slice(-n), labels = dates.slice(-n).map(fmtDay);
  return {
    tooltip: { ...tooltip, axisPointer: { type: 'cross' } }, axisPointer: { link: [{ xAxisIndex: 'all' }] },
    grid: [{ left: 48, right: 10, top: 10, height: '62%' }, { left: 48, right: 10, bottom: 22, height: '17%' }],
    xAxis: [axisX(labels, { axisLabel: { show: false } }), axisX(labels, { gridIndex: 1 })],
    yAxis: [axisY({ scale: true }), axisY({ gridIndex: 1, splitNumber: 2 })],
    series: [
      { name: 'OHLC', type: 'candlestick', data: d.map((x) => [x.o, x.c, x.l, x.h].map((v) => +v.toFixed(2))), itemStyle: { color: C.green, borderColor: C.green, color0: C.red, borderColor0: C.red } },
      { name: 'Volume', type: 'bar', xAxisIndex: 1, yAxisIndex: 1, data: d.map((x) => x.v), itemStyle: { color: '#542A8F' } },
    ],
  };
}

export function PriceCards({ active, onPick }) {
  return (
    <div className="prices">
      {COMMODITIES.map((c) => {
        const d = MARKET[c.id], last = d[d.length - 1], ch = (last.c / d[d.length - 2].c - 1) * 100;
        const dec = c.base < 10 ? 3 : 2;
        return (
          <button key={c.id} className={`price ${active === c.id ? 'on' : ''}`} onClick={() => onPick(c.id)}>
            <span>{c.name}<em>SIM</em></span>
            <strong>{nf(last.c, dec)}</strong>
            <span><b className={ch >= 0 ? 'up' : 'down'}>{ch >= 0 ? '▲' : '▼'} {Math.abs(ch).toFixed(2)}%</b><em>{c.unit}</em></span>
            <Spark data={d.slice(-30).map((x) => x.c)} color={ch >= 0 ? C.green : C.red} />
            <span><em>H {nf(last.h, dec)}</em><em>L {nf(last.l, dec)}</em></span>
            <span><em>Vol {compact(last.v)}</em></span>
          </button>
        );
      })}
    </div>
  );
}

export default function Overview() {
  const { fac, range, open } = useApp();
  const [commodity, setCommodity] = useState('brent');
  const [chartKind, setKind] = useState('Candles');
  const [asset, setAsset] = useState(null);
  const n = range.days;
  const { cur, prev } = slice(fac, n);
  const a = (k) => avg(cur, (r) => r[k]), p = (k) => avg(prev, (r) => r[k]);
  const s = (k) => cur.map((r) => r[k]);
  const K = (label, key, unit, color, extra = {}) => <Kpi label={label} unit={unit} color={color} cur={a(key)} prev={p(key)} series={s(key)} detail={key} {...extra} />;
  const labels = cur.map((r) => fmtDay(r.date));
  const fc = useMemo(() => forecast(rows(fac).map((r) => r.boe)), [fac]);
  const perf = useMemo(() => ({
    plan: xy(labels, [{ name: 'Actual (boe/d)', data: cur.map((r) => Math.round(r.boe)), area: true }, { name: 'Plan', data: cur.map((r) => Math.round(r.plan)), color: C.amber, dashed: true }]),
    budget: xy(labels, [{ name: 'Revenue', data: cur.map((r) => Math.round(r.revenue)), type: 'bar', color: C.violet }, { name: 'Budget', data: cur.map((r) => Math.round(r.budget)), color: C.amber }]),
    ops: xy(labels, [{ name: 'Operational efficiency %', data: cur.map((r) => +r.efficiency.toFixed(2)) }, { name: 'Plant availability %', data: cur.map((r) => +r.availability.toFixed(2)), color: C.green }]),
    fc: (() => {
      const hist = rows(fac).slice(-45);
      return xy([...hist.map((r) => fmtDay(r.date)), ...futureDates(30)], [
        { name: 'Actual', data: [...hist.map((r) => Math.round(r.boe)), ...Array(30).fill(null)] },
        { name: 'Forecast', data: [...Array(45).fill(null), ...fc.map(Math.round)], color: C.violet, dashed: true },
      ]);
    })(),
  }), [fac, n]);
  const market = useMemo(() => chartKind === 'Candles'
    ? candleOption(commodity, Math.min(Math.max(n, 30), 120))
    : xy(dates.slice(-Math.max(n, 30)).map(fmtDay), [{ name: COMMODITIES.find((c) => c.id === commodity).name, data: MARKET[commodity].slice(-Math.max(n, 30)).map((x) => +x.c.toFixed(3)), area: true }]), [commodity, chartKind, n]);
  const picked = asset && facility(asset);
  const alerts = ALERTS.filter((x) => fac === 'ALL' || x.fid === fac);

  return (
    <div className="grid">
      <Panel span={12} className="flush bare">
        <OverviewPhoto />
      </Panel>

      <div className="kpis s12 five">
        {K('Oil production', 'oil', 'BPD', C.amber, { format: (v) => nf(v) })}
        {K('Gas production', 'gas', 'MMSCFD', C.cyan, { format: (v) => nf(v) })}
        {K('Daily revenue', 'revenue', '', C.violet, { format: money })}
        {K('Daily OPEX', 'opex', '', C.blue, { format: money, lowerBetter: true })}
        {K('Daily net profit', 'net', '', C.green, { format: money })}
        {K('Operational efficiency', 'efficiency', '%', C.cyan)}
        {K('Energy use', 'mwh', 'MWh/d', C.amber, { lowerBetter: true, format: compact })}
        {K('Water use', 'water', 'm³/d', C.blue, { lowerBetter: true, format: compact })}
        {K('CO₂ emissions', 'co2', 't/d', C.violet, { lowerBetter: true, format: compact })}
        {K('Plant availability', 'availability', '%', C.green)}
      </div>

      <Panel span={12} title="Asset status" note={picked ? `Last opened: ${picked.short}` : 'Select to open details'}>
        <ul className="list cols">
          {FACILITIES.map((f) => {
            const al = ALERTS.find((x) => x.fid === f.id && x.level !== 'Info');
            return (
              <li key={f.id}><button onClick={() => { setAsset(f.id); open({ type: 'facility', id: f.id }); }}>
                <i className={`dot ${al ? toneOf(al.level) : 'ok'}`} /><span>{f.name}</span><b>{al ? al.level : 'Normal'}</b>
              </button></li>
            );
          })}
        </ul>
      </Panel>

      <Panel span={12} title="Global oil and gas market" note="Simulated prices for demonstration. No live market feed is connected.">
        <PriceCards active={commodity} onPick={setCommodity} />
        <div className="toolbar"><h4>{COMMODITIES.find((c) => c.id === commodity).name} history and volume</h4><Tabs options={['Candles', 'Line']} value={chartKind} onChange={setKind} /></div>
        <Chart option={market} height={300} />
      </Panel>

      <Panel span={6} title="Production vs plan" note="Barrels of oil equivalent per day"><Chart option={perf.plan} /></Panel>
      <Panel span={6} title="Revenue vs budget" note="Daily, simulated"><Chart option={perf.budget} /></Panel>
      <Panel span={5} title="Operational performance"><Chart option={perf.ops} /></Panel>
      <Panel span={4} title="30-day production forecast" note={`Trend projection: ${compact(avg(fc))} boe/d average`}><Chart option={perf.fc} /></Panel>
      <Panel span={3} title="Plant availability">
        <Chart height={170} option={gauge(a('availability'), 'This period', C.green)} />
        <Meter label="Target 97.0%" value={a('availability')} color={a('availability') >= 97 ? C.green : C.warn} />
      </Panel>

      <Panel span={5} title="Critical alerts" note="Select an alert for details">
        <ul className="list">
          {alerts.map((x) => (
            <li key={x.id}><button onClick={() => open({ type: 'alert', alert: x })}><Pill tone={toneOf(x.level)}>{x.level}</Pill><span>{x.title}</span><b>{x.time}</b></button></li>
          ))}
          {!alerts.length && <li className="empty">No open alerts at this facility.</li>}
        </ul>
      </Panel>
      <Panel span={4} title="Major operational events">
        <ol className="timeline">
          {EVENTS.filter((e) => fac === 'ALL' || e.fid === fac).map((e) => <li key={e.title}><time>{e.date}</time><span>{e.title}</span></li>)}
          {!EVENTS.some((e) => fac === 'ALL' || e.fid === fac) && <li className="empty">No major events at this facility.</li>}
        </ol>
      </Panel>
      <Panel span={3} title="Product distribution" note="Share of revenue">
        <Chart height={200} option={donut(Object.keys(cur[0].products).map((k) => ({ name: k, value: Math.round(sum(cur, (r) => r.products[k])) })).filter((x) => x.value > 0))} />
        <Meter label="Storage tank fill" value={(sum(TANKS, (t) => (t.cap * t.level) / 100) / sum(TANKS, (t) => t.cap)) * 100} color={C.amber} />
      </Panel>
    </div>
  );
}
