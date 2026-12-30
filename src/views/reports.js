import { slice, safety, avg } from '../data.js';

/* [metric, row accessor, true when lower is better] */
const M = {
  oil: ['Oil production bbl/d', (r) => r.oil], gas: ['Gas production MMSCFD', (r) => r.gas], rev: ['Revenue $/d', (r) => r.revenue], opex: ['OPEX $/d', (r) => r.opex, true],
  ebitda: ['EBITDA $/d', (r) => r.ebitda], net: ['Net profit $/d', (r) => r.net], capex: ['CAPEX $/d', (r) => r.capex, true], mwh: ['Energy MWh/d', (r) => r.mwh, true],
  ecost: ['Energy cost $/d', (r) => r.energyCost, true], solar: ['Solar MWh/d', (r) => r.energy.solar], water: ['Water m3/d', (r) => r.water, true], fresh: ['Freshwater m3/d', (r) => r.fresh, true],
  recy: ['Recycled water m3/d', (r) => r.recycled], wcost: ['Water cost $/d', (r) => r.waterCost, true], co2: ['CO2 t/d', (r) => r.co2, true], flare: ['Flaring MMSCF/d', (r) => r.flare, true],
  avail: ['Availability %', (r) => r.availability], eff: ['Operational efficiency %', (r) => r.efficiency], down: ['Downtime h/d', (r) => r.downtime, true],
};
const SETS = {
  Executive: ['oil', 'gas', 'rev', 'opex', 'net', 'eff', 'avail', 'mwh', 'water', 'co2'], Energy: ['mwh', 'ecost', 'solar'], Water: ['water', 'fresh', 'recy', 'wcost'],
  Financial: ['rev', 'opex', 'capex', 'ebitda', 'net', 'ecost', 'wcost'], HSE: [], Sustainability: ['co2', 'flare', 'water', 'recy', 'solar'], 'Operational performance': ['oil', 'gas', 'avail', 'eff', 'down'],
};
const row = (name, cur, prev, lower) => {
  const change = +(prev ? ((cur - prev) / Math.abs(prev)) * 100 : cur ? 100 : 0).toFixed(1);
  return { name, cur: +cur.toFixed(2), prev: +prev.toFixed(2), change, bad: (lower ? change : -change) > 1 };
};
export function reportData(type, fac, range) {
  if (type === 'HSE') {
    const s = safety(fac, Math.max(30, range.days));
    return [['Total incidents', 'total', true], ['Lost time injuries', 'lti', true], ['TRIR', 'trir', true], ['LTIFR', 'ltifr', true], ['Near misses', 'near', true], ['Unsafe conditions', 'unsafe', true], ['Compliance %', 'compliance']]
      .map(([n, k, l]) => row(n, s.cur[k], s.prev[k], l));
  }
  const { cur, prev } = slice(fac, range.days);
  return SETS[type].map((k) => { const [n, f, l] = M[k]; return row(n, avg(cur, f), avg(prev, f), l); });
}
