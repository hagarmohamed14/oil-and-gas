/* SIMULATED operations model behind the interactive map. One set of numbers feeds assets, journey,
   truck planner, scenarios and money, so they agree with each other and with the dashboard. */
import { rows, MARKET, ALERTS } from './data.js';

export const L_PER_BBL = 158.987;
export const SM3_PER_MMSCF = 28317;
const last = (id) => rows(id)[rows(id).length - 1];
const px = (k) => MARKET[k][MARKET[k].length - 1].c;

export const CHAINS = {
  crude: {
    name: 'Crude oil', unit: 'bbl', color: '#FFB25C', price: px('brent'), source: last('ALL').oil, pipe: 0.88, days: 5, fill: 0.62, pipeRate: 1.1, truckRate: 6.5, opRate: 7.5,
    stages: [['Oil wells', 0], ['Separation', 0.012], ['Processing', 0.006], ['Storage', 0.001], ['Loading', 0.001], ['Transportation', 0.0015], ['Refinery / customer', 0]],
  },
  gas: {
    name: 'Natural gas', unit: 'MMSCF', color: '#8FE3FF', price: px('ng') * 1037, source: last('ALL').gas, pipe: 1, days: 0.6, fill: 0.7, pipeRate: 120, truckRate: 0, opRate: 260,
    stages: [['Gas wells', 0], ['Separation', 0.008], ['Processing', 0.045], ['Line pack storage', 0.001], ['Compression', 0.012], ['Pipeline transport', 0.003], ['Customer', 0]],
  },
  refined: {
    name: 'Refined products', unit: 'bbl', color: '#E3B5FF', price: ((px('rbob') + px('heat')) / 2) * 42, source: last('REF').thr, pipe: 0.7, days: 6, fill: 0.58, pipeRate: 1.4, truckRate: 7.8, opRate: 9,
    stages: [['Crude feed', 0], ['Distillation', 0.004], ['Conversion and treating', 0.055], ['Product storage', 0.001], ['Loading', 0.001], ['Transportation', 0.0015], ['Distributors', 0]],
  },
};

export const SCENARIOS = [
  ['none', 'Normal operation', 'No event. This is the baseline the others are compared with.'],
  ['shortage', 'Production shortage', 'Wells or feed supply less than planned (up to 40% less).'],
  ['leak', 'Pipeline leakage', 'Product is lost from the pipeline (up to 5% of pipeline volume).'],
  ['delay', 'Transportation delay', 'Part of each day\'s shipments arrives one day late (up to 30%).'],
  ['truck', 'Truck breakdown', 'Road capacity falls (up to 70% of trucks out).'],
  ['overflow', 'Tank overflow', 'Outbound offtake is blocked and tanks fill up (up to 80% blocked).'],
  ['demand', 'Demand increase', 'Customers ask for more (up to 30% more).'],
  ['equipment', 'Equipment failure', 'Processing capacity falls (up to 50% lower).'],
  ['loss', 'Product loss', 'Extra evaporation or contamination in storage (up to 3%).'],
];

export function simulate(key, scenario = 'none', severity = 0, days = 7) {
  const c = CHAINS[key], [l1, l2, l3, l4, l5] = c.stages.slice(1, 6).map((s) => s[1]);
  const s = severity / 100, on = (id) => (scenario === id ? s : 0);
  const baseDemand = c.source * (1 - l1) * (1 - l2) * (1 - l3) * 0.995;
  const capacity = c.source * c.days, opening = capacity * (scenario === 'overflow' ? 0.9 : c.fill);
  const t = { curtailed: 0, src: 0, sep: 0, proc: 0, stored: 0, shipped: 0, delivered: 0, demand: 0, commit: 0, short: 0, overflow: 0, leak: 0, pipeVol: 0, truckVol: 0, losses: [0, 0, 0, 0, 0, 0, 0] };
  const series = [];
  let inv = opening, late = 0;
  for (let d = 0; d < days; d++) {
    const src = c.source * (1 - 0.4 * on('shortage'));
    const sep = src * (1 - l1);
    const procIn = Math.min(sep, c.source * 1.08 * (1 - 0.5 * on('equipment')));
    const proc = procIn * (1 - l2);
    t.curtailed += sep - procIn;
    const storeLoss = proc * (l3 + 0.03 * on('loss'));
    const avail = inv + proc - storeLoss;
    const demand = baseDemand * (1 + 0.3 * on('demand'));
    const pipe = Math.min(demand * c.pipe, baseDemand * c.pipe * 1.1);
    const road = Math.min(demand * (1 - c.pipe), baseDemand * (1 - c.pipe) * 1.1 * (1 - 0.7 * on('truck')));
    const ship = Math.min(avail, (pipe + road) * (1 - 0.8 * on('overflow')));
    inv = avail - ship;
    const over = Math.max(0, inv - capacity);
    inv -= over;
    const share = pipe + road ? pipe / (pipe + road) : 0;
    const leak = ship * share * 0.05 * on('leak');
    const transitLoss = ship * (l4 + l5) + leak;
    const held = (ship - transitLoss) * 0.3 * on('delay');
    const delivered = ship - transitLoss - held + late;
    late = held;
    const commit = demand * (1 - l4 - l5);
    const short = Math.max(0, commit - delivered);
    t.src += src; t.sep += sep; t.proc += proc; t.stored += proc - storeLoss; t.shipped += ship; t.delivered += delivered; t.demand += demand; t.commit += commit; t.short += short; t.overflow += over; t.leak += leak;
    t.pipeVol += ship * share; t.truckVol += ship * (1 - share);
    [0, src - sep, procIn - proc, storeLoss + over, ship * l4, ship * l5 + leak, 0].forEach((v, i) => { t.losses[i] += v; });
    series.push({ day: d + 1, inventory: inv, delivered, demand: commit, short });
  }
  const lossTotal = t.losses.reduce((a, b) => a + b, 0);
  const revenue = t.delivered * c.price;
  const transport = t.pipeVol * c.pipeRate + t.truckVol * c.truckRate;
  const operating = t.src * c.opRate;
  const repair = 250000 * on('leak') + 420000 * on('equipment') + (c.pipe < 1 ? 60000 * on('truck') : 0) + 90000 * on('overflow');
  const penalty = t.short * c.price * 0.08;
  return { ...t, c, capacity, opening, closing: inv, inTransit: late, lossTotal, revenue, transport, operating, repair, penalty, efficiency: t.commit ? Math.min(100, (t.delivered / t.commit) * 100) : 0, series, days };
}

export function impact(key, scenario, severity, days) {
  const base = simulate(key, 'none', 0, days), now = simulate(key, scenario, severity, days);
  const revenueImpact = now.revenue - base.revenue;
  const lossValue = (now.lossTotal - base.lossTotal) * now.c.price;
  const extraCost = now.repair + (now.transport - base.transport) + (now.operating - base.operating);
  const penalties = now.penalty - base.penalty;
  const financialLoss = Math.max(0, -revenueImpact, lossValue) + Math.max(0, penalties) + Math.max(0, extraCost);
  return { base, now, revenueImpact, lossValue, extraCost, penalties, financialLoss };
}

/* ---------- truck planning ---------- */
export const ROUTES = [
  { id: 'R1', from: 'Storage terminals', to: 'Delta customer depot', km: 640 },
  { id: 'R2', from: 'Refineries', to: 'Cairo distribution centre', km: 135 },
  { id: 'R3', from: 'Western Desert fields', to: 'Storage terminals', km: 520 },
  { id: 'R4', from: 'Refineries', to: 'Export terminal', km: 310 },
];
export function planTrucks({ need, size, trucks, km, hours }) {
  const speed = 55, loading = 1.5, costKm = 1.15, handling = 45, driver = 12;
  const oneWay = km / speed, cycle = 2 * oneWay + loading;
  const trips = Math.ceil(need / size);
  const tripsPerTruck = Math.max(0, Math.floor((hours - loading - oneWay) / cycle) + 1) * (hours >= loading + oneWay ? 1 : 0);
  const made = Math.min(trips, trucks * tripsPerTruck);
  const delivered = Math.min(need, made * size);
  const rounds = trucks ? Math.ceil(made / trucks) : 0;
  const time = rounds ? (rounds - 1) * cycle + loading + oneWay : 0;
  const cost = made * (2 * km * costKm + handling + cycle * driver);
  const required = tripsPerTruck ? Math.ceil(trips / tripsPerTruck) : null;
  return { trips, required, onePerTruck: trips, tripsPerTruck, made, capacity: trucks * size, delivered, remaining: need - delivered, cost, time, cycle, perShipment: made ? cost / made : 0, perLiter: delivered ? cost / delivered : 0 };
}

/* ---------- map assets (picture pixels of map.jpg) ---------- */
export const PIPES = [
  { id: 'PL-01', name: 'Western Desert crude line', product: 'Oil', d: 'M170,255 L232,281 L368,310 L385,325 L480,412 L560,425 L600,480 L605,520 L688,655 L740,668', fid: 'FLD', km: 520 },
  { id: 'PL-02', name: 'Delta crude line', product: 'Oil', d: 'M213,188 L345,200 L478,190 L580,196', fid: 'FLD', km: 410 },
  { id: 'PL-03', name: 'Delta to desert tie-line', product: 'Oil', d: 'M580,232 L478,262 L410,290 L372,312', fid: 'PIP', km: 190 },
  { id: 'PL-04', name: 'Offshore subsea gas line', product: 'Gas', d: 'M415,97 C470,120 530,80 590,85 S660,105 685,120 L780,102', fid: 'OFF', km: 96 },
  { id: 'PL-05', name: 'Delta gas trunk line', product: 'Gas', d: 'M685,120 L680,225 L742,243 L815,230 L815,182', fid: 'PIP', km: 210 },
  { id: 'PL-06', name: 'Sinai gas line', product: 'Gas', d: 'M815,230 L925,260 L985,275 L1033,268', fid: 'GAS', km: 175 },
  { id: 'PL-07', name: 'Gulf of Suez gas line', product: 'Gas', d: 'M985,275 L962,362 L920,438 L940,470 L1000,495 L1100,517', fid: 'PIP', km: 260 },
  { id: 'PL-08', name: 'Refinery product line north', product: 'Refined', d: 'M742,250 L740,285 L722,305', fid: 'REF', km: 70 },
  { id: 'PL-09', name: 'Refinery product line west', product: 'Refined', d: 'M610,385 L562,428 L560,470', fid: 'REF', km: 85 },
  { id: 'PL-10', name: 'Refinery to petrochemicals', product: 'Refined', d: 'M745,383 L770,395 L770,455 L880,475 L915,440', fid: 'PET', km: 140 },
  { id: 'PL-11', name: 'Export product line', product: 'Refined', d: 'M880,475 L882,575 L985,597', fid: 'EXP', km: 165 },
  { id: 'PL-12', name: 'Terminal supply line', product: 'Refined', d: 'M998,632 L930,645 L850,690 L808,692', fid: 'STO', km: 120 },
];
export const ROADS = [
  { id: 'RD-01', name: 'Desert to storage road route', d: PIPES[0].d, km: 520 },
  { id: 'RD-02', name: 'Refinery to Delta road route', d: 'M660,350 L610,385 L562,428 L480,412 L385,325 L368,310', km: 240 },
];
export const SEA = [
  { id: 'SR-01', name: 'Mediterranean sea route', d: 'M415,97 Q520,110 560,90 Q620,70 685,120 L790,100', km: 180 },
  { id: 'SR-02', name: 'Red Sea export route', d: 'M1100,517 Q1150,560 1228,622 Q1235,680 1185,700 Q1195,725 1215,750', km: 320 },
];

const share = (v, f) => v * f;
export function buildAssets() {
  const off = last('OFF'), fld = last('FLD'), gas = last('GAS'), ref = last('REF'), pet = last('PET');
  const crude = simulate('crude', 'none', 0, 1), prod = simulate('refined', 'none', 0, 1), g = simulate('gas', 'none', 0, 1);
  const hist = (fid, key, f = 1) => rows(fid).slice(-30).map((r) => Math.round(r[key] * f));
  const alertsFor = (fid) => ALERTS.filter((a) => a.fid === fid && a.level !== 'Info');
  const make = (a) => {
    const alerts = a.alerts ?? (a.main ? alertsFor(a.fid) : []);
    const status = a.status || (alerts.some((x) => x.level === 'Critical') ? 'Critical' : alerts.length ? 'Warning' : 'Running');
    return { method: 'Pipeline', ...a, alerts, status };
  };
  const list = [];
  const add = (id, name, type, product, fid, x, y, location, o) => list.push(make({ id, name, type, product, fid, x, y, location, ...o }));
  [['W-01', 150, 215, 0.3], ['W-02', 215, 170, 0.27], ['W-03', 140, 305, 0.23], ['W-04', 175, 355, 0.2]].forEach(([id, x, y, f], i) =>
    add(id, `Western Desert well group ${i + 1}`, 'Well', 'Oil', 'FLD', x, y, 'Western Desert', { capacity: share(118000, f) * 1.08, actual: share(fld.oil, f), unit: 'bbl/d', temp: 68 + i * 3, pressure: 118 - i * 7, history: hist('FLD', 'oil', f), inventory: null }));
  add('OFF-01', 'Alpha offshore platform', 'Offshore facility', 'Oil', 'OFF', 380, 70, 'Mediterranean Sea', { main: 1, capacity: 92000 * 1.08, actual: off.oil, unit: 'bbl/d', gas: off.gas, temp: 62, pressure: 95, history: hist('OFF', 'oil'), inventory: null });
  add('ON-01', 'Western Desert central facility', 'Onshore facility', 'Oil', 'FLD', 265, 240, 'Western Desert', { main: 1, capacity: 118000 * 1.08, actual: fld.oil, unit: 'bbl/d', gas: fld.gas, temp: 55, pressure: 42, history: hist('FLD', 'oil'), inventory: null });
  add('ON-02', 'Delta producing area', 'Onshore facility', 'Gas', 'FLD', 637, 196, 'Nile Delta', { capacity: 160, actual: fld.gas, unit: 'MMSCFD', temp: 44, pressure: 70, history: hist('FLD', 'gas'), inventory: null });
  add('GP-01', 'Sinai gas field station', 'Processing plant', 'Gas', 'GAS', 925, 232, 'Sinai', { capacity: 280, actual: gas.gas * 0.3, unit: 'MMSCFD', temp: 38, pressure: 76, history: hist('GAS', 'gas', 0.3), inventory: null });
  add('GP-02', 'Gas processing plant', 'Processing plant', 'Gas', 'GAS', 985, 425, 'Gulf of Suez', { main: 1, capacity: 560, actual: gas.gas * 0.7, unit: 'MMSCFD', temp: 36, pressure: 68, history: hist('GAS', 'gas', 0.7), inventory: null });
  add('REF-01', 'Coastal refinery', 'Refinery', 'Refined', 'REF', 668, 345, 'Central corridor', { main: 1, capacity: 180000, actual: ref.thr, unit: 'bbl/d', temp: 365, pressure: 12, history: hist('REF', 'thr'), inventory: prod.opening * 0.3 });
  add('PET-01', 'Petrochemical plant', 'Petrochemical plant', 'Refined', 'PET', 795, 520, 'Central corridor', { main: 1, capacity: 5800, actual: pet.thr, unit: 't/d', temp: 820, pressure: 3, history: hist('PET', 'thr'), inventory: null });
  [['TK-101', 672, 728, 0.4, 'Oil'], ['TK-102', 730, 750, 0.35, 'Oil'], ['TK-103', 738, 700, 0.25, 'Oil']].forEach(([id, x, y, f, p], i) =>
    add(id, `Storage tank ${id}`, 'Storage tank', p, 'STO', x, y, 'Southern storage terminal', { capacity: crude.capacity * f, actual: crude.stored * f, unit: 'bbl/d', inventory: crude.opening * f, temp: 31 + i, pressure: 1.1, history: hist('ALL', 'oil', f), alerts: i === 2 ? alertsFor('STO') : [], method: 'Pipeline' }));
  add('TK-201', 'Refined product tank farm', 'Storage tank', 'Refined', 'STO', 1040, 615, 'Export terminal', { capacity: prod.capacity, actual: prod.stored, unit: 'bbl/d', inventory: prod.opening, temp: 29, pressure: 1.1, history: hist('REF', 'thr', 0.94) });
  [['PS-01', 368, 310, 'PL-01', 'Oil'], ['PS-02', 480, 412, 'PL-01', 'Oil'], ['PS-03', 745, 243, 'PL-05', 'Gas'], ['PS-04', 880, 475, 'PL-10', 'Refined']].forEach(([id, x, y, line, p], i) => {
    const flow = p === 'Oil' ? fld.oil * 0.88 : p === 'Gas' ? g.shipped * 0.55 : prod.shipped * 0.3;
    add(id, `Pumping station ${id}`, 'Pumping station', p, 'PIP', x, y, `On line ${line}`, { capacity: flow * 1.2, actual: flow, unit: p === 'Gas' ? 'MMSCFD' : 'bbl/d', temp: 42 + i * 2, pressure: 58 - i * 4, history: hist('ALL', p === 'Gas' ? 'gas' : p === 'Oil' ? 'oil' : 'thr', p === 'Oil' ? 0.49 : 0.3), inventory: null });
  });
  add('LS-01', 'Truck loading station', 'Loading station', 'Refined', 'STO', 660, 692, 'Southern storage terminal', { capacity: prod.truckVol * 1.25, actual: prod.truckVol, unit: 'bbl/d', temp: 30, pressure: 4, history: hist('REF', 'thr', 0.28), inventory: null, method: 'Truck' });
  add('DC-01', 'Distribution centre', 'Distribution facility', 'Refined', 'REF', 540, 440, 'Central corridor', { capacity: prod.delivered * 0.4, actual: prod.delivered * 0.3, unit: 'bbl/d', temp: 30, pressure: 3, history: hist('REF', 'thr', 0.28), inventory: prod.opening * 0.08, method: 'Truck' });
  add('EXP-01', 'Marine export terminal', 'Export terminal', 'Oil', 'EXP', 1035, 575, 'Red Sea coast', { main: 1, capacity: crude.shipped * 0.6, actual: crude.shipped * 0.42, unit: 'bbl/d', temp: 33, pressure: 7, history: hist('ALL', 'oil', 0.4), inventory: crude.opening * 0.12, method: 'Ship' });

  PIPES.forEach((p, i) => {
    const flow = p.product === 'Oil' ? [fld.oil * 0.62, fld.oil * 0.38, fld.oil * 0.15][i] : p.product === 'Gas' ? [off.gas, g.shipped * 0.55, gas.gas * 0.3, gas.gas * 0.6][i - 3] : prod.shipped * [0.18, 0.14, 0.2, 0.22, 0.12][i - 7];
    add(p.id, p.name, 'Pipeline', p.product, p.fid, null, null, `${p.km} km`, { capacity: flow * 1.18, actual: flow, unit: p.product === 'Gas' ? 'MMSCFD' : 'bbl/d', temp: 34 + (i % 5) * 3, pressure: 62 - (i % 4) * 5, history: hist('ALL', p.product === 'Gas' ? 'gas' : p.product === 'Oil' ? 'oil' : 'thr', flow / (p.product === 'Gas' ? last('ALL').gas : p.product === 'Oil' ? last('ALL').oil : last('ALL').thr)), inventory: null, alerts: p.id === 'PL-07' ? alertsFor('PIP') : [] });
  });

  const DRIVERS = ['A. Hassan (sample)', 'M. Adel (sample)', 'K. Samir (sample)', 'Y. Nabil (sample)', 'O. Farid (sample)'];
  [['TRK-101', 'Gasoline', 30000, 28500, 0, 'RD-01', 'En route'], ['TRK-102', 'Diesel', 30000, 30000, 4, 'RD-01', 'En route'], ['TRK-103', 'Jet fuel', 20000, 20000, 8, 'RD-01', 'Delayed'], ['TRK-104', 'Diesel', 40000, 36000, 2, 'RD-02', 'En route'], ['TRK-105', 'Gasoline', 20000, 19000, 7, 'RD-02', 'Loading']].forEach(([id, cargo, cap, loaded, begin, rid, state], i) => {
    const road = ROADS.find((r) => r.id === rid), plan = planTrucks({ need: loaded, size: cap, trucks: 1, km: road.km, hours: 48 });
    add(id, `Tanker truck ${id}`, 'Tanker truck', 'Refined', 'STO', null, null, road.name, { truck: true, road: rid, begin, cargo, cap, loaded, driver: DRIVERS[i], origin: rid === 'RD-01' ? 'Storage terminals' : 'Refineries', destination: rid === 'RD-01' ? 'Western Desert depot' : 'Delta customer depot', km: road.km, eta: state === 'Loading' ? road.km / 55 + 1.5 : (road.km / 55) * (1 - (begin % 9) / 10) + (state === 'Delayed' ? 2 : 0), cost: plan.cost, state, status: state === 'Delayed' ? 'Warning' : state === 'Loading' ? 'Standby' : 'Running', method: 'Truck', capacity: cap, actual: loaded, unit: 'L', temp: 27 + i, pressure: 1.0, history: null, inventory: loaded, alerts: state === 'Delayed' ? [{ level: 'Warning', title: 'Running about 2 hours late' }] : [] });
  });
  [['SHP-01', 'Product tanker, Mediterranean', 'SR-01', 0, 'Refined', 320000], ['SHP-02', 'Crude tanker, Red Sea', 'SR-02', 3, 'Oil', 600000]].forEach(([id, name, rid, begin, product, cap]) => {
    const r = SEA.find((x) => x.id === rid);
    add(id, name, 'Ship', product, 'EXP', null, null, r.name, { ship: true, road: rid, begin, capacity: cap, actual: cap * 0.92, unit: 'bbl', inventory: cap * 0.92, km: r.km, eta: r.km / 24, temp: 28, pressure: 1.0, history: null, method: 'Ship', destination: 'Export customer', origin: 'Export terminal' });
  });
  [...ROADS, ...SEA].forEach((r) => add(r.id, r.name, 'Route', 'Refined', 'STO', null, null, `${r.km} km`, { capacity: null, actual: null, unit: '', temp: null, pressure: null, history: null, inventory: null, km: r.km, method: r.id.startsWith('SR') ? 'Ship' : 'Truck' }));
  return list;
}
