/* Central SIMULATED data model. Every module reads from here, so the links hold:
   downtime -> production -> revenue -> profit; energy -> cost and CO2;
   water -> ESG; incidents -> safety rates; production forecast -> revenue forecast.
   To connect real systems, replace buildHistory() with an adapter (see adapters.js). */

export const TODAY = new Date(Date.UTC(2026, 11, 28));
const DAYS = 730;

let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const jit = (v, p) => v * (1 + (rnd() - 0.5) * 2 * p);
export const sum = (a, f = (x) => x) => a.reduce((s, x, i) => s + f(x, i), 0);
export const avg = (a, f = (x) => x) => (a.length ? sum(a, f) / a.length : 0);

export const FACILITIES = [
  { id: 'OFF', name: 'Alpha Offshore Platform', short: 'Offshore', type: 'Offshore platform', oil: 92000, gas: 310, throughput: 0, power: 620, water: 5200, staff: 240, x: 16, y: 26 },
  { id: 'FLD', name: 'Dune Onshore Field', short: 'Oil field', type: 'Onshore oil field', oil: 118000, gas: 140, throughput: 0, power: 540, water: 9800, staff: 380, x: 22, y: 72 },
  { id: 'GAS', name: 'Delta Gas Processing', short: 'Gas plant', type: 'Gas processing plant', oil: 0, gas: 720, throughput: 0, power: 910, water: 4600, staff: 210, x: 43, y: 40 },
  { id: 'REF', name: 'Coastal Refinery', short: 'Refinery', type: 'Refinery', oil: 0, gas: 0, throughput: 165000, power: 1850, water: 21500, staff: 940, x: 62, y: 62 },
  { id: 'PET', name: 'Olefins Petrochemical Complex', short: 'Petrochem', type: 'Petrochemical facility', oil: 0, gas: 0, throughput: 5200, power: 1240, water: 14200, staff: 520, x: 68, y: 30 },
  { id: 'STO', name: 'Harbor Storage Terminal', short: 'Tank farm', type: 'Storage terminal', oil: 0, gas: 0, throughput: 0, power: 160, water: 900, staff: 90, x: 80, y: 68 },
  { id: 'PIP', name: 'Northern Trunk Pipeline', short: 'Pipeline', type: 'Pipeline system', oil: 0, gas: 0, throughput: 0, power: 280, water: 150, staff: 70, x: 45, y: 58 },
  { id: 'EXP', name: 'Marine Export Terminal', short: 'Export', type: 'Export terminal', oil: 0, gas: 0, throughput: 0, power: 210, water: 700, staff: 130, x: 90, y: 40 },
];
export const facility = (id) => FACILITIES.find((f) => f.id === id);

export const TARIFF = { grid: 68, gas: 34, diesel: 212, solar: 12, whr: 8 }; // $/MWh
const CO2F = { grid: 0.45, gas: 0.2, diesel: 0.27, solar: 0, whr: 0 }; // t/MWh
export const SOURCES = [
  ['grid', 'Grid electricity'], ['gas', 'Natural gas'], ['diesel', 'Diesel generators'], ['solar', 'Solar'], ['whr', 'Waste heat recovery'],
];

/* ---------- market (simulated, not a live feed) ---------- */
export const COMMODITIES = [
  { id: 'brent', name: 'Brent crude', unit: '$/bbl', base: 78, vol: 0.014 },
  { id: 'wti', name: 'WTI crude', unit: '$/bbl', base: 74, vol: 0.015 },
  { id: 'ng', name: 'Natural gas', unit: '$/MMBtu', base: 3.1, vol: 0.025 },
  { id: 'rbob', name: 'RBOB gasoline', unit: '$/gal', base: 2.25, vol: 0.017 },
  { id: 'heat', name: 'Heating oil', unit: '$/gal', base: 2.45, vol: 0.016 },
  { id: 'lng', name: 'LNG (Asia)', unit: '$/MMBtu', base: 11.8, vol: 0.022 },
  { id: 'gold', name: 'Gold', unit: '$/oz', base: 2650, vol: 0.008 },
];
export const MARKET = {};
let common = Array.from({ length: DAYS }, () => rnd() - 0.5);
COMMODITIES.forEach((c) => {
  let p = c.base;
  const beta = c.id === 'gold' ? 0.1 : c.id === 'ng' || c.id === 'lng' ? 0.35 : 0.9;
  MARKET[c.id] = common.map((shock) => {
    const o = p;
    p = o * (1 + c.vol * 2.4 * (shock * beta + (rnd() - 0.5) * (1 - beta * 0.8))) + (c.base - o) * 0.02;
    return { o, c: p, h: Math.max(o, p) * (1 + rnd() * c.vol * 0.6), l: Math.min(o, p) * (1 - rnd() * c.vol * 0.6), v: Math.round(jit(c.id === 'gold' ? 190000 : 310000, 0.35)) };
  });
});

export const dates = Array.from({ length: DAYS }, (_, i) => new Date(TODAY.getTime() - (DAYS - 1 - i) * 864e5));
export const fmtDay = (d) => d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', timeZone: 'UTC' });

/* ---------- daily operating history per facility ---------- */
function buildDay(f, i) {
  const trip = rnd() < 0.025;
  const downtime = Math.min(20, trip ? 4 + rnd() * 12 : rnd() * 1.1);
  const avail = 1 - downtime / 24;
  const season = 1 + 0.06 * Math.sin(((i + 80) / 365) * Math.PI * 2);
  const trend = 0.97 + (0.05 * i) / DAYS;
  const run = (avail * trend) / 0.975;
  const oil = jit(f.oil * run, 0.02);
  const gas = jit(f.gas * run, 0.025);
  const thr = jit(f.throughput * run, 0.02);
  const load = jit(f.power * 0.45 * season * (0.55 + 0.45 * avail), 0.04) * 24 * (1.035 - (0.06 * i) / DAYS);
  const solar = load * jit(0.055 + (0.03 * i) / DAYS, 0.15);
  const whr = load * jit(f.id === 'REF' || f.id === 'PET' ? 0.14 : 0.06, 0.1);
  const diesel = load * jit(f.id === 'OFF' || f.id === 'FLD' ? 0.07 : 0.015, 0.2) * (trip ? 1.8 : 1);
  const gasE = load * jit(f.id === 'OFF' ? 0.62 : 0.4, 0.05);
  const energy = { grid: Math.max(0, load - solar - whr - diesel - gasE), gas: gasE, diesel, solar, whr };
  const water = jit(f.water * season * (0.6 + 0.4 * avail), 0.04);
  const recycled = water * jit(0.3 + (0.08 * i) / DAYS, 0.05);
  const produced = oil * 0.045 + jit(f.id === 'OFF' || f.id === 'FLD' ? 2600 : 0, 0.08);
  const fresh = water - recycled;
  const waste = water * jit(0.46, 0.05) + produced * 0.2;
  const flare = jit((f.gas * 0.004 + f.throughput / 90000 + 0.15) * (trip ? 3 : 1), 0.2); // MMSCF
  const scope1 = energy.gas * CO2F.gas + energy.diesel * CO2F.diesel + flare * 55 + thr * 0.012 + oil * 0.001;
  const scope2 = energy.grid * CO2F.grid;
  return { downtime, avail, oil, gas, thr, energy, water, recycled, fresh, produced, waste, flare, scope1, scope2 };
}
function buildHistory() {
  return Object.fromEntries(FACILITIES.map((f) => [f.id, dates.map((_, i) => buildDay(f, i))]));
}
const HISTORY = buildHistory();

/* One row per day for the selected facility (or the whole enterprise). */
function makeRows(fid) {
  const list = fid === 'ALL' ? FACILITIES : [facility(fid)];
  return dates.map((date, i) => {
    const days = list.map((f) => HISTORY[f.id][i]);
    const s = (k) => sum(days, (d) => d[k]);
    const energy = Object.fromEntries(SOURCES.map(([k]) => [k, sum(days, (d) => d.energy[k])]));
    const mwh = sum(Object.values(energy));
    const oil = s('oil'), gas = s('gas'), thr = s('thr');
    const px = (k) => MARKET[k][i].c;
    // Revenue by product ($/day). Refined and chemical products scale with throughput.
    const ref = list.some((f) => f.id === 'REF') ? HISTORY.REF[i].thr : 0;
    const pet = list.some((f) => f.id === 'PET') ? HISTORY.PET[i].thr : 0;
    const products = {
      'Crude oil': oil * px('brent') * 0.62,
      'Natural gas': gas * 1037 * px('ng') * 0.9,
      LPG: ref * 0.05 * px('brent') * 0.65,
      Gasoline: ref * 0.3 * px('rbob') * 42,
      Diesel: ref * 0.32 * px('heat') * 42,
      'Jet fuel': ref * 0.14 * px('heat') * 41,
      Petrochemicals: pet * 960,
      Lubricants: ref * 0.015 * px('brent') * 1.9,
      Bitumen: ref * 0.035 * px('brent') * 0.7,
    };
    const revenue = sum(Object.values(products));
    const energyCost = sum(SOURCES, ([k]) => energy[k] * TARIFF[k]);
    const water = s('water'), fresh = s('fresh');
    const waterCost = fresh * 1.35 + s('recycled') * 0.55 + s('waste') * 0.7;
    const maintenance = list.length * 210000 + s('downtime') * 38000;
    const logistics = oil * 1.4 + ref * 2.1 + gas * 260 + list.length * 15000;
    // Feedstock bought by the refinery and petrochemical complex.
    const feed = ref * px('brent') * 0.82 + pet * 420;
    const staffCost = sum(list, (f) => f.staff) * 520;
    const opex = energyCost + waterCost + maintenance + logistics + staffCost + oil * 7.5;
    const gross = revenue - feed - (energyCost + waterCost + oil * 7.5);
    const ebitda = revenue - feed - opex;
    const depreciation = list.length * 420000;
    const net = (ebitda - depreciation) * (ebitda > depreciation ? 0.72 : 1);
    const capex = list.length * 380000 * (1 + 0.18 * Math.sin(i / 29));
    const availability = avg(days, (d) => d.avail) * 100;
    return {
      date, oil, gas, thr, energy, mwh, energyCost, water, fresh, recycled: s('recycled'), produced: s('produced'), waste: s('waste'), waterCost,
      flare: s('flare'), scope1: s('scope1'), scope2: s('scope2'), co2: s('scope1') + s('scope2'), downtime: s('downtime'), availability,
      efficiency: availability * (0.905 + 0.012 * Math.sin(i / 41)),
      products, revenue, feed, maintenance, logistics, staffCost, opex, gross, ebitda, depreciation, net, capex, cash: ebitda - capex - Math.max(0, ebitda - depreciation) * 0.28,
      boe: oil + (gas * 1000) / 6 + thr,
      budget: revenue * (0.985 + 0.05 * Math.sin(i / 23)),
      plan: (sum(list, (f) => f.oil + f.gas * 167 + f.throughput)) * (0.985 + (0.02 * i) / DAYS),
    };
  });
}
const cache = {};
export const rows = (fid) => (cache[fid] ||= makeRows(fid));

export function slice(fid, n) {
  const r = rows(fid);
  return { cur: r.slice(-n), prev: r.slice(-2 * n, -n) };
}

/* Least-squares forecast of the next n days from the last 120. */
export function forecast(series, n = 30) {
  const y = series.slice(-120), m = y.length;
  const mx = (m - 1) / 2, my = avg(y);
  const b = sum(y, (v, i) => (i - mx) * (v - my)) / sum(y, (_, i) => (i - mx) ** 2 || 0);
  const last = avg(y.slice(-14));
  return Array.from({ length: n }, (_, i) => Math.max(0, last + b * (i + 1) * 0.6));
}
export const futureDates = (n) => Array.from({ length: n }, (_, i) => fmtDay(new Date(TODAY.getTime() + (i + 1) * 864e5)));

/* ---------- equipment ---------- */
const EQ = [
  ['P-201', 'Crude charge pump', 'Pump', 'REF', 58], ['K-101', 'Wet gas compressor', 'Compressor', 'GAS', 71], ['GT-02', 'Power gas turbine', 'Turbine', 'OFF', 86],
  ['M-310', 'Cooling water motor', 'Motor', 'PET', 92], ['PL-07', 'Trunk line segment 7', 'Pipeline', 'PIP', 88], ['T-103', 'Crude storage tank', 'Storage tank', 'STO', 79],
  ['P-114', 'Water injection pump', 'Pump', 'FLD', 83], ['K-204', 'Export gas compressor', 'Compressor', 'OFF', 64], ['F-101', 'Crude furnace', 'Furnace', 'REF', 81],
  ['C-301', 'FCC main column', 'Column', 'REF', 90], ['GT-05', 'Steam turbine generator', 'Turbine', 'PET', 87], ['P-402', 'Loading arm pump', 'Pump', 'EXP', 94],
  ['M-118', 'ESP motor, well 18', 'Motor', 'FLD', 69], ['V-220', 'HP separator', 'Vessel', 'OFF', 91], ['K-330', 'Recycle H2 compressor', 'Compressor', 'REF', 76],
  ['R-401', 'Ethylene cracker', 'Reactor', 'PET', 84],
];
const WORK = ['Bearing inspection', 'Seal replacement', 'Vibration analysis', 'Lube oil change', 'Alignment check', 'Calibration', 'Coupling replacement', 'Thickness survey'];
export const EQUIPMENT = EQ.map(([id, name, type, fid, health], n) => {
  const bad = (100 - health) / 100;
  return {
    id, name, type, fid, health,
    status: health < 65 ? 'Critical' : health < 78 ? 'Watch' : 'Running',
    temp: Math.round(jit(62 + bad * 80, 0.1)), pressure: +jit(14 + (n % 5) * 7, 0.08).toFixed(1),
    vibration: +(1.6 + bad * 12 + rnd() * 0.5).toFixed(2), load: Math.round(jit(78, 0.14)),
    failure: Math.round(bad * bad * 260 + 3), rul: Math.round(720 * (health / 100) ** 6 + 12),
    utilization: Math.round(jit(64 + health / 4, 0.06)),
    trend: Array.from({ length: 60 }, (_, i) => +(health + (bad * 22 * (59 - i)) / 59 + (rnd() - 0.5) * 2.5).toFixed(1)),
    history: Array.from({ length: 4 }, (_, k) => ({
      date: fmtDay(new Date(TODAY.getTime() - (k * 47 + 9 + n) * 864e5)), task: WORK[(n + k * 3) % WORK.length],
      kind: k % 3 === 0 ? 'Predictive' : k % 3 === 1 ? 'Preventive' : 'Corrective', hours: 3 + ((n + k) % 7),
    })),
  };
});

export const WORK_ORDERS = EQUIPMENT.flatMap((e, n) => {
  const k = e.status === 'Running' ? (n % 3 === 0 ? 1 : 0) : 2;
  return Array.from({ length: k }, (_, j) => ({
    id: `WO-${4820 + n * 3 + j}`, eq: e.id, fid: e.fid, task: WORK[(n + j * 2) % WORK.length],
    kind: e.status !== 'Running' ? (j ? 'Corrective' : 'Predictive') : 'Preventive',
    priority: e.status === 'Critical' ? 'High' : e.status === 'Watch' ? 'Medium' : 'Low',
    state: ['Open', 'In progress', 'Waiting spares', 'Scheduled'][(n + j) % 4], age: 2 + ((n * 5 + j * 11) % 34),
  }));
});

export const SPARES = [
  ['Mechanical seal kit, P-201', 2, 4, 21], ['Compressor valve set, K-101', 1, 2, 56], ['Thrust bearing, K-204', 3, 2, 35], ['Turbine igniter', 14, 8, 14],
  ['ESP cable splice kit', 5, 6, 28], ['Gas detector sensor', 42, 20, 10], ['Pipeline clamp 24 in', 4, 4, 42],
].map(([part, stock, min, lead]) => ({ part, stock, min, lead }));

/* ---------- HSE ---------- */
const CAUSES = ['Procedure not followed', 'Equipment failure', 'Inadequate isolation', 'Human factors', 'Design weakness', 'Weather'];
const KINDS = [
  ['Near miss', 'Low', 'Dropped object near walkway'], ['Near miss', 'Medium', 'Unexpected pressure on isolated line'], ['First aid', 'Low', 'Minor hand laceration'],
  ['Unsafe condition', 'Low', 'Missing guard on coupling'], ['Gas leak', 'High', 'Small hydrocarbon release at flange'], ['Recordable injury', 'Medium', 'Ankle injury on stairway'],
  ['Unsafe condition', 'Medium', 'Scaffold tag expired'], ['Near miss', 'Low', 'Vehicle reversing without spotter'],
];
export const INCIDENTS = Array.from({ length: 190 }, (_, n) => {
  const ago = Math.floor(rnd() * 720);
  const f = FACILITIES[[0, 1, 2, 3, 3, 3, 4, 4, 5, 6, 7][Math.floor(rnd() * 11)]];
  let [kind, severity, title] = KINDS[Math.floor(rnd() * KINDS.length)];
  if (n % 47 === 5) [kind, severity, title] = ['Lost time injury', 'High', 'Fracture from fall during maintenance'];
  return {
    id: `INC-${2600 - n}`, ago, date: new Date(TODAY.getTime() - ago * 864e5), fid: f.id, kind, severity, title,
    cause: CAUSES[Math.floor(rnd() * CAUSES.length)], status: ago < 20 ? 'Under investigation' : ago < 45 ? 'Actions open' : 'Closed',
    action: ['Toolbox talk and procedure refresh', 'Replace component and add to inspection plan', 'Revise isolation certificate', 'Coaching and supervision check', 'Engineering change request'][n % 5],
  };
}).sort((a, b) => a.ago - b.ago);

export function safety(fid, n) {
  const list = fid === 'ALL' ? FACILITIES : [facility(fid)];
  const hours = sum(list, (f) => f.staff) * 1.6 * n * 9;
  const within = (from, to) => INCIDENTS.filter((i) => i.ago >= from && i.ago < to && (fid === 'ALL' || i.fid === fid));
  const stat = (inc) => {
    const c = (k) => inc.filter((i) => i.kind === k).length;
    const lti = c('Lost time injury'), rec = lti + c('Recordable injury');
    return {
      total: inc.length, lti, near: c('Near miss'), unsafe: c('Unsafe condition'), fatal: 0, leaks: c('Gas leak'),
      trir: (rec * 200000) / hours, ltifr: (lti * 1e6) / hours,
      compliance: Math.max(70, 99 - (lti * 3 + rec + c('Gas leak')) * (30 / n) * 0.8 - 1.5),
    };
  };
  return { cur: stat(within(0, n)), prev: stat(within(n, 2 * n)), list: within(0, n), hours };
}

/* ---------- alerts and events ---------- */
export const ALERTS = [
  { id: 'A1', level: 'Critical', fid: 'REF', eq: 'P-201', time: '12:41', title: 'Charge pump P-201 vibration high', detail: 'Vibration is above the 4.5 mm/s alarm limit and rising over 14 days.', action: 'Switch to standby pump and inspect drive-end bearing.' },
  { id: 'A2', level: 'Warning', fid: 'OFF', eq: 'K-204', time: '12:18', title: 'Export compressor K-204 efficiency drop', detail: 'Polytropic efficiency is below baseline, consistent with fouling.', action: 'Plan online wash and verify anti-surge valve position.' },
  { id: 'A3', level: 'Warning', fid: 'PET', eq: 'M-310', time: '11:52', title: 'Cooling water demand above baseline', detail: 'Night demand is higher than the 30-day profile.', action: 'Check blowdown valve and survey header for leakage.' },
  { id: 'A4', level: 'Warning', fid: 'GAS', eq: 'K-101', time: '10:35', title: 'Wet gas compressor health declining', detail: 'Health score trend points to intervention within the quarter.', action: 'Add to next planned shutdown scope.' },
  { id: 'A5', level: 'Info', fid: 'STO', eq: 'T-103', time: '09:30', title: 'Tank T-103 inspection scheduled', detail: 'External inspection is booked.', action: 'Confirm permit and isolation plan.' },
  { id: 'A6', level: 'Info', fid: 'EXP', eq: 'P-402', time: '08:05', title: 'Tanker berthing window confirmed', detail: 'Loading slot agreed for the next cargo.', action: 'Verify tank nominations.' },
];
export const EVENTS = [
  ['28 Dec', 'Refinery FCC unit returned to full rate', 'REF'], ['26 Dec', 'Planned pigging run completed on segment 7', 'PIP'],
  ['23 Dec', 'Offshore export compressor trip, restarted', 'OFF'], ['19 Dec', 'Cargo of 620k bbl loaded', 'EXP'], ['14 Dec', 'Solar array phase 2 energised', 'FLD'],
].map(([date, title, fid]) => ({ date, title, fid }));

export const SHIPMENTS = [
  ['MT Aurora', 'Crude oil', 620, 'Rotterdam', 100, 'Loaded'], ['MT Halcyon', 'Diesel', 310, 'Genoa', 62, 'At sea'], ['MT Meridian', 'Jet fuel', 240, 'Singapore', 34, 'At sea'],
  ['LNG Sirocco', 'LNG', 410, 'Tokyo Bay', 81, 'At sea'], ['MT Caravel', 'Gasoline', 290, 'Lagos', 0, 'Loading'], ['MT Tamarind', 'Naphtha', 180, 'Mumbai', 0, 'Scheduled'],
].map(([vessel, cargo, kbbl, dest, progress, state]) => ({ vessel, cargo, kbbl, dest, progress, state }));

export const TANKS = [
  ['T-101', 'Crude', 750, 71], ['T-102', 'Crude', 750, 84], ['T-103', 'Crude', 600, 18], ['T-201', 'Gasoline', 320, 66],
  ['T-202', 'Diesel', 400, 92], ['T-203', 'Jet fuel', 260, 57], ['T-301', 'LPG', 120, 48], ['T-302', 'Naphtha', 180, 39],
].map(([id, product, cap, level]) => ({ id, product, cap, level }));

/* ---------- formatting ---------- */
export const nf = (v, d = 0) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
export const compact = (v) => {
  const a = Math.abs(v);
  return a >= 1e9 ? nf(v / 1e9, 2) + 'B' : a >= 1e6 ? nf(v / 1e6, 2) + 'M' : a >= 1e4 ? nf(v / 1e3, 1) + 'k' : nf(v, a < 10 ? 2 : a < 100 ? 1 : 0);
};
export const money = (v) => (v < 0 ? '-$' : '$') + compact(Math.abs(v));
