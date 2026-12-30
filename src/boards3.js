/* Finance, HSE, sustainability and operational performance pictures. Values are the ones printed in each picture (simulated). */
import fin from './assets/board-fin.jpg';
import hse from './assets/board-hse.jpg';
import sus from './assets/board-sus.jpg';
import perf from './assets/board-perf.jpg';
import rel from './assets/board-rel.jpg';
import env from './assets/board-env.jpg';

const c = (id, name, box, value, o = {}) => ({ id, name, box, value, analysis: [], ...o });
const s = (end, change, unit) => ({ end, change, unit });

const FIN = [
  c('f-rev', 'Total revenue', [16, 24, 356, 135], '$125.8M', { series: s(125.8, 6.2, '$M'), analysis: ['Revenue is growing.'] }),
  c('f-exp', 'Total expenses', [373, 24, 685, 135], '$87.3M', { series: s(87.3, -3.1, '$M'), analysis: ['Expenses are falling while revenue rises.'] }),
  c('f-net', 'Net profit', [701, 24, 1000, 135], '$38.5M', { series: s(38.5, 12.7, '$M'), analysis: ['Profit grows faster than revenue because costs fell.'] }),
  c('f-mar', 'Profit margin', [1016, 24, 1328, 135], '30.6%', { series: s(30.6, 1.5, '%'), rows: [['Net profit ÷ revenue', '38.5 ÷ 125.8']], analysis: ['About 31 cents of each dollar is profit.'] }),
  c('f-roi', 'Return on investment', [1343, 24, 1655, 135], '18.9%', { series: s(18.9, 2.1, '%'), analysis: ['Return is improving.'] }),
  c('f-mix', 'Revenue breakdown', [16, 156, 411, 504], '$125.8M', { mix: [['Petrochemicals', 42.5], ['Fuels', 34.7], ['Lubricants', 12.3], ['Others', 10.5]], mixUnit: '%', analysis: ['Petrochemicals are the largest earner.'], go: 'fin-revenue' }),
  c('f-perf', 'Financial performance', [1199, 156, 1655, 510], '$125.8M revenue', { series: s(125.8, 45, '$M'), rows: [['Profit', '$38.5M']], analysis: ['Revenue climbs each month. Profit has been flat since March.'] }),
  c('f-cost', 'Cost analysis', [16, 526, 468, 752], '$87.3M', { mix: [['Raw materials', 40.7], ['Energy', 28.1], ['Maintenance', 15.4], ['Others', 15.8]], mixUnit: '%', analysis: ['Raw materials and energy are about 69% of cost.'], go: 'fin-costs' }),
  c('f-cash', 'Cash flow', [485, 532, 930, 754], '$62.4M', { series: s(62.4, 34, '$M'), analysis: ['Cash flow rises month by month.'] }),
  c('f-key', 'Key insights', [946, 532, 1296, 752], '3 insights', { rows: [['Profit', '+12.7%'], ['Operating costs', '−3.1%'], ['Revenue', '+6.2%']], analysis: ['Keep cost control while revenue grows.'] }),
  c('f-health', 'Financial health', [1312, 532, 1655, 752], '94.6%, healthy', { rows: [['Liquidity', 'Strong'], ['Solvency', 'Strong'], ['Stability', 'Excellent']], analysis: ['No weak area is shown.'] }),
];

const HSE = [
  c('h-trir', 'Total recordable incident rate', [16, 14, 353, 122], 'TRIR 0.72', { series: s(0.72, -14.3, 'TRIR'), analysis: ['Lower is better, and the rate is falling.'] }),
  c('h-lti', 'Lost time injury frequency rate', [373, 14, 673, 122], 'LTIFR 0.18', { series: s(0.18, -10, 'LTIFR'), analysis: ['Fewer injuries are causing lost time.'] }),
  c('h-comp', 'Safety compliance', [693, 14, 994, 122], '99.2%', { series: s(99.2, 0.2, '%'), analysis: ['Close the last 0.8% with field checks.'] }),
  c('h-inc', 'Incidents', [1013, 14, 1318, 122], '2', { rows: [['Change', '−50%']], analysis: ['Review both incidents and share the lessons.'] }),
  c('h-env', 'Environmental impact', [1338, 14, 1655, 122], '−12.5%', { rows: [['Change', '−2.1%']], analysis: ['Impact is going down.'], go: 'sustainability' }),
  c('h-trend', 'Safety performance trend', [16, 142, 427, 513], 'TRIR 0.72, LTIFR 0.18', { series: s(0.72, -48, 'TRIR'), analysis: ['Both lines fall every month.'] }),
  c('h-first', 'Safety first', [955, 160, 1170, 390], 'Every person home safe', { analysis: ['Stop any job that is not safe. Anyone can stop it.'] }),
  c('h-ppe', 'PPE compliance', [1253, 142, 1657, 363], '98.5%', { series: s(98.5, 0.4, '%'), rows: [['Helmet', 'Checked'], ['Vest', 'Checked'], ['Gloves', 'Checked'], ['Goggles', 'Checked'], ['Safety shoes', 'Checked']], analysis: ['1.5% of checks still miss an item.'] }),
  c('h-risk', 'Risk map', [1253, 373, 1657, 537], 'Low, medium, high', { rows: [['High', 'Permit and supervisor needed'], ['Medium', 'Extra checks before work'], ['Low', 'Normal controls']], analysis: ['Plan work in the high-risk area first.'] }),
  c('h-ana', 'Incident analysis', [14, 534, 500, 746], 'Jan to Jun', { rows: [['Series', 'Accidents, near misses, unsafe acts']], analysis: ['June is among the lowest months shown.', 'Report near misses early, because they warn of accidents.'] }),
  c('h-act', 'Safety actions', [517, 540, 900, 748], '92% closed', { mix: [['Closed', 92], ['In progress', 8]], mixUnit: '%', analysis: ['Give each open action an owner and a date.'] }),
  c('h-key', 'Key insights', [916, 547, 1282, 748], '3 insights', { rows: [['TRIR', 'Down 14.3%'], ['Major incidents', 'None this month'], ['Compliance', '99.2%']], analysis: ['Good results need the same care every shift.'] }),
  c('h-call', 'Emergency call', [1350, 613, 1602, 664], 'Simulation: no call is made', { rows: [['1', 'Call your site emergency number or radio the control room'], ['2', 'Say where you are and what happened'], ['3', 'Stay on the line']], analysis: ['This button is a demonstration. It does not call anyone.'] }),
  c('h-evac', 'Evacuation plan', [1316, 678, 1460, 728], 'Example steps', { rows: [['1', 'Stop work and make safe if you can'], ['2', 'Move across or against the wind'], ['3', 'Go to the muster point'], ['4', 'Report for the head count']], analysis: ['Replace these example steps with your site plan.'] }),
  c('h-proc', 'Safety procedures', [1472, 678, 1637, 728], 'Example list', { rows: [['Permit to work', 'Before hot work or entry'], ['Lockout and tagout', 'Before maintenance'], ['Gas test', 'Before confined space entry']], analysis: ['Replace these examples with your approved procedures.'] }),
];

const SUS = [
  c('s-co2', 'CO₂ emissions', [16, 18, 364, 125], '320,000 tCO₂e', { series: s(320000, -12.5, 'tCO₂e'), analysis: ['Emissions are falling.'] }),
  c('s-waste', 'Waste recycling rate', [380, 18, 682, 125], '87.3%', { series: s(87.3, 2.1, '%'), analysis: ['Recycling is improving.'] }),
  c('s-water', 'Water reuse rate', [698, 18, 997, 125], '72.6%', { series: s(72.6, 1.8, '%'), analysis: ['Most water is used again.'], go: 'water' }),
  c('s-ren', 'Energy from renewables', [1013, 18, 1318, 125], '18.7%', { series: s(18.7, 3.2, '%'), analysis: ['More solar lowers emissions.'], go: 'energy' }),
  c('s-score', 'Green impact score', [1334, 18, 1655, 125], '94.1%', { series: s(94.1, 1.5, '%'), analysis: ['The overall score is high.'] }),
  c('s-trend', 'Environmental impact trend', [15, 142, 420, 520], 'CO₂, water, waste', { series: s(320, -18, 'k tCO₂e'), rows: [['CO₂', '320k'], ['Water use', '2.4M'], ['Waste', '180 t']], analysis: ['All three lines fall from January to June.'] }),
  c('s-carbon', 'Carbon footprint', [1288, 142, 1655, 368], '12.8% vs last year', { rows: [['Target printed', '≤ 15%']], analysis: ['Check the target sign in the picture: a reduction target is normally "at least".'] }),
  c('s-comp', 'Environmental compliance', [1288, 380, 1655, 550], '100%', { rows: [['Air quality', 'Compliant'], ['Water quality', 'Compliant'], ['Waste management', 'Compliant']], analysis: ['All three areas pass.'], go: 'environment' }),
  c('s-res', 'Resource efficiency', [14, 540, 504, 745], 'Water, energy, materials', { series: s(88, 11, '%'), analysis: ['Water efficiency improves the most.'] }),
  c('s-div', 'Waste management', [517, 545, 937, 745], '95.2% diverted', { series: s(95.2, 1.6, '%'), analysis: ['Under 5% of waste goes to landfill.'] }),
  c('s-key', 'Key insights', [950, 547, 1294, 745], '3 insights', { rows: [['CO₂', 'Down 12.5%'], ['Water reuse', '72.6%'], ['2030 targets', 'On track']], analysis: ['Keep the yearly reductions going.'] }),
  c('s-goal', 'Our green goals', [1308, 560, 1655, 745], '3 goals', { rows: [['1', 'Reduce emissions'], ['2', 'Conserve resources'], ['3', 'Build a sustainable future']], analysis: ['Give each goal a number and a date to track it.'] }),
];

const PERF = [
  c('r-rate', 'Production rate', [19, 17, 366, 124], '24,800 bbl/day', { series: s(24800, 2.4, 'bbl/d'), analysis: ['Production is rising.'] }),
  c('r-av', 'Plant availability', [381, 17, 675, 124], '95.1%', { series: s(95.1, 1, '%'), analysis: ['Downtime is 4.9%.'] }),
  c('r-otd', 'On-time delivery', [690, 17, 990, 124], '99.3%', { series: s(99.3, 0.6, '%'), analysis: ['Almost every delivery is on time.'] }),
  c('r-eff', 'Operational efficiency', [1005, 17, 1311, 124], '92.7%', { series: s(92.7, 1.3, '%'), analysis: ['Efficiency is improving.'] }),
  c('r-tgt', 'Target achievement', [1327, 17, 1655, 124], '97.5%', { series: s(97.5, 2, '%'), analysis: ['2.5% short of target.'] }),
  c('r-trend', 'Performance trend', [15, 141, 445, 513], 'Production, availability, efficiency', { series: s(92.7, 6, '%'), rows: [['Availability', '95.1%'], ['Production', '92.7%'], ['Efficiency', '90.2%']], analysis: ['All three dipped in April and recovered in May.'] }),
  c('r-unit', 'Unit performance', [1258, 141, 1655, 369], '4 units', { mix: [['Crude unit', 94.8], ['FCC unit', 93.6], ['DCU unit', 96.1], ['Utilities', 92.9]], mixUnit: '%', analysis: ['Utilities are lowest, and the DCU unit is best.'] }),
  c('r-down', 'Downtime analysis', [1258, 381, 1655, 549], '4.9% downtime', { mix: [['Planned', 62], ['Unplanned', 38]], mixUnit: '%', analysis: ['Unplanned stops are the part to reduce.'], go: 'maintenance' }),
  c('r-kpi', 'Key operational KPIs', [16, 531, 566, 754], '4 measures', { mix: [['Equipment uptime', 94.5], ['Process stability', 98.7], ['Product quality', 97.2], ['Yield', 92.1]], mixUnit: '%', analysis: ['Yield has the most room to improve.'] }),
  c('r-pvt', 'Production vs target', [577, 541, 1005, 754], 'Monday to Sunday', { series: s(17500, 17, 'bbl'), analysis: ['Output rises through the week.'] }),
  c('r-ins', 'Insights and actions', [1015, 547, 1372, 754], '3 items', { rows: [['Production', '2.4% above target'], ['Availability', 'Improved by 1.0%'], ['FCC unit', 'Investigate minor downtime']], analysis: ['Start with the FCC unit.'], go: 'maintenance' }),
  c('r-pic', 'Plant view', [1389, 563, 1655, 752], 'Running', { rows: [['State', 'Running']], analysis: ['Tanks and units are in service.'] }),
];

const ENV = [
  c('n-weather', 'Weather, Cairo', [1055, 40, 1215, 105], '28 °C', { rows: [['Source', 'Printed in the picture, not a live forecast']], analysis: ['Wind and heat change how emissions spread.'] }),
  c('n-limits', 'Limit status', [1460, 50, 1636, 98], 'Within limits', { rows: [['Status', 'Within limits'], ['Open alert', 'Air quality rising at Zone B']], analysis: ['Follow up Zone B before it passes a limit.'] }),
  c('n-air', 'Air quality', [19, 146, 353, 424], 'Good', { series: s(12, -2.4, 'µg/m³ PM2.5'), rows: [['PM2.5', '12 µg/m³'], ['PM10', '18 µg/m³'], ['NO₂', '14 ppb'], ['SO₂', '9 ppb'], ['CO', '0.7 ppm']], analysis: ['All five readings are rated good.'] }),
  c('n-water', 'Water quality', [19, 437, 353, 639], 'Good', { series: s(1.2, -3, 'NTU'), rows: [['pH', '7.4'], ['Turbidity', '1.2 NTU'], ['COD', '28 mg/L'], ['BOD', '12 mg/L']], analysis: ['Water readings are normal.'], go: 'water' }),
  c('n-pin-e', 'Stack emission point', [600, 142, 756, 222], '12 µg/m³', { series: s(12, -2.4, 'µg/m³'), analysis: ['Emission is low at this point.'] }),
  c('n-pin-a', 'Air quality point', [1024, 232, 1163, 310], 'Good', { rows: [['State', 'Good']], analysis: ['No action needed here.'] }),
  c('n-pin-w', 'River water point', [866, 512, 1030, 594], 'Good', { rows: [['State', 'Good']], analysis: ['No action needed here.'] }),
  c('n-emis', 'Emissions monitor', [1259, 147, 1652, 506], '85% compliance', { series: s(85, 9, '%'), mix: [['CO₂', 82], ['NOx', 87], ['SO₂', 91], ['VOCs', 78]], mixUnit: '%', analysis: ['VOCs are lowest. Check leaks and tank vents first.'] }),
  c('n-al', 'Environmental alerts', [1259, 520, 1652, 662], '3 items', { rows: [['2 min ago', 'Air quality rising at Zone B'], ['5 min ago', 'Water parameters normal'], ['10 min ago', 'Emissions within limits']], analysis: ['Zone B is the only warning.'] }),
  c('n-carbon', 'Carbon footprint', [17, 676, 463, 831], '12,450 tCO₂e', { series: s(12450, -8.2, 'tCO₂e'), analysis: ['The footprint is falling.'] }),
  c('n-impact', 'Environmental impact', [477, 676, 1059, 831], 'Air, water, soil, noise', { mix: [['Air', 97], ['Water', 95], ['Soil', 96], ['Noise', 94]], mixUnit: '%', analysis: ['Noise has the most room to improve.'] }),
  c('n-goal', 'Sustainability goals', [1072, 676, 1652, 831], '78%', { series: s(78, 4, '%'), rows: [['Status', 'On track for 2026 targets']], analysis: ['It is 30 December, so check whether the last 22% can still be closed.'], go: 'sustainability' }),
];

const REL = [
  c('l-av', 'Asset availability', [15, 22, 358, 128], '95.1%', { series: s(95.1, 0.8, '%'), analysis: ['Availability is rising.'] }),
  c('l-idx', 'Reliability index', [376, 22, 675, 128], '96.4%', { series: s(96.4, 1.1, '%'), analysis: ['Reliability is improving.'] }),
  c('l-mtbf', 'Mean time between failures', [692, 22, 993, 128], '2,540 h', { series: s(2540, 3.2, 'h'), analysis: ['Equipment runs longer between failures.'] }),
  c('l-mttr', 'Mean time to repair', [1010, 22, 1311, 128], '1.2 h', { series: s(1.2, -5, 'h'), analysis: ['Repairs are getting faster.'] }),
  c('l-fail', 'Failure rate', [1328, 22, 1656, 128], '1.8%', { series: s(1.8, -0.3, '%'), analysis: ['The failure rate is low and falling.'] }),
  c('l-trend', 'Reliability trend', [14, 152, 439, 518], 'Availability, reliability, failure rate', { series: s(96.4, 3, '%'), rows: [['Availability', '95.1%'], ['Reliability', '96.4%'], ['Failure rate', '1.8%']], analysis: ['All lines dipped in April and recovered in May.'] }),
  c('l-shield', 'High reliability, longer uptime', [878, 208, 1002, 345], '96.4%', { analysis: ['Look after critical equipment first to keep uptime high.'] }),
  c('l-health', 'Equipment health', [1258, 147, 1656, 370], 'See breakdown', { mix: [['Healthy', 71], ['Warning', 19], ['Critical', 10]], mixUnit: '%', analysis: ['The ring prints 94.8% healthy, but the list shows 71%. Check which is right.'] }),
  c('l-risk', 'Top risk assets', [1258, 382, 1656, 556], '3 assets', { rows: [['FCC unit', 'High'], ['Crude heater', 'Medium'], ['Compressor C-101', 'Low']], analysis: ['Inspect the FCC unit first.'], go: 'predictive' }),
  c('l-mnt', 'Maintenance performance', [14, 541, 468, 757], '92.1% on time', { mix: [['Scheduled', 88.7], ['Reactive', 11.3]], mixUnit: '%', analysis: ['Most work is planned, which is good.'], go: 'maintenance' }),
  c('l-ana', 'Failure analysis', [482, 550, 930, 757], '4 causes', { mix: [['Mechanical', 40], ['Electrical', 30], ['Instrumentation', 20], ['Others', 10]], mixUnit: '%', analysis: ['Mechanical faults are the largest cause.'] }),
  c('l-key', 'Key insights', [942, 560, 1296, 757], '3 insights', { rows: [['Reliability', 'Up 1.1%'], ['MTTR', 'Down 5.0%'], ['Major failures', 'None this month']], analysis: ['Keep the planned maintenance schedule.'] }),
  c('l-pic', 'Field inspection', [1317, 567, 1656, 757], 'In progress', { rows: [['Method', 'Tablet checklist']], analysis: ['Record readings during every round.'] }),
];

export const BOARDS3 = {
  env: { title: 'Environmental monitoring', src: env, size: [1672, 842], off: 0, cards: ENV,
    flows: [['#9FE8FF', 'M390,558 C620,540 860,578 1245,550'], ['#9FE8FF', 'M420,612 C680,636 960,592 1215,614']],
    nodes: [[621, 215], [1043, 303], [886, 587]], rings: [[1367, 278, 68], [588, 761, 41], [708, 761, 41], [828, 761, 41], [948, 761, 41]] },
  rel: { title: 'Reliability', src: rel, size: [1672, 770], off: 0, cards: REL,
    flows: [['#35CFFF', 'M578,285 C585,245 700,228 790,224'], ['#35CFFF', 'M1000,232 C1130,240 1235,262 1232,290 C1228,315 1170,335 1110,345'], ['#35CFFF', 'M448,452 L620,492 L885,530 L1080,500 L1240,452']],
    nodes: [[940, 275]], rings: [[1350, 278, 62], [125, 662, 62]] },
  fin: { title: 'Financial overview', src: fin, size: [1672, 762], off: 0, cards: FIN,
    flows: [['#35CFFF', 'M668,368 C760,345 850,290 915,228 L975,180'], ['#35CFFF', 'M425,455 C520,505 700,516 825,514 C980,511 1100,495 1180,466']],
    nodes: [[825, 385], [975, 178]], rings: [[128, 335, 85], [129, 650, 66], [1406, 652, 58]] },
  hse: { title: 'Health and safety', src: hse, size: [1672, 760], off: 0, cards: HSE,
    flows: [['#35CFFF', 'M430,462 C520,505 680,515 850,498 C1000,482 1120,455 1190,425']],
    nodes: [[1055, 248]], rings: [[1372, 268, 71], [618, 652, 62]] },
  sus: { title: 'Sustainability', src: sus, size: [1672, 747], off: 0, cards: SUS,
    flows: [['#7CFF9A', 'M482,228 C520,252 600,252 668,232'], ['#7CFF9A', 'M935,318 C1040,345 1170,300 1205,195']],
    nodes: [[1085, 245], [495, 185]], rings: [[1404, 488, 46], [1437, 278, 62]] },
  perf: { title: 'Operational performance', src: perf, size: [1672, 757], off: 0, cards: PERF,
    flows: [['#35CFFF', 'M455,430 C505,495 680,524 860,520 C1040,515 1170,488 1245,435']],
    nodes: [[855, 220]], rings: [[1319, 260, 39], [1413, 260, 39], [1506, 260, 39], [1599, 260, 39], [1376, 479, 56]] },
};
