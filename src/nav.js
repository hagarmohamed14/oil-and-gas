/* Navigation hierarchy only. Page content stays in src/views.
   panels: {title start: grid span} and kpis: [labels] show part of an existing page in a sub-tab. */
import Overview from './views/Overview.jsx';
import Energy from './views/Energy.jsx';
import Water from './views/Water.jsx';
import Efficiency from './views/Efficiency.jsx';
import Finance from './views/Finance.jsx';
import OpsMap from './OpsMap.jsx';
import HSE from './views/HSE.jsx';
import Sustainability from './views/Sustainability.jsx';
import { Market, Production, Assets, Maintenance, Supply, Environment, Predictive, Reports } from './views/More.jsx';

const tab = (id, label, View, extra) => ({ id, label, View, ...extra });
const part = (panels, kpis = []) => ({ section: { panels, kpis } });

export const NAV = [
  { id: 'overview', label: 'Overview', short: 'Overview', icon: 'home', tabs: [
    tab('overview', 'Overview', Overview), tab('opsmap', 'Operations Map', OpsMap), tab('market', 'Market Intelligence', Market)] },
  { id: 'operations', label: 'Operations', short: 'Ops', icon: 'plant', tabs: [
    tab('production', 'Production', Production), tab('assets', 'Asset Management', Assets), tab('maintenance', 'Maintenance', Maintenance),
    tab('supply', 'Supply Chain', Supply), tab('predictive', 'Predictive Analytics', Predictive)] },
  { id: 'resources', label: 'Resources', short: 'Resources', icon: 'drop', tabs: [
    tab('energy', 'Energy Management', Energy), tab('water', 'Water Management', Water)] },
  { id: 'eff', label: 'Efficiency', short: 'Effic.', icon: 'gauge', tabs: [
    tab('efficiency', 'OEE', Efficiency, part({ 'OEE picture board': 12, 'OEE picture simulator': 12, 'Actual vs planned production': 8, 'Production losses': 4 }, ['OEE', 'Plant availability', 'Production yield', 'Throughput'])),
    tab('eff-performance', 'Operational Performance', Efficiency, part({ 'Performance picture board': 12, 'Production cost per barrel': 4, 'Downtime by facility': 4, 'Energy efficiency': 4, 'Production forecast': 12 }, ['Operational efficiency index', 'Throughput', 'Downtime', 'Plant availability'])),
    tab('eff-reliability', 'Reliability', Efficiency, part({ 'Reliability picture board': 12, 'Equipment utilisation': 7, 'Failure probability': 5, 'Performance degradation': 6, 'Early anomaly': 6 }, ['Equipment reliability', 'Maintenance performance', 'Downtime', 'Plant availability'])),
    tab('eff-process', 'Process Optimization', Efficiency, part({ 'Process picture board': 12, 'Process picture simulator': 12, 'Bottleneck analysis': 5, 'Unit-level performance': 7 }, ['Production yield', 'Throughput', 'Operational efficiency index', 'OEE']))] },
  { id: 'fin', label: 'Finance', short: 'Finance', icon: 'coin', tabs: [
    tab('finance', 'Financial Overview', Finance, part({ 'Financial picture board': 12, 'Revenue to net profit': 8, 'Financial risk': 4, 'Monthly trend': 6, 'Annual comparison': 6 }, ['Total revenue', 'OPEX', 'CAPEX', 'Gross profit', 'EBITDA', 'Net profit', 'Cash flow', 'Profit margin'])),
    tab('fin-revenue', 'Revenue', Finance, part({ 'Revenue by business unit': 7, 'Product revenue': 5, 'Profitability by facility': 12 }, ['Total revenue', 'Gross profit', 'Net profit', 'Profit margin'])),
    tab('fin-costs', 'Costs', Finance, part({ 'Cost structure': 6, 'Cost optimisation': 6, 'Investment performance': 12 }, ['OPEX', 'CAPEX', 'EBITDA', 'Cash flow'])),
    tab('fin-budget', 'Budget & Forecast', Finance, part({ '30-day financial forecast': 8, 'Forecast result': 4, 'Variance analysis': 12 }))] },
  { id: 'hse-esg', label: 'HSE & ESG', short: 'HSE', icon: 'shield', tabs: [
    tab('hse', 'Health & Safety', HSE), tab('sustainability', 'Sustainability', Sustainability), tab('environment', 'Environmental Monitoring', Environment)] },
  { id: 'rep', label: 'Reports & Analytics', short: 'Reports', icon: 'doc', tabs: [
    tab('reports', 'Executive Reports', Reports, { reports: ['Executive'] }),
    tab('rep-ops', 'Operational Analytics', Reports, { reports: ['Operational performance'] }),
    tab('rep-fin', 'Financial Reports', Reports, { reports: ['Financial'] }),
    tab('rep-res', 'Energy & Water Reports', Reports, { reports: ['Energy', 'Water'] }),
    tab('rep-hse', 'HSE & ESG Reports', Reports, { reports: ['HSE', 'Sustainability'] })] },
];
export const TABS = NAV.flatMap((m) => m.tabs.map((t) => ({ ...t, main: m })));
