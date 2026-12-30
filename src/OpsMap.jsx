/* Interactive operations map: SIMULATION. Numbers come from sim.js. */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import map from './assets/map.jpg';
import Full from './Full.jsx';
import useZoom from './useZoom.jsx';
import { C, Chart, Pill, Stats, Table, Tabs, Panel, useApp, xy, hbar } from './ui.jsx';
import { money, nf, compact } from './data.js';
import { CHAINS, SCENARIOS, PIPES, ROADS, SEA, ROUTES, L_PER_BBL, SM3_PER_MMSCF, buildAssets, simulate, impact, planTrucks } from './sim.js';

const COLOR = { Oil: '#FFB25C', Gas: '#8FE3FF', Refined: '#E3B5FF' };
const TONE = { Running: '#20D68A', Warning: '#FFB547', Critical: '#FF4555', Standby: '#8AA0FF' };
const pill = (s) => (s === 'Running' ? 'ok' : s === 'Warning' ? 'warn' : s === 'Critical' ? 'bad' : 'info');
const chainOf = (p) => (p === 'Oil' ? 'crude' : p === 'Gas' ? 'gas' : 'refined');
const n0 = (v) => nf(v, 0);
/* A volume in its own unit, plus litres or standard cubic metres. */
const vol = (v, unit) => (v == null ? 'Not applicable' : unit.startsWith('MMSCF') ? `${nf(v, 1)} ${unit} (${compact(v * SM3_PER_MMSCF)} Sm³)` : unit.startsWith('bbl') ? `${compact(v)} ${unit} (${compact(v * L_PER_BBL)} L)` : `${n0(v)} ${unit}`);
/* Which assets a scenario hits. */
const HIT = { shortage: (a) => a.type === 'Well', leak: (a) => a.id === 'PL-05' || a.id === 'PL-01', delay: (a) => a.truck || a.ship, truck: (a) => a.truck, overflow: (a) => a.type === 'Storage tank', demand: (a) => a.type === 'Distribution facility' || a.type === 'Export terminal', equipment: (a) => a.type === 'Refinery' || a.type === 'Processing plant', loss: (a) => a.type === 'Storage tank' };

function Select({ label, value, set, options }) {
  return <label className="fsel"><span>{label}</span><select value={value} onChange={(e) => set(e.target.value)}>{options.map((o) => <option key={o}>{o}</option>)}</select></label>;
}

function Details({ a, affected, close }) {
  const [tab, setTab] = useState('Details');
  useEffect(() => setTab('Details'), [a.id]);
  const key = chainOf(a.product), sim = simulate(key, 'none', 0, 1), c = CHAINS[key];
  const perDay = a.actual == null ? null : a.unit === 't/d' ? a.actual * 960 : a.unit === 'L' ? (a.actual / L_PER_BBL) * CHAINS.refined.price : a.actual * c.price;
  const util = a.capacity && a.actual != null ? (a.actual / a.capacity) * 100 : null;
  const status = affected ? 'Warning' : a.status;
  const flow = a.actual == null ? 'Not applicable' : a.unit.startsWith('MMSCF') ? `${nf(a.actual / 24, 1)} MMSCF/h` : a.unit === 'bbl/d' ? `${n0(a.actual / 24)} bbl/h` : a.unit === 't/d' ? `${n0(a.actual / 24)} t/h` : a.unit === 'L' ? 'Moves with truck' : 'In transit';
  const items = [
    ['Asset ID', a.id], ['Type', a.type], ['Location', a.location], ['Status', status, status === 'Running' ? 'up' : status === 'Critical' ? 'down' : 'warnc'],
    ['Product type', a.cargo || a.product], ['Capacity', vol(a.capacity, a.unit)], [a.unit === 'L' || a.ship ? 'Loaded quantity' : 'Actual production or flow', vol(a.actual, a.unit)],
    ['Daily output', a.unit.endsWith('/d') || a.unit === 'MMSCFD' ? vol(a.actual, a.unit) : 'Not applicable'], ['Inventory', a.inventory == null ? 'No storage at this asset' : vol(a.inventory, a.unit.replace('/d', ''))],
    ['Temperature', a.temp == null ? 'Not applicable' : `${n0(a.temp)} °C`], ['Pressure', a.pressure == null ? 'Not applicable' : `${nf(a.pressure, 1)} bar`], ['Flow rate', flow],
  ];
  return (
    <aside className="glass detail" aria-live="polite">
      <header><div><small>SIMULATION · {a.type}</small><h3>{a.name}</h3></div><button className="icon" onClick={close} aria-label="Close details">✕</button></header>
      <Tabs options={['Details', 'History', 'Analysis']} value={tab} onChange={setTab} />
      {tab === 'Details' && (
        <>
          {a.truck && <Stats items={[
            ['Truck ID', a.id], ['Capacity', `${n0(a.cap)} L`], ['Product', a.cargo], ['Loaded quantity', `${n0(a.loaded)} L`], ['Remaining capacity', `${n0(a.cap - a.loaded)} L`], ['Origin', a.origin], ['Destination', a.destination], ['Route', a.location], ['Distance', `${a.km} km`], ['ETA', `${nf(a.eta, 1)} h`], ['Transportation cost', money(a.cost)], ['Driver', a.driver], ['Vehicle status', a.state],
          ]} />}
          {a.ship && <Stats items={[['Origin', a.origin], ['Destination', a.destination], ['Distance', `${a.km} km`], ['ETA', `${nf(a.eta, 1)} h`]]} />}
          <Stats items={items} />
          <h4>Active alerts</h4>
          {a.alerts.length || affected ? <ul className="alist">{affected && <li><Pill tone="warn">Scenario</Pill>Affected by the running scenario</li>}{a.alerts.map((x) => <li key={x.title}><Pill tone={x.level === 'Critical' ? 'bad' : 'warn'}>{x.level}</Pill>{x.title}</li>)}</ul> : <p className="note">No active alerts.</p>}
        </>
      )}
      {tab === 'History' && (a.history
        ? <><p className="note">Last 30 days, {a.unit}</p><Chart height={220} option={xy(a.history.map((_, i) => `D-${29 - i}`), [{ name: a.unit, data: a.history, area: true, color: COLOR[a.product] }])} /></>
        : <p className="note">This asset has no production history. Trucks, ships and routes show current trip values under Details.</p>)}
      {tab === 'Analysis' && (
        <>
          <Stats items={[['Utilisation', util == null ? 'Not applicable' : `${nf(util, 1)}%`], ['Spare capacity', util == null ? 'Not applicable' : vol(a.capacity - a.actual, a.unit)], ['Product value handled', perDay == null ? 'Not applicable' : money(perDay) + (a.unit === 'L' || a.ship ? '' : '/day')],
            ...(a.history ? [['30-day change', `${nf((a.history[29] / a.history[0] - 1) * 100, 1)}%`]] : []), ['Network losses, this product', `${nf((sim.lossTotal / sim.src) * 100, 2)}%`]]} />
          <p>{status === 'Critical' ? 'A critical alert is open. Inspect before raising the rate.' : status === 'Warning' ? 'Needs attention. Check the alert and keep a backup route or unit ready.' : util != null && util > 92 ? 'Close to capacity, so there is little room for extra demand.' : 'Operating inside normal limits in this simulation.'}</p>
        </>
      )}
    </aside>
  );
}

function Network({ assets, visible, selected, select, scenario, running }) {
  const zm = useZoom(1306, 835), svg = zm.svgProps.ref;
  useEffect(() => { if (running) svg.current.unpauseAnimations?.(); else svg.current.pauseAnimations?.(); }, [running]);
  const byId = Object.fromEntries(assets.map((a) => [a.id, a]));
  const hit = (a) => HIT[scenario]?.(a);
  const props = (a) => ({ className: `node ${visible(a) ? '' : 'dim'} ${selected === a.id ? 'sel' : ''}`, onClick: () => visible(a) && select(a.id), onKeyDown: (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), select(a.id)), tabIndex: visible(a) ? 0 : -1, role: 'button', 'aria-label': `${a.id} ${a.name}`, 'data-id': a.id });
  const tone = (a) => (hit(a) ? (scenario === 'leak' || scenario === 'equipment' || scenario === 'overflow' ? TONE.Critical : TONE.Warning) : TONE[a.status]);
  return (
    <div className="mapzoom">{zm.controls}
    <svg {...zm.svgProps} className={`opsmap ${running ? '' : 'paused'}`} role="group" aria-label="Simulated oil and gas network in Egypt">
      <image href={map} width="1306" height="987" />
      {[...ROADS, ...SEA].map((r) => <g key={r.id} {...props(byId[r.id])}><title>{r.name}</title><path d={r.d} className="hitline" /><path d={r.d} className="road" /></g>)}
      {PIPES.map((p) => { const a = byId[p.id]; return <g key={p.id} {...props(a)}><title>{`${p.id} ${p.name}`}</title><path d={p.d} className="hitline" /><path d={p.d} className={`pflow ${hit(a) ? 'alarm' : ''}`} stroke={hit(a) ? TONE.Critical : COLOR[p.product]} /></g>; })}
      {assets.filter((a) => a.x != null).map((a) => (
        <g key={a.id} {...props(a)} transform={`translate(${a.x},${a.y})`}>
          <title>{`${a.id} ${a.name}`}</title>
          {(a.status === 'Critical' || hit(a)) && <circle r="20" fill="none" stroke={tone(a)} strokeWidth="3" className="pulse" />}
          <circle r="13" fill="rgba(5,5,5,.82)" stroke={tone(a)} strokeWidth="3.5" />
          <circle r="5" fill={COLOR[a.product]} />
        </g>
      ))}
      {assets.filter((a) => a.truck || a.ship).map((a) => {
        const route = [...ROADS, ...SEA].find((r) => r.id === a.road);
        const dur = a.ship ? 40 : 30;
        return (
          <g key={a.id} {...props(a)}>
            <title>{`${a.id} ${a.cargo || a.name}`}</title>
            <g>
              <rect x="-20" y="-12" width="40" height="24" rx="7" fill="rgba(5,5,5,.9)" stroke={tone(a)} strokeWidth="3" />
              {a.ship ? <path d="M-13,1 L13,1 L8,7 L-9,7 Z M-4,-5 h8 v6 h-8 Z" fill="#fff" /> : <path d="M-13,-4 h17 v8 h-17 Z M6,-2 h5 l3,3 v3 h-8 Z M-9,5 a2.5,2.5 0 1,0 .1,0 M8,5 a2.5,2.5 0 1,0 .1,0" fill="#fff" />}
              <animateMotion dur={`${dur}s`} begin={`-${a.begin * 3 + 1}s`} repeatCount="indefinite" path={route.d} />
            </g>
          </g>
        );
      })}
    </svg>
    </div>
  );
}

function Journey({ scenario, severity, days }) {
  const [key, setKey] = useState('Crude oil');
  const id = Object.keys(CHAINS).find((k) => CHAINS[k].name === key), r = simulate(id, scenario, severity, days), c = r.c;
  const [at, setAt] = useState(0);
  const unit = c.unit, per = (v) => v / days, show = (v) => vol(v, unit);
  /* quantity into each stage */
  const arrived = r.shipped - r.losses[4] - r.losses[5];
  const ins = [r.src, r.src, r.sep, r.proc, r.shipped, r.shipped - r.losses[4], arrived];
  const outs = [r.src, r.sep, r.proc, r.shipped, r.shipped - r.losses[4], arrived, r.delivered];
  const holding = [0, 0, 0, r.closing, 0, r.inTransit, 0];
  const status = (i) => (r.losses[i] / Math.max(1, ins[i]) > 0.07 ? 'Losses high' : i === 6 && r.short > r.commit * 0.001 ? 'Short' : i === 3 && r.closing / r.capacity > 0.97 ? 'Tank full' : i === 5 && r.inTransit > 0 ? 'Delayed' : 'Flowing');
  return (
    <>
      <Tabs options={Object.values(CHAINS).map((x) => x.name)} value={key} onChange={setKey} />
      <div className="journey">
        {c.stages.map(([name], i) => <button key={name} className={i === at ? 'on' : ''} onClick={() => setAt(i)} style={{ '--c': c.color }}><small>{i + 1}</small><b>{name}</b><span>{compact(per(outs[i]))} {unit}/d</span><em className={status(i) === 'Flowing' ? 'up' : 'warnc'}>{status(i)}</em></button>)}
      </div>
      <h4>{c.stages[at][0]}: daily average over {days} days</h4>
      <Stats items={[
        ['Incoming quantity', show(per(ins[at]))], ['Outgoing quantity', show(per(outs[at]))], ['Daily production', show(per(r.src))], ['Processing and handling losses', show(per(r.losses[at]))],
        ['Available quantity', show(at === 3 ? r.closing : per(outs[at]))], ['Remaining inventory', at === 3 || at === 5 ? show(holding[at]) : 'No storage at this stage'],
        ['Flow rate', `${nf(per(outs[at]) / 24, unit === 'MMSCF' ? 1 : 0)} ${unit}/h`], ['Transfer status', status(at)],
      ]} />
      <p className="note">{r.curtailed > 1 && <>Processing capacity held back {compact(r.curtailed)} {unit}, which stays upstream. </>}Tank balance over {days} days: opening {compact(r.opening)} + received {compact(r.proc)} − storage losses and overflow {compact(r.losses[3])} − shipped {compact(r.shipped)} = closing {compact(r.closing)} {unit}.</p>
    </>
  );
}

function Planner() {
  const [f, set] = useState({ need: 100000, size: 20000, trucks: 5, route: 'R2', hours: 24 });
  const route = ROUTES.find((x) => x.id === f.route), p = planTrucks({ ...f, km: route.km });
  const num = (k, label, min, max, step) => <label className="fsel"><span>{label}</span><input type="number" min={min} max={max} step={step} value={f[k]} onChange={(e) => set({ ...f, [k]: Math.min(max, Math.max(0, +e.target.value)) })} /></label>;
  const price = CHAINS.refined.price / L_PER_BBL;
  return (
    <>
      <div className="fields">
        {num('need', 'Quantity needed (litres)', 0, 5000000, 5000)}
        <label className="fsel"><span>Truck capacity</span><select value={f.size} onChange={(e) => set({ ...f, size: +e.target.value })}>{[20000, 30000, 40000].map((v) => <option key={v} value={v}>{n0(v)} L</option>)}</select></label>
        <label className="fsel"><span>Route</span><select value={f.route} onChange={(e) => set({ ...f, route: e.target.value })}>{ROUTES.map((x) => <option key={x.id} value={x.id}>{x.from} → {x.to} ({x.km} km)</option>)}</select></label>
        {num('hours', 'Deadline (hours)', 1, 240, 1)}
        <label className="fsel"><span>Trucks selected: {f.trucks}</span><input type="range" min="1" max="60" value={f.trucks} onChange={(e) => set({ ...f, trucks: +e.target.value })} /></label>
      </div>
      <Stats items={[
        ['Truck loads needed', n0(p.trips)], ['Trucks required to meet deadline', p.required == null ? 'Deadline too short' : n0(p.required)], ['Total capacity, one round', `${n0(p.capacity)} L`], ['Trips made', n0(p.made)],
        ['Delivered quantity', `${n0(p.delivered)} L`, p.remaining ? '' : 'up'], ['Remaining quantity', `${n0(p.remaining)} L`, p.remaining ? 'down' : 'up'], ['Delivery time', p.made ? `${nf(p.time, 1)} h` : 'No delivery'],
        ['Transportation cost', money(p.cost)], ['Cost per shipment', money(p.perShipment)], ['Cost per litre', p.delivered ? `$${nf(p.perLiter, 3)}` : 'n/a'], ['Product value delivered', money(p.delivered * price)], ['Shortage penalty (8% of value)', money(p.remaining * price * 0.08)],
      ]} />
      <p className="note">Assumes 55 km/h, 1.5 h loading, $1.15 per km for the return trip, $45 handling per trip and $12 per driver hour. All values are simulated.</p>
    </>
  );
}

function Simulator({ s, set }) {
  const { scenario, severity, days } = s;
  const key = s.chain, r = impact(key, scenario, severity, days), now = r.now, base = r.base, u = now.c.unit;
  const signed = (v) => (v > 0.5 ? '+' : v < -0.5 ? '−' : '') + money(Math.abs(v));
  const need = now.truckVol / days * L_PER_BBL;
  return (
    <>
      <div className="chips">{SCENARIOS.map(([id, label]) => <button key={id} aria-pressed={scenario === id} onClick={() => set({ ...s, scenario: id })}>{label}</button>)}</div>
      <div className="fields">
        <label className="fsel"><span>Product</span><select value={key} onChange={(e) => set({ ...s, chain: e.target.value })}>{Object.entries(CHAINS).map(([k, c]) => <option key={k} value={k}>{c.name}</option>)}</select></label>
        <label className="fsel"><span>Severity: {severity}%</span><input type="range" min="0" max="100" step="5" value={severity} onChange={(e) => set({ ...s, severity: +e.target.value })} /></label>
        <label className="fsel"><span>Duration: {days} days</span><input type="range" min="1" max="30" value={days} onChange={(e) => set({ ...s, days: +e.target.value })} /></label>
      </div>
      <p>{SCENARIOS.find((x) => x[0] === scenario)[2]}{scenario === 'truck' && key === 'gas' ? ' Gas moves only by pipeline, so trucks do not affect it.' : ''}</p>
      {scenario !== 'none' && now.short - base.short < 1 && base.closing - now.closing > 1 && <p className="up">Tank stock covers this event: deliveries stay on plan, but closing inventory is {compact(base.closing - now.closing)} {u} lower. Raise severity or duration to see a shortage.</p>}
      <div className="two">
        <div>
          <h4>Supply, demand and delivery</h4>
          <Table rows={[
            ['Production', base.src, now.src], ['Demand', base.demand, now.demand], ['Delivered', base.delivered, now.delivered], ['Unmet commitment', base.short, now.short], ['Closing inventory', base.closing, now.closing], ['Product lost', base.lossTotal, now.lossTotal],
          ]} cols={[['Measure', (x) => x[0]], ['Normal', (x) => `${compact(x[1])} ${u}`], ['Scenario', (x) => <b>{compact(x[2])} {u}</b>]]} />
          <Chart height={200} option={xy(now.series.map((x) => `Day ${x.day}`), [{ name: 'Delivered', data: now.series.map((x) => Math.round(x.delivered)), type: 'bar', color: C.violet }, { name: 'Commitment', data: now.series.map((x) => Math.round(x.demand)), color: C.amber }])} />
        </div>
        <div>
          <h4>Financial impact over {days} days</h4>
          <Stats items={[
            ['Product value delivered', money(now.revenue)], ['Revenue impact', signed(r.revenueImpact), r.revenueImpact < -0.5 ? 'down' : ''], ['Value of extra product lost', signed(r.lossValue)], ['Transportation expenses', money(now.transport)], ['Operational costs', money(now.operating + now.repair)],
            ['Shortage penalties', money(now.penalty)], ['Estimated financial loss', money(r.financialLoss), r.financialLoss > 1 ? 'down' : 'up'], ['Operational efficiency', `${nf(now.efficiency, 1)}%`, now.efficiency < 97 ? 'warnc' : 'up'],
            ...(u === 'bbl' ? [['Cost per litre', `$${nf((now.transport + now.operating) / Math.max(1, now.delivered * L_PER_BBL), 4)}`], ['Truck loads a day (30,000 L)', n0(Math.ceil(need / 30000))], ['Cost per shipment', now.truckVol ? money((now.truckVol * now.c.truckRate) / Math.max(1, Math.ceil((now.truckVol * L_PER_BBL) / 30000))) : 'n/a']] : []),
          ]} />
          <Chart height={200} option={hbar(['Lost revenue', 'Penalties', 'Extra costs'], [Math.max(0, -r.revenueImpact), Math.max(0, r.penalties), Math.max(0, r.extraCost)].map(Math.round), C.amber)} />
          <p className="note">Estimated loss = the larger of lost revenue and lost product value, plus added penalties and added costs. Prices are simulated, not market quotes.</p>
        </div>
      </div>
    </>
  );
}

export default function OpsMap() {
  const { running, fac } = useApp();
  const assets = useMemo(buildAssets, []);
  const [sel, setSel] = useState(null);
  const [filt, setFilt] = useState({ product: 'All', type: 'All', status: 'All', method: 'All' });
  const [sim, setSim] = useState({ chain: 'crude', scenario: 'none', severity: 50, days: 7 });
  const [tool, setTool] = useState('Product journey');
  const types = ['All', ...new Set(assets.map((a) => a.type))];
  const visible = (a) => (filt.product === 'All' || a.product === filt.product) && (filt.type === 'All' || a.type === filt.type) && (filt.status === 'All' || a.status === filt.status) && (filt.method === 'All' || a.method === filt.method) && (fac === 'ALL' || a.fid === fac);
  const f = (k) => (v) => setFilt((x) => ({ ...x, [k]: v }));
  const chosen = assets.find((a) => a.id === sel);
  const shown = assets.filter(visible);
  const count = (s) => shown.filter((a) => a.status === s).length;
  return (
    <div className="grid">
      <div className="s12 glass filters">
        <Select label="Product" value={filt.product} set={f('product')} options={['All', 'Oil', 'Gas', 'Refined']} />
        <Select label="Facility type" value={filt.type} set={f('type')} options={types} />
        <Select label="Status" value={filt.status} set={f('status')} options={['All', 'Running', 'Warning', 'Critical', 'Standby']} />
        <Select label="Transport" value={filt.method} set={f('method')} options={['All', 'Pipeline', 'Truck', 'Ship']} />
        <button className="btn ghost" onClick={() => setFilt({ product: 'All', type: 'All', status: 'All', method: 'All' })}>Reset</button>
        <div className="legend">{Object.entries(COLOR).map(([k, v]) => <span key={k}><i style={{ background: v }} />{k}</span>)}<span>{shown.length} assets · {count('Critical')} critical · {count('Warning')} warning</span></div>
      </div>
      <div className="s12 mapwrap">
        <Full ratio={1306 / 835}>
          <div className="mapstage">
            <div className="mapbox"><span className="simtag">SIMULATION</span><div className="mapscroll"><Network assets={assets} visible={visible} selected={sel} select={setSel} scenario={sim.scenario} running={running} /></div></div>
            {chosen && <Details a={chosen} affected={!!HIT[sim.scenario]?.(chosen)} close={() => setSel(null)} />}
          </div>
        </Full>
      </div>
      <Panel span={12} title="Operations tools" note="Simulated">
        <Tabs options={['Product journey', 'Truck planner', 'Shortage and loss simulator', 'All assets']} value={tool} onChange={setTool} />
        <div className="tool">
          {tool === 'Product journey' && <Journey {...sim} />}
          {tool === 'Truck planner' && <Planner />}
          {tool === 'Shortage and loss simulator' && <Simulator s={sim} set={setSim} />}
          {tool === 'All assets' && <Table rows={shown} onRow={(a) => { setSel(a.id); document.querySelector('.mapwrap')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }} cols={[['ID', (a) => <b>{a.id}</b>], ['Name', (a) => a.name], ['Type', (a) => a.type], ['Product', (a) => a.cargo || a.product], ['Status', (a) => <Pill tone={pill(a.status)}>{a.status}</Pill>]]} />}
        </div>
      </Panel>
    </div>
  );
}
