import React, { useContext, useState } from 'react';
import { slice, rows, FACILITIES, facility, EQUIPMENT, WORK_ORDERS, SPARES, SHIPMENTS, TANKS, COMMODITIES, MARKET, ALERTS, INCIDENTS, dates, avg, sum, nf, money, compact, fmtDay, forecast, futureDates } from '../data.js';
import { ReportSet, C, Panel, Kpi, Chart, Tabs, Table, Pill, Meter, Stats, useApp, xy, donut, hbar, gauge, tooltip, axisX, toneOf, useTick, wobble } from '../ui.jsx';
import { Flow, SiteMap } from '../flows.jsx';
import { candleOption, PriceCards } from './Overview.jsx';
import { reportData } from './reports.js';
import { STAGES, END_USES } from '../stages.js';
import { ProcessPhoto, PetroAll } from '../Photos.jsx';
import { Board } from '../Board.jsx';
import Sim from '../Sim.jsx';
import { PRODUCT_PHOTO } from '../products.js';

const eqCols = [['Tag', (e) => <b>{e.id}</b>], ['Equipment', (e) => e.name], ['Facility', (e) => facility(e.fid).short], ['Health', (e) => <Pill tone={e.health < 70 ? 'bad' : e.health < 80 ? 'warn' : 'ok'}>{e.health}</Pill>], ['Load', (e) => e.load + '%'], ['Status', (e) => <Pill tone={toneOf(e.status)}>{e.status}</Pill>]];
const useEq = () => { const { fac } = useApp(); return EQUIPMENT.filter((e) => fac === 'ALL' || e.fid === fac); };

export function Market() {
  const { range } = useApp();
  const [id, setId] = useState('brent');
  const n = Math.max(range.days, 30);
  const labels = dates.slice(-n).map(fmtDay);
  const line = (k) => MARKET[k].slice(-n).map((x) => +x.c.toFixed(2));
  const returns = (k) => MARKET[k].slice(-180).map((x) => x.c / x.o - 1);
  const corr = (a, b) => { const x = returns(a), y = returns(b), mx = avg(x), my = avg(y); return sum(x, (v, i) => (v - mx) * (y[i] - my)) / Math.sqrt(sum(x, (v) => (v - mx) ** 2) * sum(y, (v) => (v - my) ** 2)); };
  const short = ['Brent', 'WTI', 'Gas', 'RBOB', 'Heat oil', 'LNG', 'Gold'];
  const heat = {
    tooltip: { ...tooltip, trigger: 'item', formatter: (q) => `${short[q.value[0]]} and ${short[q.value[1]]}: ${q.value[2]}` },
    grid: { left: 60, right: 8, top: 4, bottom: 36 }, xAxis: axisX(short, { axisLabel: { interval: 0, rotate: 35, fontSize: 10 } }), yAxis: axisX(short, { inverse: true }),
    visualMap: { show: false, min: -0.3, max: 1, inRange: { color: ['#222222', '#542A8F', '#35CFFF'] } },
    series: [{ type: 'heatmap', label: { show: true, color: '#fff', fontSize: 10 }, data: COMMODITIES.flatMap((a, i) => COMMODITIES.map((b, j) => [i, j, +corr(a.id, b.id).toFixed(2)])) }],
  };
  const fc = forecast(MARKET[id].map((x) => x.c), 30);
  const sd = Math.sqrt(avg(returns(id), (v) => v * v));
  const q = ['Q1 25', 'Q2 25', 'Q3 25', 'Q4 25', 'Q1 26', 'Q2 26', 'Q3 26', 'Q4 26'];
  return (
    <div className="grid">
      <Panel span={12} title="Market intelligence board" note="Click a card in the picture or a tab under it" className="flush"><Board id="market" /></Panel>
      <Panel span={12} title="Commodity prices" note="Simulated series. No market data vendor is connected. Select a commodity."><PriceCards active={id} onPick={setId} /></Panel>
      <Panel span={8} title={`${COMMODITIES.find((c) => c.id === id).name}: price and volume`}><Chart height={320} option={candleOption(id, Math.min(n, 180))} /></Panel>
      <Panel span={4} title="30-day model forecast" note="Trend projection with a volatility band. Illustrative only.">
        <Chart height={320} option={xy(futureDates(30), [{ name: 'High', data: fc.map((v, i) => +(v * (1 + sd * Math.sqrt(i + 1))).toFixed(2)), color: C.green, dashed: true }, { name: 'Central', data: fc.map((v) => +v.toFixed(2)) }, { name: 'Low', data: fc.map((v, i) => +(v * (1 - sd * Math.sqrt(i + 1))).toFixed(2)), color: C.red, dashed: true }])} />
      </Panel>
      <Panel span={6} title="Brent and WTI" note="$/bbl"><Chart option={xy(labels, [{ name: 'Brent', data: line('brent') }, { name: 'WTI', data: line('wti') }])} /></Panel>
      <Panel span={6} title="Natural gas and LNG" note="$/MMBtu"><Chart option={xy(labels, [{ name: 'Natural gas', data: line('ng') }, { name: 'LNG Asia', data: line('lng'), color: C.amber }])} /></Panel>
      <Panel span={5} title="Global supply and demand" note="Illustrative scenario, million bbl/d"><Chart option={xy(q, [{ name: 'Supply', type: 'bar', data: [102.6, 103.4, 104.1, 104.9, 104.6, 105.0, 105.7, 106.1] }, { name: 'Demand', color: C.amber, data: [102.3, 103.1, 104.2, 104.3, 103.8, 104.7, 105.6, 105.4] }])} /></Panel>
      <Panel span={4} title="Price correlations" note="Daily returns, 180 days"><Chart height={280} option={heat} /></Panel>
      <Panel span={3} title="Export market performance" note="Share of export volume">
        {[['Europe', 38], ['Asia Pacific', 31], ['Mediterranean', 16], ['Africa', 11], ['Americas', 4]].map(([m, v], i) => <Meter key={m} label={m} value={v} max={40} right={v + '%'} color={[C.cyan, C.violet, C.amber, C.green, C.blue][i]} />)}
      </Panel>
    </div>
  );
}

export function Production() {
  const { fac, range, open } = useApp();
  const [stage, setStage] = useState('sep');
  const [product, setProduct] = useState(null);
  const use = END_USES.find((u) => u[0] === product);
  const [plan, setPlan] = useState(100);
  const { cur, prev } = slice(fac, range.days);
  const labels = cur.map((r) => fmtDay(r.date));
  const k = (label, unit, f, color) => <Kpi label={label} unit={unit} color={color} cur={avg(cur, f)} prev={avg(prev, f)} series={cur.map(f)} format={compact} />;
  const has = (id) => fac === 'ALL' || fac === id;
  const ref = has('REF') ? slice('REF', range.days).cur : [];
  const pet = has('PET') ? slice('PET', range.days).cur : [];
  const st = STAGES.find((s) => s[0] === stage);
  const feed = ref.length ? avg(ref, (r) => r.thr) : avg(slice('REF', range.days).cur, (r) => r.thr);
  const target = avg(cur, (r) => r.plan);
  const next = avg(forecast(rows(fac).map((r) => r.boe), 30));
  return (
    <div className="grid">
      <Panel span={12} title="Downstream process flow" note="From crude to finished products. Select a step or a product in the picture." className="flush">
        <ProcessPhoto stage={stage} product={product} onStage={(v) => { setStage(v); setProduct(null); }} onProduct={(n) => (PRODUCT_PHOTO[n] ? open({ type: 'photos', photo: PRODUCT_PHOTO[n] }) : setProduct(n))} />
        <p className="callout">{use ? `${use[0]}: ${use[1]}. Used for ${use[2].toLowerCase()}.` : st[3]}</p>
        <button className="btn" onClick={() => open({ type: 'photos', photo: 'flow' })}>View process pictures</button>
      </Panel>
      <div className="kpis s12 four">
        {k('Oil production', 'bbl/d', (r) => r.oil, C.amber)}
        {k('Gas production', 'MMSCFD', (r) => r.gas, C.cyan)}
        <Kpi label="Refinery throughput" unit="bbl/d" color={C.violet} cur={ref.length ? avg(ref, (r) => r.thr) : 0} prev={ref.length ? avg(slice('REF', range.days).prev, (r) => r.thr) : 0} series={ref.length ? ref.map((r) => r.thr) : undefined} format={compact} />
        <Kpi label="Petrochemical output" unit="t/d" color={C.green} cur={pet.length ? avg(pet, (r) => r.thr) : 0} prev={pet.length ? avg(slice('PET', range.days).prev, (r) => r.thr) : 0} series={pet.length ? pet.map((r) => r.thr) : undefined} format={compact} />
      </div>
      <Panel span={12} title={st[1]} note="Coastal Refinery, simulated"><Stats items={st[4].map(([a, v, u]) => [a, `${v === 1 ? nf(feed) : v} ${u}`])} /></Panel>
      <Panel span={6} title="Oil and gas production"><Chart option={xy(labels, [{ name: 'Oil (bbl/d)', data: cur.map((r) => Math.round(r.oil)), color: C.amber, area: true }, { name: 'Gas (boe/d)', data: cur.map((r) => Math.round((r.gas * 1000) / 6)) }])} /></Panel>
      <Panel span={6} title="Refinery operations" note="Product yield, bbl/d">
        {ref.length ? <Chart option={donut([['Gasoline', 0.3], ['Diesel', 0.32], ['Jet fuel', 0.14], ['LPG', 0.05], ['Bitumen', 0.035], ['Lubricants', 0.015], ['Fuel oil and other', 0.14]].map(([name, s]) => ({ name, value: Math.round(feed * s) })), compact(feed))} /> : <p className="empty">Choose All facilities or Coastal Refinery to see refinery yields.</p>}
      </Panel>
      <Panel span={12} title="Petrochemicals" note="All your pictures. Click any part to see its details. Simulated." className="flush" collapsible><PetroAll /></Panel>
      <Panel span={5} title="Petrochemical production" note="t/d">
        <Chart option={hbar(['Ethylene', 'Propylene', 'Polyethylene', 'Polypropylene', 'Aromatics'], [0.32, 0.2, 0.22, 0.14, 0.12].map((s) => Math.round((pet.length ? avg(pet, (r) => r.thr) : 0) * s)), C.green)} />
      </Panel>
      <Panel span={7} title="Production planning" note="Set next month’s plan against the trend forecast"
        actions={<label className="slider">Plan {plan}% of current<input id="plan" type="range" min="90" max="110" value={plan} onChange={(e) => setPlan(+e.target.value)} /></label>}>
        <Stats items={[['Current plan', compact(target) + ' boe/d'], ['Proposed plan', compact((target * plan) / 100) + ' boe/d'], ['Trend forecast', compact(next) + ' boe/d'], ['Forecast vs proposed', target ? `${((next / ((target * plan) / 100) - 1) * 100).toFixed(1)}%` : 'n/a', next >= (target * plan) / 100 ? 'up' : 'warnc']]} />
        <Chart height={180} option={xy(labels, [{ name: 'Actual', data: cur.map((r) => Math.round(r.boe)) }, { name: 'Proposed plan', data: cur.map((r) => Math.round((r.plan * plan) / 100)), color: C.amber, dashed: true }])} />
      </Panel>
      <Panel span={12} title="Products and end uses">
        <div className="uses">{END_USES.map(([n, d, u]) => <div key={n}><b>{n}</b><span>{d}</span><em>{u}</em></div>)}</div>
      </Panel>
    </div>
  );
}

export function Assets() {
  const { fac, open } = useApp();
  const [type, setType] = useState('All');
  const eq = useEq();
  const types = ['All', 'Pump', 'Compressor', 'Turbine', 'Motor', 'Pipeline', 'Storage tank'];
  const groups = [['Offshore platforms', 1, 'OFF'], ['Onshore facilities', 6, 'FLD'], ['Pumps', 214], ['Compressors', 38], ['Turbines', 17], ['Motors', 486], ['Pipelines (km)', 1240], ['Storage tanks', 64]];
  return (
    <div className="grid">
      <div className="tiles s12">{groups.map(([n, v]) => <div key={n}><b>{nf(v)}</b><span>{n}</span></div>)}</div>
      <Panel span={12} title="Facility map" note="Select a facility to open it"><SiteMap value={(id) => EQUIPMENT.filter((e) => e.fid === id).length} unit="tags" color={C.violet} onPick={(id) => open({ type: 'facility', id })} /></Panel>
      <Panel span={12} title="Asset register" note="Select a row for details" actions={<Tabs options={types} value={type} onChange={setType} />}>
        <Table rows={eq.filter((e) => type === 'All' || e.type === type)} onRow={(e) => open({ type: 'equipment', id: e.id })} cols={eqCols} />
      </Panel>
      <Panel span={6} title="Health score by asset"><Chart height={300} option={hbar([...eq].sort((a, b) => a.health - b.health).slice(0, 12).map((e) => e.id), [...eq].sort((a, b) => a.health - b.health).slice(0, 12).map((e) => e.health), C.cyan)} /></Panel>
      <Panel span={6} title="Critical equipment">
        <ul className="list">{eq.filter((e) => e.status !== 'Running').map((e) => <li key={e.id}><button onClick={() => open({ type: 'equipment', id: e.id })}><Pill tone={toneOf(e.status)}>{e.status}</Pill><span>{e.id} {e.name}</span><b>{e.health}/100</b></button></li>)}
          {!eq.some((e) => e.status !== 'Running') && <li className="empty">No critical equipment here.</li>}</ul>
        <Stats items={[['Facilities in view', fac === 'ALL' ? FACILITIES.length : 1], ['Tagged equipment in demo', eq.length]]} />
      </Panel>
    </div>
  );
}

export function Maintenance() {
  const { fac, open } = useApp();
  const [kind, setKind] = useState('All');
  const eq = useEq();
  const wo = WORK_ORDERS.filter((w) => (fac === 'ALL' || w.fid === fac) && (kind === 'All' || w.kind === kind));
  const all = WORK_ORDERS.filter((w) => fac === 'ALL' || w.fid === fac);
  const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return (
    <div className="grid">
      <Panel span={12} title="Maintenance board" note="Click a card in the picture or a tab under it" className="flush"><Board id="maint" /></Panel>
      <div className="tiles s12">
        {[['Open work orders', all.length], ['High priority', all.filter((w) => w.priority === 'High').length], ['Older than 14 days', all.filter((w) => w.age > 14).length], ['Waiting spares', all.filter((w) => w.state === 'Waiting spares').length], ['Average equipment health', nf(avg(eq, (e) => e.health))], ['Spares below minimum', SPARES.filter((s) => s.stock < s.min).length]].map(([n, v]) => <div key={n}><b>{v}</b><span>{n}</span></div>)}
      </div>
      <Panel span={5} title="Maintenance mix" note="Hours by strategy"><Chart option={xy(months, [['Preventive', C.cyan, [1840, 1910, 1780, 2020, 1960, 2040]], ['Predictive', C.violet, [610, 690, 760, 820, 910, 980]], ['Corrective', C.amber, [1120, 1040, 990, 870, 820, 760]]].map(([name, color, data]) => ({ name, color, data, type: 'bar', stack: 'm' })))} /></Panel>
      <Panel span={3} title="Backlog age" note="Work orders"><Chart option={hbar(['0 to 7 days', '8 to 14', '15 to 30', 'Over 30'], [[0, 7], [8, 14], [15, 30], [31, 999]].map(([a, b]) => all.filter((w) => w.age >= a && w.age <= b).length), C.amber)} /></Panel>
      <Panel span={4} title="Equipment health"><Chart option={gauge(avg(eq, (e) => e.health), 'Fleet health', C.violet)} /></Panel>
      <Panel span={8} title="Work orders" note="Select a row to open the equipment" actions={<Tabs options={['All', 'Preventive', 'Predictive', 'Corrective']} value={kind} onChange={setKind} />}>
        <Table rows={wo} onRow={(w) => open({ type: 'equipment', id: w.eq })} cols={[['Order', (w) => <b>{w.id}</b>], ['Equipment', (w) => w.eq], ['Task', (w) => w.task], ['Type', (w) => w.kind], ['Priority', (w) => <Pill tone={toneOf(w.priority)}>{w.priority}</Pill>], ['State', (w) => w.state], ['Age', (w) => w.age + ' d']]} />
      </Panel>
      <Panel span={4} title="Spare parts">
        <Table rows={SPARES} cols={[['Part', (s) => s.part], ['Stock', (s) => <Pill tone={s.stock < s.min ? 'bad' : 'ok'}>{s.stock} / min {s.min}</Pill>], ['Lead', (s) => s.lead + ' d']]} />
      </Panel>
    </div>
  );
}

export function Supply() {
  const { fac, range, open } = useApp();
  const t = useTick(2000);
  const { cur } = slice(fac, range.days);
  const lines = [['PL-01', 'Field to refinery, 24 in', 118, 62], ['PL-04', 'Offshore export gas, 30 in', 310, 88], ['PL-07', 'Trunk segment 7, 36 in', 165, 71], ['PL-09', 'Refinery to tank farm', 140, 14]];
  return (
    <div className="grid">
      <Panel span={12} title="Supply chain board" note="Click a card in the picture or a tab under it" className="flush"><Board id="supply" /></Panel>
      <div className="tiles s12">
        {[['Crude moved, kbbl/d', nf(avg(cur, (r) => r.oil) / 1000)], ['Products distributed, kbbl/d', nf(avg(slice('REF', range.days).cur, (r) => r.thr) * 0.9 / 1000)], ['Cargoes in progress', SHIPMENTS.filter((s) => s.state === 'At sea' || s.state === 'Loading').length], ['Inventory, kbbl', nf(sum(TANKS, (x) => (x.cap * x.level) / 100))], ['Logistics cost per day', money(avg(cur, (r) => r.logistics))]].map(([n, v]) => <div key={n}><b>{v}</b><span>{n}</span></div>)}
      </div>
      <Panel span={7} title="Tanker shipments and export operations">
        <Table rows={SHIPMENTS} cols={[['Vessel', (s) => <b>{s.vessel}</b>], ['Cargo', (s) => s.cargo], ['kbbl', (s) => s.kbbl], ['Destination', (s) => s.dest], ['Voyage', (s) => <div className="mini"><u style={{ width: s.progress + '%' }} /></div>], ['State', (s) => <Pill tone={s.state === 'Scheduled' ? 'info' : 'ok'}>{s.state}</Pill>]]} />
      </Panel>
      <Panel span={5} title="Transport routes" note="Select a site"><SiteMap value={(id) => ({ OFF: 92, FLD: 118, GAS: 40, REF: 165, PET: 30, STO: 240, PIP: 283, EXP: 190 })[id]} unit="kbbl/d" color={C.amber} onPick={(id) => open({ type: 'facility', id })} /></Panel>
      <Panel span={12} title="Storage terminal inventory" note="Fill level by tank">
        <div className="tanks">{TANKS.map((x) => <div key={x.id}><div className="tank"><u style={{ height: x.level + '%', background: x.level < 25 ? C.red : x.level > 90 ? C.warn : C.violet }} /><b>{x.level}%</b></div><strong>{x.id}</strong><span>{x.product}, {x.cap} kbbl</span></div>)}</div>
      </Panel>
      <Panel span={7} title="Pipeline monitoring" note="Simulated flow and pressure">
        <Table rows={lines} cols={[['Line', (l) => <b>{l[0]}</b>], ['Route', (l) => l[1]], ['Flow', (l) => nf(wobble(l[2], t, l[3])) + (l[0] === 'PL-04' ? ' MMSCFD' : ' kbbl/d')], ['Pressure', (l) => nf(wobble(l[3], t, l[2]), 1) + ' bar'], ['Leak check', () => <Pill tone="ok">Balanced</Pill>]]} />
      </Panel>
      <Panel span={5} title="Product distribution" note="Volume by channel"><Chart option={donut([['Tanker export', 52], ['Pipeline', 31], ['Road trucks', 13], ['Rail', 4]].map(([name, value]) => ({ name, value })))} /></Panel>
    </div>
  );
}

export function Environment() {
  const { fac, range, open } = useApp();
  const t = useTick(2500);
  const { cur } = slice(fac, range.days);
  const stations = [['AQ-01', 'REF', 18, 41, 22], ['AQ-02', 'PET', 24, 37, 27], ['AQ-03', 'GAS', 9, 22, 19], ['AQ-04', 'EXP', 7, 18, 31], ['AQ-05', 'FLD', 4, 11, 48], ['AQ-06', 'STO', 11, 26, 24]].filter((s) => fac === 'ALL' || s[1] === fac);
  const labels = cur.map((r) => fmtDay(r.date));
  return (
    <div className="grid">
      <Panel span={12} title="Environmental picture board" note="Click a card in the picture or a tab under it" className="flush"><Board id="env" /></Panel>
      <Panel span={12} title="Environmental simulator" note="Move the sliders, then run 24 hours. Simulated."><Sim id="env" /></Panel>
      <Panel span={8} title="Ambient air monitoring stations" note="Simulated readings in µg/m³. Limits: SO₂ 125, NO₂ 200, PM10 150.">
        <Table rows={stations} onRow={(s) => open({ type: 'facility', id: s[1] })} cols={[['Station', (s) => <b>{s[0]}</b>], ['Facility', (s) => facility(s[1]).short], ['SO₂', (s) => nf(wobble(s[2], t, 1, 0.06), 1)], ['NO₂', (s) => nf(wobble(s[3], t, 2, 0.05), 1)], ['PM10', (s) => nf(wobble(s[4], t, 3, 0.05), 1)], ['Status', () => <Pill tone="ok">Within limits</Pill>]]} />
        {!stations.length && <p className="empty">This facility has no fixed station.</p>}
      </Panel>
      <Panel span={4} title="Site conditions" note="Simulated">
        <Stats items={[['Wind', `${nf(wobble(14, t, 4, 0.08), 1)} km/h NW`], ['Ambient temperature', `${nf(wobble(19, t, 5, 0.01), 1)} °C`], ['Effluent pH', nf(wobble(7.4, t, 6, 0.01), 2)], ['Oil in water at outfall', `${nf(wobble(6, t, 7, 0.08), 1)} ppm`], ['Boundary noise', `${nf(wobble(61, t, 8, 0.02))} dB`]]} />
      </Panel>
      <Panel span={6} title="Stack emissions" note="t/d, estimated from fuel use"><Chart option={xy(labels, [{ name: 'NOx', data: cur.map((r) => +(r.scope1 * 0.0016).toFixed(2)) }, { name: 'SOx', data: cur.map((r) => +(r.scope1 * 0.0007 + r.flare * 0.05).toFixed(2)), color: C.amber }])} /></Panel>
      <Panel span={6} title="Flaring events" note="MMSCF/d"><Chart option={xy(labels, [{ name: 'Flare', type: 'bar', color: C.amber, data: cur.map((r) => +r.flare.toFixed(2)) }])} /></Panel>
      <Panel span={6} title="Waste streams" note="Tonnes this period"><Chart option={donut([['Recycled', 68], ['Treated', 17], ['Landfill', 11], ['Incinerated', 4]].map(([name, s]) => ({ name, value: Math.round(sum(cur, (r) => r.boe * 0.00009 + r.waste * 0.0012) * s / 100) })))} /></Panel>
      <Panel span={6} title="Environmental incidents and releases">
        <Table rows={INCIDENTS.filter((i) => i.kind === 'Gas leak' && i.ago < 180 && (fac === 'ALL' || i.fid === fac)).slice(0, 6)} onRow={(i) => open({ type: 'incident', incident: i })} cols={[['ID', (i) => <b>{i.id}</b>], ['Days ago', (i) => i.ago], ['Facility', (i) => facility(i.fid).short], ['State', (i) => <Pill tone={toneOf(i.status)}>{i.status}</Pill>]]} />
      </Panel>
    </div>
  );
}

export function Predictive() {
  const { fac, range, open } = useApp();
  const eq = useEq().slice().sort((a, b) => b.failure - a.failure);
  const [pics, setPics] = useState('Both pictures');
  const [horizon, setH] = useState('30 days');
  const days = { '30 days': 30, '90 days': 90, '180 days': 180 }[horizon];
  const hist = rows(fac).slice(-90);
  const fc = (key) => forecast(rows(fac).map((r) => r[key]), days);
  const chart = (key, color) => xy([...hist.map((r) => fmtDay(r.date)), ...futureDates(days)], [{ name: 'Actual', color, data: [...hist.map((r) => Math.round(r[key])), ...Array(days).fill(null)] }, { name: 'Forecast', dashed: true, color: C.text, data: [...Array(90).fill(null), ...fc(key).map(Math.round)] }]);
  const risk = (e) => Math.min(95, Math.round(e.failure * Math.sqrt(days / 30)));
  return (
    <div className="grid">
      <div className="s12"><Tabs options={['Both pictures', 'AI forecast', 'Asset health map']} value={pics} onChange={setPics} /></div>
      {pics !== 'Asset health map' && <Panel span={12} title="AI predictive forecast" note="Simulated" className="flush"><Board id="forecast" /></Panel>}
      {pics !== 'AI forecast' && <Panel span={12} title="Predictive asset health" note="Simulated" className="flush"><Board id="health" /></Panel>}
      <div className="toolbar s12"><p>Trend projections and rule-based risk scores on simulated data. No trained model is connected.</p><Tabs options={['30 days', '90 days', '180 days']} value={horizon} onChange={setH} /></div>
      {[['Production, boe/d', 'boe', C.amber], ['Revenue, $/d', 'revenue', C.violet], ['Energy, MWh/d', 'mwh', C.cyan], ['Water, m³/d', 'water', C.blue], ['CO₂, t/d', 'co2', C.green], ['Downtime, h/d', 'downtime', C.red]].map(([name, key, color]) => (
        <Panel key={key} span={4} title={name}><Chart height={200} option={chart(key, color)} /></Panel>
      ))}
      <Panel span={7} title={`Equipment failure risk within ${horizon}`} note="Select a row for details">
        <Table rows={eq.slice(0, 10)} onRow={(e) => open({ type: 'equipment', id: e.id })} cols={[['Tag', (e) => <b>{e.id}</b>], ['Equipment', (e) => e.name], ['Risk', (e) => <Pill tone={risk(e) > 40 ? 'bad' : risk(e) > 20 ? 'warn' : 'ok'}>{risk(e)}%</Pill>], ['RUL', (e) => e.rul + ' d'], ['Action', (e) => (e.rul < days ? 'Plan intervention' : 'Monitor')]]} />
      </Panel>
      <Panel span={5} title="Anomaly watch list">
        <ul className="list">{ALERTS.filter((a) => a.level !== 'Info' && (fac === 'ALL' || a.fid === fac)).map((a) => <li key={a.id}><button onClick={() => open({ type: 'alert', alert: a })}><Pill tone={toneOf(a.level)}>{a.eq}</Pill><span>{a.title}</span></button></li>)}</ul>
      </Panel>
    </div>
  );
}

export function Reports() {
  const { fac, range } = useApp();
  const types = useContext(ReportSet) || ['Executive', 'Energy', 'Water', 'Financial', 'HSE', 'Sustainability', 'Operational performance'];
  const [chosen, setType] = useState(types[0]);
  const type = types.includes(chosen) ? chosen : types[0];
  const [msg, setMsg] = useState('');
  const data = reportData(type, fac, range);
  const csv = [['Metric', 'Current', 'Previous', 'Change %'], ...data.map((d) => [d.name, d.cur, d.prev, d.change])].map((r) => r.map((x) => `"${x}"`).join(',')).join('\n');
  const copy = async () => {
    try { await navigator.clipboard.writeText(csv); setMsg('CSV copied. Paste it into a spreadsheet.'); }
    catch {
      const box = Object.assign(document.createElement('textarea'), { value: csv });
      document.body.appendChild(box); box.select();
      const ok = document.execCommand('copy'); box.remove();
      setMsg(ok ? 'CSV copied. Paste it into a spreadsheet.' : 'Copy is blocked here. Open the file in a browser and try again.');
    }
  };
  const worst = data.filter((d) => d.bad).slice(0, 3);
  return (
    <div className="grid">
      <Panel span={3} title="Report library">
        <ul className="list">{types.map((x) => <li key={x}><button className={x === type ? 'on' : ''} onClick={() => { setType(x); setMsg(''); }}><span>{x} report</span></button></li>)}</ul>
      </Panel>
      <Panel span={9} title={`${type} report`} note={`${fac === 'ALL' ? 'All facilities' : facility(fac).name}, last ${range.days} days to 28 Dec 2026. Simulated data.`} actions={<button className="btn" onClick={copy}>Copy CSV</button>}>
        <p className="callout">{worst.length ? `Needs attention: ${worst.map((d) => `${d.name.toLowerCase()} (${d.change > 0 ? '+' : ''}${d.change}%)`).join(', ')}.` : 'No metric moved in the wrong direction by more than 1% against the prior period.'}</p>
        <Table rows={data} cols={[['Metric', (d) => d.name], ['Current', (d) => nf(d.cur, d.cur < 100 ? 2 : 0)], ['Previous', (d) => nf(d.prev, d.prev < 100 ? 2 : 0)], ['Change', (d) => <Pill tone={d.bad ? 'warn' : 'ok'}>{d.change > 0 ? '+' : ''}{d.change}%</Pill>]]} />
        {msg && <p className="note" role="status">{msg}</p>}
      </Panel>
    </div>
  );
}
