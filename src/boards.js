/* The four supplied dashboard pictures: clickable cards with their data and analysis.
   Values are the ones printed in each picture (simulated). Coordinates are pixels of the supplied picture;
   `off` rows were cropped from the top.
   card: { id, name, box, value, change, series: [end value, label], rows: [[label, value]], mix: [[label, number]], analysis: [..], go } */
import market from './assets/board-market.jpg';
import supply from './assets/board-supply.jpg';
import maint from './assets/board-maint.jpg';
import forecastPic from './assets/board-forecast.jpg';
import healthPic from './assets/board-health.jpg';

const c = (id, name, box, o) => ({ id, name, box, ...o });
const s = (end, change, unit) => ({ end, change, unit });

export const OVERVIEW_CARDS = [
  c('cap', 'Refinery capacity', [20, 112, 402, 215], { value: '98.7%', series: s(98.7, 0.5, '%'), rows: [['Change', '+0.5%'], ['Spare capacity', '1.3%']], analysis: ['The refinery is running close to its limit.', 'Little room is left for extra demand, so protect critical pumps such as P-201.'], go: 'production' }),
  c('out', 'Product output', [418, 112, 826, 215], { value: '245,600 bbl/d', series: s(245600, 2.1, 'bbl/d'), rows: [['Change', '+2.1%'], ['Per hour', '10,233 bbl']], analysis: ['Output is rising.', 'Check that storage and truck loading can take the extra volume.'], go: 'production' }),
  c('store', 'Storage level', [840, 112, 1256, 215], { value: '92.3%', series: s(92.3, 0.8, '%'), rows: [['Change', '+0.8%'], ['Free space', '7.7%']], analysis: ['Tanks are nearly full.', 'Schedule extra shipments before the level passes 95% to avoid overflow.'], go: 'supply' }),
  c('qual', 'Product quality', [1270, 112, 1655, 215], { value: '99.1%', series: s(99.1, 0.2, '%'), rows: [['Change', '+0.2%'], ['Off specification', '0.9%']], analysis: ['Quality is high and stable.'], go: 'production' }),
  c('ops', 'Operations status', [16, 236, 315, 456], { value: '4 running, 1 active', rows: [['Refinery units', 'Running'], ['FCC unit', 'Running'], ['DCU unit', 'Running'], ['Utilities', 'Running'], ['Loading bays', 'Active']], analysis: ['All listed units are up.', 'Watch equipment alerts, because a running unit can still have a failing pump.'], go: 'efficiency' }),
  c('trend', 'Production trend', [13, 476, 420, 688], { value: '245.6k bbl/d', series: s(245600, 2.1, 'bbl/d'), ranges: true, rows: [['Lowest point shown', 'about 100k'], ['Latest', '245.6k']], analysis: ['Production climbs through the day and peaks in the evening.'], go: 'production' }),
  c('dist', 'Product distribution', [1266, 545, 1655, 690], { value: '100%', mix: [['Gasoline', 35], ['Diesel', 32], ['Jet fuel', 20], ['Others', 13]], analysis: ['Gasoline and diesel make two thirds of the slate.', 'A change in road fuel demand has the largest effect on revenue.'], go: 'finance' }),
  c('energy', 'Energy efficiency', [20, 735, 188, 838], { value: '96.8%', series: s(96.8, 0.3, '%'), rows: [['Change', '+0.3%']], analysis: ['Efficiency is improving slowly.'], go: 'energy' }),
  c('co2', 'CO₂ emissions', [195, 735, 365, 838], { value: '524 t/day', series: s(524, -1.2, 't/d'), rows: [['Change', '−1.2%'], ['Per year', '191,260 t']], analysis: ['Emissions are falling, which is the right direction.', 'Flare and furnace tuning are the usual next steps.'], go: 'sustainability' }),
  c('cost', 'Operating cost', [372, 735, 546, 838], { value: '$1.24M/h', series: s(1.24, 0.6, '$M/h'), rows: [['Change', '+0.6%'], ['Per day', '$29.8M']], analysis: ['Cost is rising slightly.', 'Compare energy and logistics spending to find the source.'], go: 'fin-costs' }),
  c('tanks', 'Storage tanks', [562, 700, 935, 842], { value: '92.3%', series: s(92.3, 0.8, '%'), rows: [['Available capacity', '68.4M bbl']], analysis: ['Fill level is high.', 'Plan offtake to keep working space.'], go: 'supply' }),
  c('a1', 'Alert: tank T-103 level low', [955, 746, 1310, 775], { value: 'Critical, 12:41', rows: [['Asset', 'Tank T-103']], analysis: ['This line comes from your picture. It conflicts with the high storage level, so check that tank on its own.'], go: 'supply' }),
  c('a2', 'Alert: pump P-201 vibration high', [955, 776, 1310, 805], { value: 'Warning, 12:38', rows: [['Asset', 'Pump P-201']], analysis: ['Rising vibration often points to a bearing or alignment fault.', 'Switch to the standby pump and inspect.'], go: 'maintenance' }),
  c('a3', 'Scheduled maintenance', [955, 806, 1310, 835], { value: 'Info, 12:30', rows: [['Type', 'Planned work']], analysis: ['Confirm the permit and spare parts before the job starts.'], go: 'maintenance' }),
];

const price = (id, name, x1, x2, value, change, end, unit) => c(id, name, [x1, 24, x2, 148], { value, series: s(end, change, unit), ranges: true, rows: [['Change', `+${change}%`], ['Source', 'Your picture, not a live quote']], analysis: [`${name} is up ${change}% in this simulated view.`, 'Compare with the other fuels before changing the sales plan.'] });
const MARKET_CARDS = [
  price('brent', 'Brent crude', 24, 348, '78.54 $/bbl', 1.8, 78.54, '$/bbl'),
  price('wti', 'WTI crude', 366, 660, '75.21 $/bbl', 1.5, 75.21, '$/bbl'),
  price('gas', 'Natural gas', 676, 976, '3.12 $/MMBtu', 2.3, 3.12, '$/MMBtu'),
  price('rbob', 'RBOB gasoline', 994, 1308, '2.45 $/gal', 0.7, 2.45, '$/gal'),
  price('heat', 'Heating oil', 1326, 1648, '2.32 $/gal', 1.1, 2.32, '$/gal'),
  c('trends', 'Market trends', [18, 170, 628, 520], { value: 'Brent, WTI and gas', series: s(86.5, 18, '$/bbl'), ranges: true, rows: [['Brent spread over WTI', 'about 3 $/bbl']], analysis: ['All three lines climb through December.', 'The picture chart ends near 86 while the price card shows 78.54, so the two should be made to match.'] }),
  c('insights', 'Market insights', [1354, 175, 1652, 520], { value: '4 headlines', rows: [['2h ago', 'Oil prices climb on strong demand outlook'], ['3h ago', 'Gas markets tighten in Europe'], ['4h ago', 'OPEC+ maintains output policy'], ['5h ago', 'Refinery margins improve globally']], analysis: ['These are sample headlines from your picture, not a news feed.', 'All four point to firm prices.'] }),
  c('prices', 'Commodity prices', [18, 540, 554, 738], { value: '4 commodities', rows: [['Brent', '78.54 (+1.8%)'], ['WTI', '75.21 (+1.5%)'], ['Gas', '3.12 (+2.3%)'], ['Gold', '2,654 (+0.4%)']], analysis: ['Gas is moving fastest, gold slowest.'] }),
  c('sd', 'Supply and demand', [568, 545, 978, 744], { value: '68% global demand', mix: [['Demand mb/d', 102.4], ['Supply mb/d', 101.8]], rows: [['Demand', '102.4 mb/d (+1.2%)'], ['Supply', '101.8 mb/d (+0.9%)'], ['Gap', '0.6 mb/d short']], analysis: ['Demand is above supply and growing faster, which supports prices.'] }),
  c('fore', 'Market forecast', [993, 545, 1362, 744], { value: '+3.5%', mix: [['2026', 100], ['2027', 103.5], ['2028', 107.1], ['2029', 110.9], ['2030', 114.8]], mixUnit: 'index', analysis: ['Growth of about 3.5% a year adds up to about 15% by 2030.', 'A forecast is an estimate, not a promise.'] }),
  c('ind', 'Key indicators', [1376, 545, 1652, 744], { value: '3 indicators', rows: [['Oil inventory', '+0.8%'], ['Gas storage', '+1.1%'], ['Rig count', '+0.6%']], analysis: ['Rising inventory can soften prices, even while demand is firm.'] }),
];

const kpi4 = (id, name, x1, x2, value, change, end, unit, note, go) => c(id, name, [x1, 12, x2, 117], { value, series: s(end, change, unit), ranges: true, rows: [['Change', `${change > 0 ? '+' : ''}${change}%`]], analysis: [note], go });
const SUPPLY_CARDS = [
  kpi4('crude', 'Crude transported', 16, 400, '1.24M bbl', 3.2, 1240000, 'bbl', 'Volume is up. Pipelines carry most of it, so pipeline uptime matters most.'),
  kpi4('deliv', 'Products delivered', 420, 826, '892K bbl', 2.1, 892000, 'bbl', 'Deliveries grow more slowly than crude moved, so stock is building.'),
  kpi4('inv', 'Total inventory', 845, 1250, '4.8M bbl', 1.7, 4800000, 'bbl', 'Inventory covers a little over five days of deliveries.'),
  kpi4('exp', 'Export volume', 1270, 1655, '720K bbl', 2.9, 720000, 'bbl', 'Exports are rising. Confirm berth slots.'),
  c('flow', 'Supply chain flow', [15, 140, 290, 550], { value: '5 stages', mix: [['Production', 98], ['Storage', 95], ['Transport', 97], ['Refining', 96], ['Distribution', 94]], mixUnit: '%', analysis: ['Distribution at 94% is the weakest stage, so start improvement there.', 'Multiplied together the five stages give about 81% end to end.'] }),
  c('modes', 'Transportation modes', [1335, 143, 1655, 375], { value: '1.24M bbl', mix: [['Pipeline', 58], ['Truck', 32], ['Ship', 10]], mixUnit: '%', analysis: ['Pipeline carries 58%. A leak there has the largest effect.', 'Trucks at 32% are the flexible backup.'] }),
  c('perf', 'Delivery performance', [1335, 387, 1655, 558], { value: '96.5%', series: s(96.5, 1.2, '%'), ranges: true, rows: [['Versus last month', '+1.2%']], analysis: ['Performance improved. About 3.5% of deliveries still miss target.'] }),
  c('metrics', 'Supply chain metrics', [15, 563, 548, 730], { value: '2.8 days', rows: [['Average delivery time', '2.8 days (−4.1%)'], ['On-time delivery', '95.7% (+0.8%)'], ['Logistics cost', '$12.4M (−2.3%)']], analysis: ['Faster and cheaper than before.', 'Keep watching truck delays, which appear in today\'s events.'] }),
  c('traffic', 'Network traffic', [560, 567, 1023, 732], { value: 'Pipeline, truck, ship', mix: [['Pipeline', 78], ['Truck', 68], ['Ship', 52]], mixUnit: 'units, Sunday', analysis: ['All modes build towards the weekend and peak on Saturday.'] }),
  c('events', 'Alerts and events', [1034, 567, 1332, 728], { value: '3 events', rows: [['14:32', 'Pipeline pressure low'], ['13:47', 'Truck delay, 1.5 h'], ['12:20', 'Terminal operations normal']], analysis: ['Check the pressure drop first: it can be a leak.', 'Then re-plan the delayed truck.'] }),
  ...[['field', 'Production fields', [388, 248, 512, 300], '98%'], ['tank', 'Storage terminals', [685, 232, 818, 282], '95%'], ['refin', 'Refineries', [1018, 226, 1108, 262], '96%'], ['term', 'Export terminal', [1200, 300, 1320, 353], '720K bbl'], ['net', 'Distribution network', [866, 440, 975, 494], '94%']].map(([id, name, box, value]) => c(id, name, box, { value, rows: [['Current figure', value]], analysis: [`${name} is one step in the chain from field to customer.`, 'Open the operations map to see each asset in it.'], go: 'opsmap' })),
];

const kpiM = (id, name, x1, x2, value, change, end, unit, note) => c(id, name, [x1, 29, x2, 136], { value, series: s(end, change, unit), ranges: true, rows: [['Change', `${change > 0 ? '+' : ''}${change}%`]], analysis: [note] });
const MAINT_CARDS = [
  kpiM('health', 'Maintenance health', 18, 368, '96.5%', 0.8, 96.5, '%', 'Health is good and improving.'),
  kpiM('mtbf', 'MTBF (mean time between failures)', 386, 694, '4,850 hrs', 6.1, 4850, 'h', 'Failures are further apart, about one every 202 days per asset.'),
  kpiM('mttr', 'MTTR (mean time to repair)', 710, 1013, '2.1 hrs', -4.5, 2.1, 'h', 'Repairs are getting faster.'),
  kpiM('avail', 'Availability', 1029, 1336, '98.1%', 0.3, 98.1, '%', 'Availability is high.'),
  kpiM('over', 'Overdue work orders', 1352, 1655, '12', -25, 12, 'orders', 'Overdue work fell by a quarter. Clear the rest, critical assets first.'),
  c('sched', 'Maintenance schedule', [18, 158, 414, 560], { value: '3 jobs', rows: [['Today', 'Compressor C-101 preventive maintenance, on track'], ['Tomorrow', 'Pump P-203 inspection, on track'], ['Dec 28', 'Turbine T-101 service, upcoming']], analysis: ['Dec 28 has passed in this dashboard\'s date, so confirm whether the turbine service was done.'] }),
  c('asset', 'Asset health', [1289, 157, 1655, 383], { value: '98.7% healthy', mix: [['Healthy', 58], ['Warning', 27], ['Critical', 15]], mixUnit: '%', analysis: ['The picture shows 98.7% healthy in the centre but 58% in the legend. Please correct one of them.'] }),
  c('pred', 'Predictive insights', [1289, 397, 1655, 560], { value: 'Failure risk 2.3% (low)', series: s(2.3, 40, '%'), rows: [['Model', 'Simulated']], analysis: ['Risk is low but the trend line is rising, so keep watching it.'], go: 'predictive' }),
  c('prog', 'Maintenance progress', [17, 572, 482, 762], { value: '92%', mix: [['Planned', 85], ['In progress', 7], ['Completed', 92]], mixUnit: '%', analysis: ['Most work is complete.', 'The three figures do not add up to 100%, so they measure different things.'] }),
  c('equip', 'Equipment maintenance', [503, 572, 1029, 762], { value: 'Preventive and corrective', mix: [['Jan', 26], ['Feb', 18], ['Mar', 15], ['Apr', 28], ['May', 27], ['Jun', 29]], mixUnit: 'preventive jobs', analysis: ['Corrective work grows towards June. More preventive work would reduce it.'] }),
  c('red', 'Redundancy and continuity', [1047, 572, 1655, 762], { value: 'Operational', rows: [['Redundant pump', 'Ready'], ['Standby generator', 'Ready'], ['Alternate pipeline', 'Ready']], analysis: ['All three backups are marked ready. Test them on a schedule.'] }),
  ...[['unit', 'Main unit', [746, 458, 897, 517], 'Running'], ['back', 'Backup unit', [1078, 203, 1228, 278], 'Ready 100%'], ['eqh', 'Equipment healthy', [520, 165, 677, 240], '98.7%']].map(([id, name, box, value]) => c(id, name, box, { value, rows: [['Status', value]], analysis: [`${name}: ${value}.`], go: 'assets' })),
];

const eqRow = (id, name, box, health, risk, when, action) => c(id, name, box, { value: `${health} health`, series: s(parseFloat(health), -2, '%'), ranges: true, rows: [['Health', health], ['Risk', risk], ['Time window', when], ['Recommended action', action]], analysis: [`${name}: ${risk} risk.`, `${action}.`], go: 'maintenance' });
const FORECAST_CARDS = [
  eqRow('fc101', 'Compressor C-101', [28, 66, 405, 132], '98%', 'Low (24%)', 'in 10 days', 'Monitor the trend'),
  eqRow('fp203', 'Pump P-203', [28, 137, 405, 200], '85%', 'Medium (52%)', 'in 5 days', 'Inspect the bearing'),
  eqRow('ft101', 'Turbine T-101', [28, 204, 405, 266], '72%', 'High (78%)', 'in 2 days', 'Check vibration'),
  eqRow('fhx', 'Heat exchanger HX-01', [28, 270, 405, 332], '91%', 'Low', 'no date', 'Keep the normal schedule'),
  c('ai', 'AI predictive model', [533, 5, 818, 118], { value: 'Analyzing (simulated)', rows: [['Model', 'Illustration only, no trained model is connected']], analysis: ['A real model would need sensor history and failure records from the plant.'] }),
  c('risks', 'Risk alerts', [1253, 4, 1657, 385], { value: '3 alerts', rows: [['Turbine T-101', 'High, 78%, in 2 days'], ['Pump P-203', 'Medium, 52%, in 5 days'], ['Compressor C-101', 'Low, 24%, in 10 days']], analysis: ['Work on T-101 first.', 'It has the highest risk and the least time.'] }),
  c('fail', 'Equipment failure forecast', [14, 398, 542, 604], { value: 'Risk 78%', series: s(78, 180, '% risk'), ranges: true, rows: [['Actual', 'Dec 22 to 24'], ['Predicted', 'Dec 24 to 26']], analysis: ['Risk rises steadily, which suggests wear rather than a sudden fault.'], go: 'maintenance' }),
  c('anom', 'Anomaly detection', [555, 398, 1034, 604], { value: 'Anomaly near 19:00', series: s(58, 4, 'signal'), ranges: true, rows: [['Anomaly', 'One spike, around 19:00']], analysis: ['One spike can be noise. Act if it repeats or if the baseline shifts.'] }),
  c('tips', 'Predictive insights', [1047, 400, 1657, 604], { value: '95.4% system reliability', rows: [['T-101', 'Schedule maintenance'], ['P-203', 'Optimize load'], ['C-101', 'Increase monitoring']], analysis: ['These three actions cover all open risks.'], go: 'maintenance' }),
];
const hk = (id, name, x1, x2, value, change, end, unit, note) => c(id, name, [x1, 27, x2, 135], { value, series: s(end, change, unit), ranges: true, rows: [['Change', `${change > 0 ? '+' : ''}${change}%`]], analysis: [note] });
const unit = (id, name, box, value) => c(id, name, box, { value, series: s(parseFloat(value), 0.5, '%'), ranges: true, rows: [['Health', value]], analysis: [parseFloat(value) < 90 ? 'Lowest of the four areas. Plan an inspection.' : 'Healthy in this simulation.'], go: 'assets' });
const HEALTH_CARDS = [
  hk('acc', 'Prediction accuracy', 20, 359, '96.8%', 1.2, 96.8, '%', 'Accuracy shown in your picture. No trained model is connected.'),
  hk('warn', 'Early warnings', 376, 684, '14', -22.2, 14, 'warnings', 'Fewer warnings than before.'),
  hk('rul', 'RUL (remaining useful life)', 700, 988, '3.2 yrs', 0.4, 3.2, 'years', 'Average time left before replacement.'),
  hk('down', 'Downtime forecast', 1005, 1330, '8.5 hrs', -37.5, 8.5, 'h', 'Planned downtime is much lower.'),
  hk('save', 'Potential savings', 1348, 1655, '$420K', 18.7, 420, '$K', 'Savings from fixing faults before they stop production.'),
  unit('ucomp', 'Compressor', [208, 208, 425, 305], '98%'), unit('uref', 'Refinery unit', [662, 160, 868, 255], '94%'), unit('utank', 'Storage tanks', [975, 215, 1185, 303], '92%'), unit('upump', 'Pump station', [66, 362, 296, 455], '85%'),
  c('eqd', 'Equipment details: compressor C-101', [1313, 155, 1655, 562], { value: 'Healthy, 98%', series: s(98, 3, '%'), ranges: true, rows: [['Health index', '98%'], ['RUL', '3.2 years'], ['Next maintenance', '120 hours']], analysis: ['Healthy now. Keep the maintenance in 120 hours.'], go: 'maintenance' }),
  c('rtrend', 'Failure risk trend', [14, 570, 540, 758], { value: '78%', series: s(78, 90, '% risk'), ranges: true, rows: [['Threshold', 'about 55%']], analysis: ['Risk is above the threshold, so act now.'] }),
  c('tips2', 'Predictive insights', [555, 570, 1168, 758], { value: '95.4% system reliability', rows: [['T-101', 'Schedule maintenance'], ['P-203', 'Optimize load'], ['Temperature', 'Monitor the increase']], analysis: ['Start with the turbine.'], go: 'maintenance' }),
  c('ev', 'Alerts and events', [1183, 575, 1657, 758], { value: '3 events', rows: [['2h ago', 'High risk: turbine T-101'], ['3h ago', 'Anomaly in pressure'], ['5h ago', 'Maintenance due: P-203']], analysis: ['Two of the three concern rotating equipment.'] }),
];

import { BOARDS2 } from './boards2.js';
import { BOARDS3 } from './boards3.js';

export const BOARDS = {
  ...BOARDS2,
  ...BOARDS3,
  forecast: { title: 'AI predictive forecast', src: forecastPic, size: [1672, 611], off: 0, cards: FORECAST_CARDS, flows: [['#B36BFF', 'M500,62 L540,62'], ['#B36BFF', 'M636,103 L730,103 L800,172'], ['#B36BFF', 'M622,120 L660,135 L720,135']], nodes: [[800, 172], [586, 62], [850, 491], [505, 481]] },
  health: { title: 'Predictive asset health', src: healthPic, size: [1672, 746], off: 22, cards: HEALTH_CARDS, flows: [['#20D68A', 'M320,290 L395,318'], ['#FFB25C', 'M20,470 C120,560 420,570 700,560 S1180,560 1290,520'], ['#35CFFF', 'M1028,310 L1028,385']], nodes: [[261, 268], [718, 215], [1026, 270], [126, 420]] },
  market: { title: 'Market intelligence board', src: market, size: [1672, 752], off: 0, cards: [...MARKET_CARDS, ...['1D', '1W', '1M', '3M', '1Y'].map((r, i) => ({ ...MARKET_CARDS[5], id: 'r' + r, name: `Market trends ${r}`, range: r, time: true, box: [[353, 186, 404, 216], [409, 186, 459, 216], [465, 186, 513, 216], [518, 186, 565, 216], [569, 186, 616, 216]][i] }))],
    flows: [['#FFB25C', 'M716,262 Q843,185 969,256'], ['#FFB25C', 'M969,256 Q1080,195 1188,273'], ['#FFB25C', 'M969,256 Q1030,222 1093,247'], ['#FFB25C', 'M716,262 Q790,245 848,298'], ['#35CFFF', 'M640,510 Q890,560 1150,500']], nodes: [[716, 262], [848, 298], [969, 256], [1093, 247], [1188, 273], [715, 505]] },
  supply: { title: 'Supply chain board', src: supply, size: [1672, 735], off: 0, cards: SUPPLY_CARDS, flows: [['#35CFFF', 'M487,210 C560,230 640,180 750,184 S870,200 895,195'], ['#35CFFF', 'M1070,180 C1100,160 1160,190 1210,184'], ['#FFB25C', 'M350,305 C430,330 520,350 560,385 S700,470 800,505 S960,540 1060,545'], ['#FFB25C', 'M470,305 C560,300 640,320 720,350 S800,385 850,390']] },
  maint: { title: 'Maintenance board', src: maint, size: [1672, 746], off: 22, cards: MAINT_CARDS, flows: [['#35CFFF', 'M520,455 L640,530 L800,545 L1100,500'], ['#35CFFF', 'M1125,465 L1285,440']] },
};
