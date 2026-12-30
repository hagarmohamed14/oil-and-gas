import React from 'react';
import { slice, rows, FACILITIES, facility, safety, avg, sum, nf, compact, fmtDay } from '../data.js';
import { C, Panel, Kpi, Chart, Table, Pill, Meter, Stats, useApp, bucket, xy, hbar, gauge, tooltip } from '../ui.jsx';
import { Board } from '../Board.jsx';

export function esgScore(fac) {
  const s = slice(fac, 90).cur;
  const reuse = sum(s, (r) => r.recycled) / sum(s, (r) => r.water);
  const renew = sum(s, (r) => r.energy.solar) / sum(s, (r) => r.mwh);
  const env = Math.min(95, 52 + reuse * 45 + renew * 120);
  const soc = safety(fac, 90).cur.compliance * 0.86;
  const gov = 84;
  return { env, soc, gov, total: env * 0.45 + soc * 0.3 + gov * 0.25 };
}

export default function Sustainability() {
  const { fac, range, open } = useApp();
  const { cur, prev } = slice(fac, range.days);
  const a = (f) => avg(cur, f), p = (f) => avg(prev, f);
  const k = (label, unit, f, color, extra = {}) => <Kpi label={label} unit={unit} color={color} cur={a(f)} prev={p(f)} series={cur.map(f)} lowerBetter format={compact} {...extra} />;
  const score = esgScore(fac);
  const scope3 = (r) => sum(Object.entries(r.products), ([name, v]) => (name === 'Petrochemicals' ? 0 : v / 80)) * 0.4;
  const facs = fac === 'ALL' ? FACILITIES : [facility(fac)];
  const by = facs.map((f) => { const s = slice(f.id, range.days).cur; return { f, co2: avg(s, (r) => r.co2), flare: avg(s, (r) => r.flare) }; });
  const units = [['Furnaces and boilers', 0.34], ['Gas turbines', 0.26], ['Catalytic cracker', 0.16], ['Purchased power', 0.14], ['Flaring', 0.07], ['Fugitive methane', 0.03]];
  const w = (f) => bucket(cur, 'Weekly', f);
  const ci = (set) => (sum(set, (r) => r.co2) * 1000) / (sum(set, (r) => r.boe) || 1);
  const hasBoe = a((r) => r.boe) > 0;
  const base = avg(rows(fac).slice(0, 365), (r) => r.co2) * 365;
  const now = avg(rows(fac).slice(-365), (r) => r.co2) * 365;
  const years = ['2025', '2026', '2027', '2028', '2029', '2030'];
  const radar = {
    tooltip: { ...tooltip, trigger: 'item' },
    radar: { indicator: ['Emissions', 'Water', 'Waste', 'Safety', 'Workforce', 'Ethics', 'Board oversight'].map((name) => ({ name, max: 100 })), axisName: { color: C.dim, fontSize: 11 }, splitLine: { lineStyle: { color: '#2a2a2a' } }, splitArea: { show: false }, axisLine: { lineStyle: { color: '#2a2a2a' } }, radius: '68%' },
    series: [{ type: 'radar', data: [{ value: [score.env - 4, score.env + 3, 71, score.soc, 79, 92, 82].map(Math.round), name: 'Score', areaStyle: { color: C.violet + '55' }, lineStyle: { color: C.cyan } }] }],
  };
  const flare = a((r) => r.flare);
  const leaks = [['LDAR-104', 'GAS', 'Compressor seal vent', 3.8, 'Repair scheduled'], ['LDAR-109', 'OFF', 'Flange on test separator', 1.2, 'Monitoring'], ['LDAR-112', 'REF', 'Valve packing, FCC', 0.7, 'Fixed, verify'], ['LDAR-117', 'PIP', 'Station 3 pig trap door', 2.1, 'Open']].filter((l) => fac === 'ALL' || l[1] === fac);

  return (
    <div className="grid">
      <Panel span={12} title="Sustainability board" note="Click a card in the picture or a tab under it" className="flush"><Board id="sus" /></Panel>
      <div className="kpis s12 four">
        {k('CO₂ emissions', 't/d', (r) => r.co2, C.violet)}
        {k('Scope 1', 't/d', (r) => r.scope1, C.amber)}
        {k('Scope 2', 't/d', (r) => r.scope2, C.cyan)}
        {k('Scope 3 (estimate)', 't/d', scope3, C.blue)}
        {k('Methane', 't/d', (r) => r.scope1 * 0.0021, C.warn)}
        {k('NOx', 't/d', (r) => r.scope1 * 0.0016, C.violet)}
        {k('SOx', 't/d', (r) => r.scope1 * 0.0007 + r.flare * 0.05, C.amber)}
        {k('Particulate matter', 't/d', (r) => r.scope1 * 0.00018, C.blue, { format: (v) => v.toFixed(2) })}
        {k('Water footprint', 'm³/d', (r) => r.fresh, C.cyan)}
        {k('Waste generated', 't/d', (r) => r.boe * 0.00009 + r.waste * 0.0012, C.amber)}
        {k('Water reuse', '%', (r) => (r.recycled / r.water) * 100, C.green, { lowerBetter: false, format: (v) => v.toFixed(1) })}
        {k('Renewable share', '%', (r) => (r.energy.solar / r.mwh) * 100, C.green, { lowerBetter: false, format: (v) => v.toFixed(2) })}
      </div>

      <Panel span={3} title="Sustainability score" note="90-day composite">
        <Chart height={190} option={gauge(score.total, 'ESG score', C.green)} />
        <Meter label="Environmental" value={score.env} color={C.green} right={nf(score.env)} />
        <Meter label="Social" value={score.soc} color={C.cyan} right={nf(score.soc)} />
        <Meter label="Governance" value={score.gov} color={C.violet} right={nf(score.gov)} />
      </Panel>
      <Panel span={5} title="Greenhouse gas emissions" note="tCO₂e per week by scope">
        <Chart height={300} option={xy(w((r) => r.scope1).labels, [{ name: 'Scope 1', stack: 'g', type: 'bar', color: C.amber, data: w((r) => r.scope1).values }, { name: 'Scope 2', stack: 'g', type: 'bar', color: C.violet, data: w((r) => r.scope2).values }])} />
      </Panel>
      <Panel span={4} title="ESG performance profile"><Chart height={300} option={radar} /></Panel>

      <Panel span={4} title="Carbon footprint by facility" note="tCO₂ per day"><Chart option={hbar(by.map((x) => x.f.short), by.map((x) => Math.round(x.co2)))} /></Panel>
      <Panel span={4} title="Emissions by production unit" note="tCO₂ per day"><Chart option={hbar(units.map((u) => u[0]), units.map((u) => Math.round(a((r) => r.co2) * u[1])), C.amber)} /></Panel>
      <Panel span={4} title="Carbon intensity" note="kgCO₂ per boe">
        {hasBoe ? <Chart option={xy(cur.map((r) => fmtDay(r.date)), [{ name: 'kgCO₂/boe', data: cur.map((r) => +ci([r]).toFixed(2)), area: true, color: C.green }])} /> : <p className="empty">No production volume at this facility.</p>}
      </Panel>

      <Panel span={7} title="Carbon reduction forecast" note="Annual tCO₂ against a 30% reduction target by 2030">
        <Chart option={xy(years, [
          { name: 'Actual', data: [Math.round(base), Math.round(now), null, null, null, null] },
          { name: 'Forecast with projects', data: [null, Math.round(now), ...[0.955, 0.9, 0.84, 0.77].map((f) => Math.round(now * f))], dashed: true, color: C.green },
          { name: 'Target path', data: years.map((_, i) => Math.round(base * (1 - 0.06 * i))), color: C.amber },
        ])} />
      </Panel>
      <Panel span={5} title="Targets vs actual">
        <Meter label="Flaring intensity (limit 3.0 MMSCF/d)" value={flare} max={fac === 'ALL' ? 12 : 4} color={C.warn} right={`${flare.toFixed(2)} MMSCF/d`} />
        <Meter label="Water reuse (target 45%)" value={(a((r) => r.recycled) / a((r) => r.water)) * 100} max={45} color={C.cyan} right={`${((a((r) => r.recycled) / a((r) => r.water)) * 100).toFixed(1)}%`} />
        <Meter label="Renewable share (target 15%)" value={(a((r) => r.energy.solar) / a((r) => r.mwh)) * 100} max={15} color={C.green} right={`${((a((r) => r.energy.solar) / a((r) => r.mwh)) * 100).toFixed(1)}%`} />
        <Meter label="Waste recycled (target 75%)" value={68} max={75} color={C.violet} right="68%" />
        <Meter label="Emissions cut since 2025 (target 6% per year)" value={Math.max(0, (1 - now / base) * 100)} max={6} color={C.amber} />
      </Panel>

      <Panel span={6} title="Flaring monitoring" note="MMSCF per day">
        <Chart option={xy(cur.map((r) => fmtDay(r.date)), [{ name: 'Flared gas', type: 'bar', color: C.amber, data: cur.map((r) => +r.flare.toFixed(2)) }])} />
      </Panel>
      <Panel span={6} title="Methane leak detection and repair">
        <Table rows={leaks} onRow={(l) => open({ type: 'facility', id: l[1] })} cols={[['Ref', (l) => <b>{l[0]}</b>], ['Facility', (l) => facility(l[1]).short], ['Source', (l) => l[2]], ['kg/h', (l) => l[3]], ['State', (l) => <Pill tone={l[4] === 'Open' ? 'bad' : l[4] === 'Monitoring' ? 'info' : 'warn'}>{l[4]}</Pill>]]} />
      </Panel>

      <Panel span={4} title="Social"><Stats items={[['Workforce', nf(sum(facs, (f) => f.staff))], ['Local hiring', '82%'], ['Training hours per person', '46'], ['Community investment 2026', '$6.4M']]} /></Panel>
      <Panel span={4} title="Governance"><Stats items={[['Independent board members', '56%'], ['Ethics training complete', '97%', 'up'], ['Open audit findings', '7', 'warnc'], ['Anti-corruption cases', '0', 'up']]} /></Panel>
      <Panel span={4} title="Environmental and regulatory compliance">
        <Table rows={[['Air emissions permit', 'Compliant'], ['Water discharge permit', 'Compliant'], ['Waste manifest filing', 'Due 15 Jan'], ['Annual GHG report', 'In preparation'], ['Flaring consent', 'Compliant']]} cols={[['Obligation', (r) => r[0]], ['Status', (r) => <Pill tone={r[1] === 'Compliant' ? 'ok' : 'warn'}>{r[1]}</Pill>]]} />
      </Panel>
    </div>
  );
}
