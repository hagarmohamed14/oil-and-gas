import React, { useEffect, useRef, useState } from 'react';
import { facility, slice, rows, FACILITIES, EQUIPMENT, ALERTS, INCIDENTS, avg, nf, money, compact, fmtDay } from './data.js';
import { ADAPTERS } from './adapters.js';
import { C, Chart, Pill, Stats, Table, Tabs, xy, hbar, toneOf, useApp, useTick, wobble } from './ui.jsx';

function KpiDetail({ p }) {
  const { fac, range } = useApp();
  const { cur } = slice(fac, range.days);
  const values = p.series || [];
  const byFac = p.detail && fac === 'ALL' ? FACILITIES.map((f) => ({ n: f.short, v: avg(slice(f.id, range.days).cur, (r) => r[p.detail]) })).filter((x) => x.v).sort((a, b) => b.v - a.v) : [];
  const [tab, setTab] = useState('Data');
  const delta = p.prev ? ((p.cur - p.prev) / Math.abs(p.prev)) * 100 : 0;
  const mean = values.length ? avg(values, (v) => v) : p.cur;
  const recent = values.length > 6 ? (avg(values.slice(-7), (v) => v) / mean - 1) * 100 : 0;
  if (tab === 'Analysis') {
    return (
      <>
        <Tabs options={['Data', 'Analysis']} value={tab} onChange={setTab} />
        <ul className="insights">
          <li>{p.label} {Math.abs(delta) < 0.5 ? 'is stable' : delta > 0 ? `is up ${delta.toFixed(1)}%` : `is down ${Math.abs(delta).toFixed(1)}%`} against the previous period.</li>
          {values.length > 6 && <li>The last 7 points are {Math.abs(recent).toFixed(1)}% {recent >= 0 ? 'above' : 'below'} the period average of {p.format(mean)} {p.unit || ''}.</li>}
          {values.length > 1 && <li>The range is {p.format(Math.min(...values))} to {p.format(Math.max(...values))} {p.unit || ''}.</li>}
          {byFac.length > 1 && <li>{byFac[0].n} is the largest contributor and {byFac[byFac.length - 1].n} the smallest.</li>}
          <li>All values are simulated.</li>
        </ul>
      </>
    );
  }
  return (
    <>
      <Tabs options={['Data', 'Analysis']} value={tab} onChange={setTab} />
      <Stats items={[['Current', `${p.format(p.cur)} ${p.unit || ''}`], ['Previous period', `${p.format(p.prev)} ${p.unit || ''}`], ['Change', p.prev ? `${(((p.cur - p.prev) / Math.abs(p.prev)) * 100).toFixed(2)}%` : 'n/a'],
        ...(values.length ? [['Highest', p.format(Math.max(...values))], ['Lowest', p.format(Math.min(...values))]] : [])]} />
      {values.length > 0 && <><h4>Trend</h4><Chart height={240} option={xy(values.length === cur.length ? cur.map((r) => fmtDay(r.date)) : values.map((_, i) => `M-${values.length - 1 - i}`), [{ name: p.label, data: values.map((v) => +v.toFixed(2)), area: true, color: p.color }])} /></>}
      {byFac.length > 0 && <><h4>By facility, daily average</h4><Chart height={250} option={hbar(byFac.map((x) => x.n), byFac.map((x) => +x.v.toFixed(2)), p.color)} /></>}
    </>
  );
}

function FacilityDetail({ id }) {
  const { range, open, setFac, fac } = useApp();
  const f = facility(id);
  const { cur } = slice(id, range.days);
  const a = (k) => avg(cur, (r) => r[k]);
  const eq = EQUIPMENT.filter((e) => e.fid === id);
  const alerts = ALERTS.filter((x) => x.fid === id);
  return (
    <>
      <p className="note">{f.type}. Averages for the last {range.days} days, simulated.</p>
      <Stats items={[
        ...(f.oil ? [['Oil', compact(a('oil')) + ' bbl/d']] : []), ...(f.gas ? [['Gas', nf(a('gas')) + ' MMSCFD']] : []), ...(f.throughput ? [['Throughput', compact(a('thr')) + (id === 'PET' ? ' t/d' : ' bbl/d')]] : []),
        ['Availability', a('availability').toFixed(1) + '%'], ['Energy', compact(a('mwh')) + ' MWh/d'], ['Water', compact(a('water')) + ' m³/d'], ['CO₂', compact(a('co2')) + ' t/d'], ['EBITDA', money(a('ebitda')) + '/d'], ['Personnel', nf(f.staff)],
        ['Incidents, 90 days', INCIDENTS.filter((i) => i.fid === id && i.ago < 90).length],
      ]} />
      <button className="btn" onClick={() => setFac(fac === id ? 'ALL' : id)}>{fac === id ? 'Show all facilities' : 'Filter dashboard to this facility'}</button>
      <h4>Availability</h4>
      <Chart height={180} option={xy(cur.map((r) => fmtDay(r.date)), [{ name: 'Availability %', data: cur.map((r) => +r.availability.toFixed(1)), area: true, color: C.green }])} />
      {eq.length > 0 && <><h4>Equipment</h4><Table rows={eq} onRow={(e) => open({ type: 'equipment', id: e.id })} cols={[['Tag', (e) => <b>{e.id}</b>], ['Name', (e) => e.name], ['Status', (e) => <Pill tone={toneOf(e.status)}>{e.status}</Pill>]]} /></>}
      {alerts.length > 0 && <><h4>Alerts</h4><ul className="list">{alerts.map((x) => <li key={x.id}><button onClick={() => open({ type: 'alert', alert: x })}><Pill tone={toneOf(x.level)}>{x.level}</Pill><span>{x.title}</span></button></li>)}</ul></>}
    </>
  );
}

function EquipmentDetail({ id }) {
  const e = EQUIPMENT.find((x) => x.id === id);
  const t = useTick(1500);
  return (
    <>
      <p className="note">{e.id} · {e.type} · {facility(e.fid).name}</p>
      <Stats items={[
        ['Operating status', e.status, e.status === 'Running' ? 'up' : e.status === 'Watch' ? 'warnc' : 'down'], ['Performance score', `${e.health} / 100`],
        ['Temperature', nf(wobble(e.temp, t, 1, 0.01), 1) + ' °C'], ['Pressure', nf(wobble(e.pressure, t, 2), 1) + ' bar'], ['Vibration', nf(wobble(e.vibration, t, 3, 0.04), 2) + ' mm/s'], ['Operating load', nf(wobble(e.load, t, 4), 1) + '%'],
        ['Failure probability', e.failure + '%'], ['Remaining useful life', e.rul + ' days'],
      ]} />
      <h4>Performance score, last 60 days</h4>
      <Chart height={200} option={xy(e.trend.map((_, i) => `-${59 - i}d`), [{ name: 'Score', data: e.trend, area: true, color: e.health < 70 ? C.red : C.cyan }])} />
      <h4>Maintenance history</h4>
      <Table rows={e.history} cols={[['Date', (h) => h.date], ['Task', (h) => h.task], ['Type', (h) => h.kind], ['Hours', (h) => h.hours]]} />
    </>
  );
}

export default function Drawer({ panel, close }) {
  const { open, ack, acked } = useApp();
  const ref = useRef();
  useEffect(() => { ref.current.scrollTop = 0; ref.current.focus(); }, [panel]);
  let title, body;
  if (panel.type === 'kpi') { title = panel.label; body = <KpiDetail p={panel} key={panel.label} />; }
  if (panel.type === 'facility') { title = facility(panel.id).name; body = <FacilityDetail id={panel.id} />; }
  if (panel.type === 'equipment') { const e = EQUIPMENT.find((x) => x.id === panel.id); title = e.name; body = <EquipmentDetail id={panel.id} key={panel.id} />; }
  if (panel.type === 'alert') {
    const a = panel.alert; title = a.title;
    body = (
      <>
        <Stats items={[['Severity', a.level], ['Raised', `28 Dec ${a.time}`], ['Facility', facility(a.fid).name], ['Equipment', a.eq]]} />
        <p>{a.detail}</p><h4>Recommended action</h4><p>{a.action}</p>
        <div className="row">
          <button className="btn" disabled={acked.includes(a.id)} onClick={() => ack(a.id)}>{acked.includes(a.id) ? 'Acknowledged' : 'Acknowledge'}</button>
          <button className="btn ghost" onClick={() => open({ type: 'equipment', id: a.eq })}>Open equipment</button>
        </div>
        <p className="note">Acknowledging applies to this browser session only. Nothing is sent to a plant system.</p>
      </>
    );
  }
  if (panel.type === 'incident') {
    const i = panel.incident; title = `${i.id}: ${i.title}`;
    body = <Stats items={[['Type', i.kind], ['Severity', i.severity], ['Date', fmtDay(i.date) + ' ' + i.date.getUTCFullYear()], ['Facility', facility(i.fid).name], ['Root cause', i.cause], ['Corrective action', i.action], ['Status', i.status]]} />;
  }
  if (panel.type === 'sources') {
    title = 'Data sources and integrations';
    body = (
      <>
        <p className="note">Every figure comes from the built-in simulator. These are the planned connection points.</p>
        <Table rows={ADAPTERS} cols={[['System', (a) => <b>{a.name}</b>], ['Route', (a) => a.via], ['Feeds', (a) => a.feeds], ['State', () => <Pill tone="info">Not connected</Pill>]]} />
      </>
    );
  }
  return (
    <div className="scrim" onClick={close}>
      <aside className="drawer" role="dialog" aria-label={title} tabIndex={-1} ref={ref} onClick={(e) => e.stopPropagation()}>
        <header><h2>{title}</h2><button className="icon" onClick={close} aria-label="Close">✕</button></header>
        {body}
      </aside>
    </div>
  );
}
