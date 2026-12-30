import React, { useState } from 'react';
import { safety, INCIDENTS, FACILITIES, facility, TODAY, nf, sum } from '../data.js';
import { C, Panel, Kpi, Chart, Tabs, Table, Pill, Meter, Stats, useApp, xy, donut, hbar, toneOf, useTick, wobble } from '../ui.jsx';
import { Board } from '../Board.jsx';
import { SiteMap } from '../flows.jsx';

const PERMITS = [
  ['PTW', 'Permit to Work', [['PTW-8812', 'REF', 'Exchanger bundle pull', 'Active'], ['PTW-8815', 'OFF', 'Crane maintenance', 'Active'], ['PTW-8819', 'GAS', 'Relief valve swap', 'Pending approval'], ['PTW-8820', 'STO', 'Tank external inspection', 'Scheduled']]],
  ['JSA', 'Job Safety Analysis', [['JSA-3301', 'PET', 'Catalyst loading', 'Approved'], ['JSA-3304', 'FLD', 'Wellhead servicing', 'Approved'], ['JSA-3309', 'EXP', 'Loading arm repair', 'In review']]],
  ['Confined space', 'Confined Space Entry', [['CSE-204', 'REF', 'Column C-301 tray repair', 'Active'], ['CSE-205', 'STO', 'Tank T-103 cleaning', 'Scheduled']]],
  ['Hot work', 'Hot Work Permits', [['HW-991', 'PIP', 'Segment 7 welding', 'Active'], ['HW-994', 'REF', 'Pipe rack bracket', 'Suspended']]],
  ['Height', 'Work at Height', [['WAH-611', 'OFF', 'Flare boom inspection', 'Active'], ['WAH-614', 'PET', 'Sphere painting', 'Active']]],
  ['LOTO', 'Lock Out Tag Out', [['LOTO-450', 'REF', 'Pump P-201 isolation', 'Active'], ['LOTO-451', 'GAS', 'Compressor K-101 motor', 'Pending approval']]],
  ['Emergency', 'Emergency Response', [['DR-77', 'OFF', 'Abandon platform drill', 'Completed'], ['DR-78', 'REF', 'Fire team muster drill', 'Scheduled']]],
];

export default function HSE() {
  const { fac, range, open } = useApp();
  const [permit, setPermit] = useState('PTW');
  const [sev, setSev] = useState('All');
  const t = useTick(2500);
  const n = Math.max(range.days, 30);
  const { cur, prev, list, hours } = safety(fac, n);
  const months = Array.from({ length: 12 }, (_, i) => ({ from: (11 - i) * 30, label: new Date(TODAY - (11 - i) * 30 * 864e5).toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' }) }));
  const scope = INCIDENTS.filter((i) => fac === 'ALL' || i.fid === fac);
  const month = (kinds) => months.map((m) => scope.filter((i) => i.ago >= m.from && i.ago < m.from + 30 && (!kinds || kinds.includes(i.kind))).length);
  const spark = (kinds) => month(kinds);
  const count = (key) => Object.entries(list.reduce((o, i) => ((o[i[key]] = (o[i[key]] || 0) + 1), o), {})).sort((a, b) => b[1] - a[1]);
  const k = (label, key, color, kinds, extra = {}) => <Kpi label={label} color={color} cur={cur[key]} prev={prev[key]} series={spark(kinds)} lowerBetter format={(v) => nf(v)} note={`vs prior ${n}d: ${nf(prev[key], extra.dec || 0)}`} {...extra} />;
  const facs = fac === 'ALL' ? FACILITIES : [facility(fac)];
  const perf = facs.map((f) => ({ ...f, ...safety(f.id, Math.max(n, 90)).cur }));
  const shown = list.filter((i) => sev === 'All' || i.severity === sev);
  const people = sum(facs, (f) => f.staff);
  const [, permitName, permitRows] = PERMITS.find((x) => x[0] === permit);
  const detectors = [['Gas detectors', 642, 2], ['Flame detectors', 218, 0], ['Smoke and heat', 874, 1], ['Manual call points', 310, 0]];

  return (
    <div className="grid">
      <Panel span={12} title="Safety board" note="Click a card in the picture or a tab under it" className="flush"><Board id="hse" /></Panel>
      <div className="kpis s12 four">
        {k('Total incidents', 'total', C.cyan)}
        {k('Lost time injuries', 'lti', C.red, ['Lost time injury'])}
        {k('TRIR', 'trir', C.violet, ['Lost time injury', 'Recordable injury'], { format: (v) => v.toFixed(2), dec: 2 })}
        {k('LTIFR', 'ltifr', C.violet, ['Lost time injury'], { format: (v) => v.toFixed(2), dec: 2 })}
        {k('Near misses', 'near', C.amber, ['Near miss'])}
        {k('Fatalities', 'fatal', C.green, ['Fatality'])}
        {k('Unsafe conditions', 'unsafe', C.warn, ['Unsafe condition'])}
        {k('Safety compliance', 'compliance', C.green, ['Gas leak', 'Recordable injury'], { lowerBetter: false, unit: '%', format: (v) => v.toFixed(1), series: undefined, dec: 1 })}
      </div>
      {range.days < 30 && <p className="callout s12">Safety rates use at least 30 days so that they stay meaningful.</p>}

      <Panel span={12} title="Safety monitoring" note={permitName} actions={<Tabs options={PERMITS.map((x) => x[0])} value={permit} onChange={setPermit} />}>
        <Table rows={permitRows.filter((r) => fac === 'ALL' || r[1] === fac)} cols={[['Reference', (r) => <b>{r[0]}</b>], ['Facility', (r) => facility(r[1]).name], ['Work', (r) => r[2]], ['State', (r) => <Pill tone={r[3] === 'Suspended' ? 'bad' : r[3].startsWith('Pending') || r[3] === 'In review' ? 'warn' : r[3] === 'Scheduled' ? 'info' : 'ok'}>{r[3]}</Pill>]]} />
      </Panel>

      <Panel span={4} title="Fire and gas detection" note="Healthy devices">
        {detectors.map(([name, total, fault]) => <Meter key={name} label={name} value={total - fault} max={total} color={fault ? C.warn : C.green} right={`${total - fault} / ${total}`} />)}
      </Panel>
      <Panel span={4} title="Process safety status" note="Simulated readings, not a control system">
        <Stats items={[
          ['Gas level, highest detector', `${wobble(4.2, t, 1, 0.12).toFixed(1)}% LEL`, 'up'], ['High-pressure alerts', '1: V-220', 'warnc'], ['High-temperature alerts', '1: P-201 bearing', 'warnc'],
          ['Emergency shutdown (ESD)', 'Healthy, not tripped', 'up'], ['Safety instrumented systems', '47 of 48 loops healthy'], ['SIS bypasses open', '1, expires 29 Dec', 'warnc'],
        ]} />
      </Panel>
      <Panel span={4} title="Workforce safety">
        <Stats items={[['Personnel on site (tracked)', nf(Math.round(wobble(people * 0.62, t, 2, 0.006)))], ['Contractors on site', nf(Math.round(people * 0.21))], ['Exposure man-hours', nf(Math.round(hours))]]} />
        <Meter label="PPE compliance" value={96.8} color={C.green} />
        <Meter label="Contractor safety score" value={91.4} />
        <Meter label="Training and certification current" value={93.2} color={C.violet} />
        <Meter label="Noise and H₂S exposure within limits" value={98.1} color={C.green} />
      </Panel>

      <Panel span={8} title="Incident trends" note="Last 12 months">
        <Chart option={xy(months.map((m) => m.label), [['Near miss', C.cyan], ['Unsafe condition', C.warn], ['First aid', C.blue], ['Gas leak', C.violet], ['Recordable injury', C.amber], ['Lost time injury', C.red]].map(([name, color]) => ({ name, color, type: 'bar', stack: 'i', data: month([name]) })))} />
      </Panel>
      <Panel span={4} title="Severity classification"><Chart option={donut(count('severity').map(([name, value]) => ({ name, value, itemStyle: { color: name === 'High' ? C.red : name === 'Medium' ? C.warn : C.cyan } })), String(list.length))} /></Panel>

      <Panel span={4} title="Root cause analysis"><Chart option={hbar(count('cause').map((x) => x[0]), count('cause').map((x) => x[1]))} /></Panel>
      <Panel span={4} title="Incident locations" note="Count this period"><SiteMap value={(id) => list.filter((i) => i.fid === id).length} unit="" color={C.red} onPick={(id) => open({ type: 'facility', id })} /></Panel>
      <Panel span={4} title="Safety performance by facility">
        <Table rows={perf} cols={[['Facility', (f) => f.short], ['Incidents', (f) => f.total], ['TRIR', (f) => f.trir.toFixed(2)], ['Compliance', (f) => <Pill tone={f.compliance > 95 ? 'ok' : 'warn'}>{f.compliance.toFixed(1)}%</Pill>]]} />
      </Panel>

      <Panel span={12} title="Incident management and corrective actions" note="Select an incident for details" actions={<Tabs options={['All', 'High', 'Medium', 'Low']} value={sev} onChange={setSev} />}>
        <Table rows={shown.slice(0, 12)} onRow={(i) => open({ type: 'incident', incident: i })} cols={[
          ['ID', (i) => <b>{i.id}</b>], ['Date', (i) => i.date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', timeZone: 'UTC' })], ['Facility', (i) => facility(i.fid).short], ['Incident', (i) => i.title],
          ['Severity', (i) => <Pill tone={toneOf(i.severity)}>{i.severity}</Pill>], ['Corrective action', (i) => i.action], ['Status', (i) => <Pill tone={toneOf(i.status)}>{i.status}</Pill>],
        ]} />
      </Panel>
    </div>
  );
}
