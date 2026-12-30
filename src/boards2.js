/* Water, energy, OEE and process optimisation pictures. Values are the ones printed in each picture (simulated). */
import water from './assets/board-water.jpg';
import energy from './assets/board-energy.jpg';
import oee from './assets/board-oee.jpg';
import popt from './assets/board-popt.jpg';

const c = (id, name, box, value, o = {}) => ({ id, name, box, value, analysis: [], ...o });
const s = (end, change, unit) => ({ end, change, unit });

const WATER = [
  c('w-total', 'Total water consumption', [16, 24, 382, 128], '2,450 m³/day', { series: s(2450, -3.2, 'm³/d'), analysis: ['Use is falling, which is good.', 'Process use is the largest consumer, so look there for the next saving.'] }),
  c('w-rec', 'Recycled water', [393, 24, 695, 128], '620 m³/day', { series: s(620, 5.7, 'm³/d'), analysis: ['Reuse is 25% of consumption and rising.'] }),
  c('w-avail', 'Water availability', [706, 24, 1014, 128], '95.6%', { series: s(95.6, 0.8, '%'), analysis: ['Supply is secure.'] }),
  c('w-leak', 'Leak alerts', [1025, 24, 1331, 128], '1 open', { rows: [['Open alerts', '1'], ['Change', '−75%']], analysis: ['One leak is still open. Walk down the line and close it.'] }),
  c('w-wqi', 'Water quality index', [1342, 24, 1655, 128], '98.4%', { series: s(98.4, 0.2, '%'), analysis: ['Quality is high and stable.'] }),
  c('w-src', 'Source water', [298, 173, 458, 233], '3,000 m³/day', { series: s(3000, -1.5, 'm³/d'), rows: [['Feeds', 'Treatment plant']], analysis: ['About 50 m³/day is lost before treatment.'] }),
  c('w-tp', 'Treatment plant', [649, 161, 834, 221], '2,950 m³/day', { series: s(2950, -1.2, 'm³/d'), rows: [['Recovery', '98.3% of source']], analysis: ['Watch inlet turbidity, which has an open alert.'] }),
  c('w-proc', 'Process use', [1014, 190, 1188, 250], '1,450 m³/day', { series: s(1450, -2.4, 'm³/d'), analysis: ['This is the largest user of water.'] }),
  c('w-cool', 'Cooling towers', [1049, 296, 1220, 355], '500 m³/day', { series: s(500, -1.1, 'm³/d'), analysis: ['Higher cycles of concentration would cut blowdown.'] }),
  c('w-dis', 'Discharge', [1048, 412, 1210, 472], '400 m³/day', { series: s(400, -4, 'm³/d'), analysis: ['Less discharge means more water is being kept in the plant.'] }),
  c('w-reuse', 'Reuse stream', [352, 461, 527, 521], '620 m³/day', { series: s(620, 5.7, 'm³/d'), analysis: ['Raising reuse lowers fresh water intake.'] }),
  c('w-sources', 'Water sources', [1243, 142, 1655, 376], '100%', { mix: [['Nile water', 60], ['Groundwater', 25], ['Treated reuse', 15]], mixUnit: '%', analysis: ['The Nile gives most of the supply, so plan for low-flow periods.'] }),
  c('w-q', 'Water quality', [1243, 387, 1655, 560], 'All in range', { rows: [['pH', '7.2'], ['Turbidity', '0.8 NTU'], ['Conductivity', '480 µS/cm'], ['Chlorine', '0.6 ppm']], analysis: ['All four readings pass.'] }),
  c('w-trend', 'Consumption trend', [16, 570, 545, 758], 'Process, utilities, cooling', { series: s(2450, -3.2, 'm³/d'), analysis: ['Cooling is the highest of the three bars on most days.'] }),
  c('w-eff', 'Water efficiency', [555, 570, 996, 758], '92.5%', { series: s(92.5, 1.1, '%'), rows: [['Target', '≥ 90%'], ['Water saved', '320 m³/day']], analysis: ['Above target by 2.5 points.'] }),
  c('w-al', 'Alerts and actions', [1006, 570, 1396, 758], '3 items', { rows: [['15 min ago', 'High turbidity at inlet'], ['1 hr ago', 'Increase recycling rate'], ['2 hr ago', 'Normal water pressure']], analysis: ['Deal with the turbidity first, because it affects the treatment plant.'] }),
  c('w-pond', 'Treatment basins', [1406, 570, 1655, 758], '2,950 m³/day', { rows: [['Stage', 'Clarification'], ['State', 'Running']], analysis: ['Basins are treating the full inlet flow.'] }),
];

const ENERGY = [
  c('e-total', 'Total energy consumption', [16, 16, 362, 119], '4,850 MWh', { series: s(4850, -2.1, 'MWh'), analysis: ['Consumption is falling.'] }),
  c('e-gas', 'Gas consumption', [376, 16, 690, 119], '1,200 MMSCFD', { series: s(1200, -1.8, 'MMSCFD'), analysis: ['Gas is the largest fuel.'] }),
  c('e-dsl', 'Diesel consumption', [704, 16, 999, 119], '320 m³', { series: s(320, -3.4, 'm³'), analysis: ['Diesel is falling fastest. Keep generators on standby only.'] }),
  c('e-ren', 'Renewable energy', [1013, 16, 1335, 119], '18.7%', { series: s(18.7, 2.3, '%'), analysis: ['Solar is growing and replaces bought power.'] }),
  c('e-cost', 'Energy cost', [1349, 16, 1655, 119], '$1.24M', { series: s(1.24, -4.6, '$M'), analysis: ['Cost is falling faster than consumption, so the fuel mix is improving.'] }),
  c('e-grid', 'Grid power', [28, 199, 244, 275], '32%', { series: s(32, -1.5, '%'), analysis: ['Shifting load off peak hours lowers the grid bill.'] }),
  c('e-ng', 'Natural gas supply', [28, 286, 244, 357], '38%', { series: s(38, -0.6, '%'), analysis: ['Largest source. Boiler tuning has the biggest effect here.'] }),
  c('e-di', 'Diesel supply', [28, 367, 244, 436], '12%', { series: s(12, -3.4, '%'), analysis: ['The most costly fuel per unit of energy.'] }),
  c('e-sol', 'Solar supply', [28, 446, 244, 519], '18%', { series: s(18, 2.3, '%'), analysis: ['Clean the panels often to hold output.'] }),
  c('e-prod', 'Energy to production', [981, 199, 1163, 275], '68%', { series: s(68, 0.9, '%'), analysis: ['Most energy does useful production work.'] }),
  c('e-util', 'Energy to utilities', [981, 294, 1163, 367], '20%', { series: s(20, -0.5, '%'), analysis: ['Check compressed air and pumps for waste.'] }),
  c('e-loss', 'Energy losses', [981, 387, 1163, 459], '12%', { series: s(12, -2, '%'), analysis: ['Recovering heat from flue gas is the main way to cut losses.'] }),
  c('e-mix', 'Energy sources distribution', [1196, 140, 1655, 368], '100%', { mix: [['Grid', 32], ['Gas', 38], ['Diesel', 12], ['Solar', 18]], mixUnit: '%', analysis: ['Gas and grid together give 70%.'] }),
  c('e-co2', 'Sustainability impact', [1196, 380, 1655, 539], '−12.5% CO₂', { rows: [['CO₂ emissions', '−12.5% vs last month']], analysis: ['Lower fuel use and more solar both help.'] }),
  c('e-trend', 'Consumption trend', [16, 550, 557, 748], 'Electricity, gas, diesel', { series: s(3800, 9, 'MWh'), analysis: ['All three lines rise toward the weekend.'] }),
  c('e-eff', 'Energy efficiency', [569, 550, 1049, 748], '94.7%', { series: s(94.7, 0.8, '%'), rows: [['Target', '≥ 92%'], ['Peak demand', '5,200 MWh'], ['Average load', '72%'], ['Energy intensity', '0.82 bbl/MWh']], analysis: ['Efficiency is above target.'] }),
  c('e-al', 'Alerts and recommendations', [1062, 550, 1655, 748], '3 items', { rows: [['1h ago', 'High energy load at Unit-3'], ['2h ago', 'Optimize boiler load'], ['3h ago', 'Renewable target on track']], analysis: ['Start with Unit-3, then tune the boiler.'] }),
];

const OEE = [
  c('o-oee', 'Overall equipment effectiveness', [15, 24, 364, 192], '92.7%', { series: s(92.7, 1.4, '%'), rows: [['Target', '≥ 90%']], analysis: ['Above target.'] }),
  c('o-av', 'Availability', [381, 24, 673, 156], '95.1%', { series: s(95.1, 0.7, '%'), analysis: ['Lost time is mostly breakdowns and changeovers.'] }),
  c('o-pf', 'Performance', [690, 24, 988, 156], '94.3%', { series: s(94.3, 1.2, '%'), analysis: ['Minor stops and speed loss hold this back.'] }),
  c('o-ql', 'Quality', [1005, 24, 1293, 156], '97.8%', { series: s(97.8, 0.5, '%'), analysis: ['Quality is the strongest of the three.'] }),
  c('o-rate', 'Production rate', [1310, 24, 1657, 158], '12,500 bbl/day', { series: s(12500, 2.1, 'bbl/d'), analysis: ['Output is rising with performance.'] }),
  c('o-asset', 'OEE by asset', [13, 210, 381, 542], '5 units', { mix: [['Crude distillation', 94.2], ['FCC unit', 92.5], ['Hydrotreater', 91.8], ['Reformer', 93.7], ['Utilities', 95.6]], mixUnit: '%', analysis: ['The hydrotreater is lowest, so improve it first.'] }),
  c('o-run', 'Unit running', [489, 183, 720, 258], '92.7%', { rows: [['State', 'Running']], analysis: ['The unit is running.'] }),
  c('o-down', 'No major downtime', [1018, 182, 1196, 256], 'Clear', { rows: [['Major stops', 'None']], analysis: ['Keep watching minor stops.'] }),
  c('o-trend', 'OEE trend', [1241, 180, 1657, 516], '92.7%', { series: s(92.7, 8, '%'), range: '1D', tabs: ['1h', '1D', '1W', '1M'], analysis: ['OEE climbs through the day and dips around midday.'] }),
  c('o-loss', 'Losses breakdown', [13, 555, 488, 755], '7.3% total', { mix: [['Breakdown', 2.8], ['Setup and changeover', 1.7], ['Minor stops', 1.5], ['Speed loss', 1.3]], mixUnit: '%', analysis: ['Breakdowns are the biggest loss.'] }),
  c('o-eq', 'Equipment status', [501, 555, 952, 757], '78% running', { mix: [['Running', 78], ['Standby', 12], ['Offline', 10]], mixUnit: '%', analysis: ['One in ten machines is offline. Check the repair plan.'] }),
  c('o-key', 'Key insights', [962, 555, 1348, 758], '3 insights', { rows: [['1', 'OEE is within target range'], ['2', 'Performance improved by 1.2%'], ['3', 'Quality remains excellent']], analysis: ['Hold the gains and work on breakdowns.'] }),
  c('o-next', 'Next actions', [1359, 555, 1659, 758], '2 actions', { rows: [['In 2 days', 'Schedule inspection, FCC unit'], ['Target < 1.5%', 'Check speed loss, crude distillation']], analysis: ['Book the FCC inspection now.'], go: 'maintenance' }),
  ...['1h', '1D', '1W', '1M'].map((r, i) => c('o-' + r, `OEE trend ${r}`, [[1452, 196, 1492, 221], [1499, 196, 1539, 221], [1546, 196, 1586, 221], [1593, 196, 1634, 221]][i], '92.7%', { series: s(92.7, 8, '%'), range: r, tabs: ['1h', '1D', '1W', '1M'], time: true })),
];

const POPT = [
  c('p-eff', 'Process efficiency', [16, 28, 351, 133], '96.3%', { series: s(96.3, 1.2, '%'), analysis: ['Efficiency is improving.'] }),
  c('p-thr', 'Throughput', [366, 28, 681, 133], '12,800 bbl/day', { series: s(12800, 2.5, 'bbl/d'), analysis: ['Throughput is rising.'] }),
  c('p-en', 'Energy per barrel', [695, 28, 992, 133], '8.7 kWh/bbl', { series: s(8.7, -3.1, 'kWh/bbl'), analysis: ['Each barrel now needs less energy.'] }),
  c('p-cost', 'Operating cost', [1006, 28, 1324, 133], '$1.18M/day', { series: s(1.18, -4.6, '$M/d'), analysis: ['Cost is falling with energy use.'] }),
  c('p-tgt', 'Target achievement', [1339, 28, 1655, 133], '98.5%', { series: s(98.5, 0.5, '%'), analysis: ['Only 1.5% short of target.'] }),
  c('p-flow', 'Process flow optimization', [16, 150, 342, 541], '4 steps', { mix: [['Crude input', 100], ['Distillation', 98.5], ['Upgrading', 97.2], ['Products', 99.1]], mixUnit: '%', analysis: ['Upgrading has the lowest yield step, so improve it first.'] }),
  c('p-set', 'Optimized setpoints', [472, 169, 663, 253], 'Applied', { rows: [['Strategy', 'Balanced operation']], analysis: ['Keep the current setpoints and review in 24 hours.'] }),
  c('p-up', 'Production gain', [991, 175, 1183, 265], '+2.3%', { series: s(12800, 2.3, 'bbl/d'), analysis: ['The gain is about 290 bbl/day.'] }),
  c('p-eng', 'Optimization engine', [1267, 150, 1655, 541], 'ON, balanced', { rows: [['Throughput', '+2.3%'], ['Energy use', '−3.1%'], ['Cost', '−4.6%']], analysis: ['All three move the right way at once.', 'Try other strategies in the simulator below the picture.'] }),
  c('p-kpi', 'Real-time process KPIs', [16, 556, 552, 767], 'Simulated', { rows: [['Pressure', '98.7% (+0.3%)'], ['Temperature', '97.5% (+0.1%)'], ['Flow rate', '99.1% (+0.5%)'], ['Vibration', '95.2% (−0.2%)']], analysis: ['Vibration is the only one that slipped. Check rotating equipment.'] }),
  c('p-trend', 'Optimization trend', [564, 556, 1019, 767], 'Efficiency, energy, cost', { series: s(94, 15, '%'), analysis: ['Efficiency rose steadily over the week.'] }),
  c('p-key', 'Key insights', [1025, 556, 1366, 767], '3 insights', { rows: [['1', 'Optimal operating point achieved'], ['2', 'Energy consumption reduced by 3.1%'], ['3', 'Throughput increased by 2.3%']], analysis: ['The current strategy is working.'] }),
  c('p-next', 'Next actions', [1379, 556, 1655, 767], '3 actions', { rows: [['Now', 'Maintain current setpoints'], ['Ongoing', 'Monitor catalytic unit performance'], ['24h', 'Review optimization results']], analysis: ['Watch the catalytic unit closely.'] }),
];

export const BOARDS2 = {
  water: { title: 'Water network', src: water, size: [1672, 769], off: 0, cards: WATER,
    flows: [['#35CFFF', 'M356,250 L465,266 L492,300 L575,322 L580,342 L665,348'], ['#D58BFF', 'M496,312 L580,350 L720,357 L790,332 L862,346 L940,342 L950,326 L1035,320'], ['#FFC15C', 'M975,315 L975,252 L1014,240'], ['#4CFF9A', 'M933,392 L995,385 L1003,357 L1050,345'], ['#35CFFF', 'M665,372 L760,390 L835,420 L925,428 L1012,445 L1015,500 L1055,515'], ['#4CFF9A', 'M965,522 L860,515 L710,522 L640,470 L482,426 L383,421']],
    nodes: [[375, 247], [722, 222], [1020, 512]], rings: [[1350, 278, 68], [683, 675, 58]] },
  energy: { title: 'Energy flow', src: energy, size: [1672, 758], off: 0, cards: ENERGY,
    flows: [['#35CFFF', 'M248,233 L340,233 Q355,235 355,252 L355,280 Q356,295 374,296 L408,296'], ['#FFC15C', 'M248,313 L300,313 Q318,329 342,330 L408,330'], ['#4CFF9A', 'M248,389 L305,389 Q320,388 335,372 Q350,356 370,356 L408,356'], ['#D58BFF', 'M248,469 L335,469 Q350,467 350,450 L350,395 Q352,381 368,380 L412,380'], ['#35CFFF', 'M848,272 L868,270 L895,240 Q900,231 915,231 L978,231'], ['#4CFF9A', 'M872,325 L978,325'], ['#FF5C6A', 'M872,420 L978,420']],
    nodes: [[718, 232], [715, 492]], rings: [[1327, 276, 70], [687, 661, 60]] },
  oee: { title: 'OEE overview', src: oee, size: [1672, 770], off: 0, cards: OEE,
    flows: [['#35CFFF', 'M430,470 C500,535 650,552 800,552 C1000,550 1180,535 1240,490'], ['#35CFFF', 'M560,258 L640,262 L668,290 L668,318']],
    nodes: [[668, 320], [833, 190], [975, 262]], rings: [[125, 112, 68], [116, 666, 60]] },
  popt: { title: 'Process optimisation', src: popt, size: [1672, 774], off: 0, cards: POPT,
    flows: [['#35CFFF', 'M338,285 L372,285 L372,370 L430,385'], ['#35CFFF', 'M350,490 C420,540 600,552 780,552 C980,550 1160,530 1225,488'], ['#D58BFF', 'M705,535 L705,440 L765,430 L768,385'], ['#35CFFF', 'M1076,265 L1076,326 L975,326'], ['#35CFFF', 'M592,254 L640,310']],
    nodes: [[863, 470], [640, 312]], rings: [[93, 676, 42], [222, 676, 42], [351, 676, 42], [478, 676, 42]] },
};
