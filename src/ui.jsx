import React, { useEffect, useRef, useState, createContext, useContext } from 'react';
import * as echarts from 'echarts';
import { fmtDay, nf } from './data.js';

export const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);
/* Set by sub-tabs: which part of a page to show (see nav.js). null shows everything. */
export const Sect = createContext(null);
export const ReportSet = createContext(null);

export const C = { blue: '#287BFF', cyan: '#35CFFF', purple: '#542A8F', violet: '#8547D6', amber: '#FF9B36', green: '#20D68A', warn: '#FFB547', red: '#FF4555', text: '#F5F5F5', dim: '#A5A5A5', grid: 'rgba(255,255,255,0.07)' };
export const SERIES = [C.cyan, C.violet, C.amber, C.green, C.blue, '#C9A7F5', '#FFD39B', '#8FE3FF', '#7A7A7A'];
export const fade = (color) => new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: color + '66' }, { offset: 1, color: color + '00' }]);

export function Chart({ option, height = 240, onClick }) {
  const el = useRef(), chart = useRef(), click = useRef(onClick);
  click.current = onClick;
  useEffect(() => {
    chart.current = echarts.init(el.current, null, { renderer: 'canvas' });
    chart.current.on('click', (p) => click.current?.(p));
    const ro = new ResizeObserver(() => chart.current.resize());
    ro.observe(el.current);
    return () => { ro.disconnect(); chart.current.dispose(); };
  }, []);
  useEffect(() => {
    chart.current.setOption({
      color: SERIES, textStyle: { color: C.dim, fontFamily: 'Inter, sans-serif' }, animationDuration: 500,
      ...option,
    }, true);
  }, [option]);
  return <div ref={el} style={{ height, width: '100%' }} />;
}

const tip = { trigger: 'axis', backgroundColor: '#181818', borderColor: '#333', textStyle: { color: C.text, fontSize: 12 }, confine: true };
export const tooltip = tip;
const short = (v) => (Math.abs(v) >= 1e9 ? v / 1e9 + 'B' : Math.abs(v) >= 1e6 ? +(v / 1e6).toFixed(1) + 'M' : Math.abs(v) >= 1e3 ? +(v / 1e3).toFixed(1) + 'k' : v);
export const axisY = (extra = {}) => ({ type: 'value', splitLine: { lineStyle: { color: C.grid } }, axisLabel: { formatter: short, fontSize: 11 }, ...extra });
export const axisX = (data, extra = {}) => ({ type: 'category', data, axisLine: { lineStyle: { color: '#333' } }, axisTick: { show: false }, axisLabel: { fontSize: 11, hideOverlap: true }, ...extra });

/* series: [{name, data, type?, color?, area?, stack?, dashed?}] */
export function xy(labels, series, extra = {}) {
  return {
    tooltip: { ...tip, valueFormatter: (v) => (v == null ? 'n/a' : nf(v, Math.abs(v) < 100 ? 2 : 0)) },
    legend: series.length > 1 ? { top: 0, textStyle: { color: C.dim, fontSize: 11 }, itemWidth: 12, itemHeight: 8, type: 'scroll' } : undefined,
    grid: { left: 8, right: 10, top: series.length > 1 ? 30 : 12, bottom: 4, containLabel: true },
    xAxis: axisX(labels), yAxis: axisY({ scale: !series.some((s) => s.type === 'bar' || s.stack) }),
    series: series.map((s, i) => {
      const color = s.color || SERIES[i % SERIES.length];
      return {
        name: s.name, type: s.type || 'line', data: s.data, stack: s.stack, smooth: 0.3, showSymbol: false, barMaxWidth: 26,
        itemStyle: { color, borderRadius: s.type === 'bar' && !s.stack ? [3, 3, 0, 0] : 0 },
        lineStyle: { width: 2, type: s.dashed ? 'dashed' : 'solid', color },
        areaStyle: s.area ? { color: fade(color) } : undefined,
      };
    }),
    ...extra,
  };
}
export const donut = (items, center) => ({
  tooltip: { ...tip, trigger: 'item', valueFormatter: (v) => nf(v) },
  legend: { orient: 'vertical', right: 0, top: 'middle', textStyle: { color: C.dim, fontSize: 11 }, itemWidth: 9, itemHeight: 9, type: 'scroll' },
  title: center ? { text: center, left: '29%', top: 'center', textAlign: 'center', textStyle: { color: C.text, fontSize: 16, fontFamily: 'Barlow Semi Condensed' } } : undefined,
  series: [{ type: 'pie', radius: ['58%', '82%'], center: ['30%', '50%'], label: { show: false }, itemStyle: { borderColor: '#101010', borderWidth: 2 }, data: items }],
});
export const hbar = (names, values, color = C.violet) => ({
  tooltip: { ...tip, valueFormatter: (v) => nf(v, v < 100 ? 2 : 0) },
  grid: { left: 6, right: 16, top: 6, bottom: 0, containLabel: true },
  xAxis: axisY(), yAxis: axisX(names, { inverse: true }),
  series: [{ type: 'bar', data: values, barMaxWidth: 14, itemStyle: { color, borderRadius: [0, 3, 3, 0] } }],
});
export const gauge = (value, name, color = C.cyan) => ({
  series: [{ type: 'gauge', startAngle: 215, endAngle: -35, min: 0, max: 100, radius: '95%', center: ['50%', '56%'],
    progress: { show: true, width: 10, roundCap: true, itemStyle: { color } }, axisLine: { roundCap: true, lineStyle: { width: 10, color: [[1, '#262626']] } },
    pointer: { show: false }, axisTick: { show: false }, splitLine: { show: false }, axisLabel: { show: false },
    title: { offsetCenter: [0, '42%'], color: C.dim, fontSize: 11 },
    detail: { offsetCenter: [0, 0], color: C.text, fontSize: 24, fontFamily: 'Barlow Semi Condensed', formatter: (v) => v.toFixed(1) + '%' },
    data: [{ value, name }] }],
});

export function Panel({ title, note, actions, children, span = 4, className = '', collapsible = false }) {
  const [open, setOpen] = useState(!collapsible);
  const sect = useContext(Sect);
  if (sect) {
    const key = Object.keys(sect.panels).find((k) => title?.startsWith(k));
    if (!key) return null;
    span = sect.panels[key];
  }
  return (
    <section className={`panel s${span} ${className}`}>
      {collapsible ? (
        <header>
          <button className="fold" aria-expanded={open} onClick={() => setOpen(!open)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
            <span><h3>{title}</h3>{note && <p>{note}</p>}</span>
          </button>
        </header>
      ) : (title || actions) && (
        <header>
          <div><h3>{title}</h3>{note && <p>{note}</p>}</div>
          {actions}
        </header>
      )}
      {open && children}
    </section>
  );
}

export function Spark({ data, color = C.cyan }) {
  const min = Math.min(...data), max = Math.max(...data), r = max - min || 1;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * 100},${26 - ((v - min) / r) * 22}`).join(' ');
  return (
    <svg className="spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">
      <polygon points={`0,30 ${pts} 100,30`} fill={color} opacity="0.14" />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/* KPI card: current value, previous-period change, sparkline, status. Opens a detail drawer. */
export function Kpi({ label, value, unit, cur, prev, series, lowerBetter, color = C.cyan, format, detail, note }) {
  const { open, range } = useApp();
  const sect = useContext(Sect);
  if (sect && !sect.kpis.includes(label)) return null;
  const delta = prev ? ((cur - prev) / Math.abs(prev)) * 100 : cur ? 100 : 0;
  const good = lowerBetter ? delta <= 0 : delta >= 0;
  const status = good || Math.abs(delta) < 1 ? ['ok', 'On track'] : Math.abs(delta) < 6 ? ['warn', 'Watch'] : ['bad', 'Off track'];
  const fm = format || ((v) => nf(v, Math.abs(v) < 100 ? 1 : 0));
  return (
    <button className="kpi" style={{ '--a': color }} onClick={() => open({ type: 'kpi', label, unit, cur, prev, series, format: fm, detail, color })}>
      <span className="kpi-top"><span>{label}</span><i className={`dot ${status[0]}`} title={status[1]} /></span>
      <strong>{value ?? fm(cur)}{unit && <small> {unit}</small>}</strong>
      <span className="kpi-delta">
        <b className={good ? 'up' : 'down'}>{delta >= 0 ? '▲' : '▼'} {Math.abs(delta).toFixed(1)}%</b>
        <em>{note || `vs prior ${range.label}: ${fm(prev)}`}</em>
      </span>
      {series && <Spark data={series} color={color} />}
      <span className={`kpi-status ${status[0]}`}>{status[1]}</span>
    </button>
  );
}

export const Pill = ({ tone = 'info', children }) => <span className={`pill ${tone}`}>{children}</span>;
export const toneOf = (s) => ({ Critical: 'bad', High: 'bad', Warning: 'warn', Watch: 'warn', Medium: 'warn', Running: 'ok', Closed: 'ok', Low: 'ok', Normal: 'ok', Armed: 'ok', Healthy: 'ok' }[s] || 'info');

export function Table({ cols, rows, onRow }) {
  return (
    <div className="scroll-x">
      <table>
        <thead><tr>{cols.map((c) => <th key={c[0]}>{c[0]}</th>)}</tr></thead>
        <tbody>
          {rows.length === 0 && <tr><td colSpan={cols.length} className="empty">No records for this facility and period. Widen the date range or choose All facilities.</td></tr>}
          {rows.map((r, i) => (
            <tr key={i} className={onRow ? 'click' : ''} onClick={onRow ? () => onRow(r) : undefined} tabIndex={onRow ? 0 : undefined} onKeyDown={onRow ? (e) => e.key === 'Enter' && onRow(r) : undefined}>
              {cols.map((c) => <td key={c[0]}>{c[1](r)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const Meter = ({ label, value, max = 100, color = C.cyan, right }) => (
  <div className="meter">
    <span>{label}</span><b>{right ?? nf(value, 1) + '%'}</b>
    <i><u style={{ width: `${Math.min(100, (value / max) * 100)}%`, background: color }} /></i>
  </div>
);

export const Stats = ({ items }) => (
  <div className="stats">{items.map(([k, v, tone]) => <div key={k}><span>{k}</span><b className={tone || ''}>{v}</b></div>)}</div>
);

export function Tabs({ options, value, onChange }) {
  return <div className="seg" role="group">{options.map((o) => <button key={o} aria-pressed={o === value} onClick={() => onChange(o)}>{o}</button>)}</div>;
}

/* Downsample daily rows to day / week / month buckets. */
export function bucket(rows, mode, pick, how = 'sum') {
  const size = mode === 'Daily' ? 1 : mode === 'Weekly' ? 7 : 30;
  const labels = [], values = [];
  for (let end = rows.length; end > 0; end -= size) {
    const chunk = rows.slice(Math.max(0, end - size), end);
    if (chunk.length < size && values.length) break;
    const t = chunk.reduce((s, r) => s + pick(r), 0);
    labels.unshift(fmtDay(chunk[chunk.length - 1].date));
    values.unshift(Math.round((how === 'avg' ? t / chunk.length : t) * 100) / 100);
  }
  return { labels, values };
}

export function useTick(ms) {
  const { running } = useApp();
  const [t, set] = useState(0);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => set((v) => v + 1), ms);
    return () => clearInterval(id);
  }, [running, ms]);
  return t;
}
export const wobble = (v, t, k = 1, p = 0.015) => v * (1 + Math.sin(t * 0.9 + k * 2.3) * p);
