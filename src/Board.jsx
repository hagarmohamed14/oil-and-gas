/* Clickable picture boards and the glass "data and analysis" window. */
import React, { useEffect, useRef, useState } from 'react';
import { BOARDS } from './boards.js';
import Full from './Full.jsx';
import { C, Chart, Stats, Table, Tabs, useApp, xy, hbar } from './ui.jsx';
import { nf, compact } from './data.js';

const RANGES = { '1h': [12, 'x5min '], '1D': [24, 'h'], '1W': [7, 'd'], '1M': [30, 'd'], '3M': [13, 'w'], '1Y': [12, 'm'] };
const SCALE = { '1h': 0.05, '1D': 0.15, '1W': 0.4, '1M': 1, '3M': 1.8, '1Y': 3 };
/* A repeatable simulated series that ends on the printed value and moves by the printed change. */
export function seriesFor(name, end, change, range) {
  const n = RANGES[range][0], start = end / (1 + (change * SCALE[range]) / 100);
  let seed = [...(name + range)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 9973, 7);
  return Array.from({ length: n }, (_, i) => {
    seed = (seed * 73) % 9973;
    const wob = i === n - 1 || i === 0 ? 0 : (seed / 9973 - 0.5) * Math.abs(end - start) * 0.6;
    return +(start + ((end - start) * i) / (n - 1) + wob).toFixed(end < 100 ? 3 : 0);
  });
}

export function Card({ card, close }) {
  const { go } = useApp();
  const [tab, setTab] = useState('Data');
  const [range, setRange] = useState(card.range || '1M');
  const ref = useRef();
  useEffect(() => {
    setTab('Data'); setRange(card.range || '1M'); ref.current.focus();
    const key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, [card.id]);
  const sr = card.series;
  const data = sr ? seriesFor(card.id, sr.end, sr.change, range) : null;
  const fm = (v) => (Math.abs(v) >= 10000 ? compact(v) : nf(v, Math.abs(v) < 10 ? 2 : 1));
  const computed = data ? [`Over ${range} it moved from ${fm(data[0])} to ${fm(data.at(-1))} ${sr.unit}.`, `High ${fm(Math.max(...data))}, low ${fm(Math.min(...data))}, average ${fm(data.reduce((a, b) => a + b, 0) / data.length)}.`] : [];
  if (card.mix && !card.analysis.length) computed.push('See the breakdown under Data.');
  return (
    <div className="scrim center" onClick={close}>
      <section className="glass modal" role="dialog" aria-label={card.name} tabIndex={-1} ref={ref} onClick={(e) => e.stopPropagation()}>
        <header><div><small>SIMULATION</small><h3>{card.name}</h3><strong>{card.value}</strong></div><button className="icon" onClick={close} aria-label="Close">✕</button></header>
        <Tabs options={['Data', 'Analysis']} value={tab} onChange={setTab} />
        {sr && <Tabs options={card.tabs || ['1D', '1W', '1M', '3M', '1Y']} value={range} onChange={setRange} />}
        {tab === 'Data' ? (
          <>
            {data && <Chart height={220} option={xy(data.map((_, i) => `${RANGES[range][1]}-${data.length - 1 - i}`), [{ name: sr.unit, data, area: true, color: C.violet }])} />}
            {card.mix && <Chart height={220} option={hbar(card.mix.map((m) => m[0]), card.mix.map((m) => m[1]), C.cyan)} />}
            {card.mix && <p className="note">{card.mix.map((m) => `${m[0]} ${m[1]}`).join(' · ')}{card.mixUnit ? ` (${card.mixUnit})` : ''}</p>}
            {card.rows && <Table rows={card.rows} cols={[['Item', (r) => r[0]], ['Value', (r) => <b>{r[1]}</b>]]} />}
          </>
        ) : (
          <>
            <ul className="insights">{[...card.analysis, ...computed].map((t) => <li key={t}>{t}</li>)}</ul>
            {data && <Stats items={[['Change in period', `${nf((data.at(-1) / data[0] - 1) * 100, 2)}%`], ['Next point, if the trend holds', `${fm(data.at(-1) + (data.at(-1) - data[0]) / (data.length - 1))} ${sr.unit}`]]} />}
          </>
        )}
        {card.go && <button className="btn" onClick={() => { close(); go(card.go); }}>{card.go === 'opsmap' ? 'Open operations map' : 'Open dashboard page'}</button>}
        <p className="note">Figures come from your picture. History is simulated.</p>
      </section>
    </div>
  );
}

export const Hotspot = ({ card, size: [w, h], off, onClick, on }) => {
  const [x1, y1, x2, y2] = card.box;
  return <button className={`spot ${on ? 'on' : ''}`} aria-label={card.name} title={card.name} onClick={onClick} style={{ left: `${(x1 / w) * 100}%`, top: `${((y1 - off) / h) * 100}%`, width: `${((x2 - x1) / w) * 100}%`, height: `${((y2 - y1) / h) * 100}%` }} />;
};

/* Short motivational lines that change under each picture. */
const MOTIVES = {
  market: ['Know the market before you move.', 'Good data, calm decisions.', 'Plan today for tomorrow’s price.'],
  supply: ['On time, every time.', 'A strong chain has no weak link.', 'Plan ahead, deliver with confidence.'],
  maint: ['Care today, no breakdown tomorrow.', 'Fix small faults early.', 'Good maintenance keeps people safe.'],
  forecast: ['Look ahead, act early.', 'A forecast helps only when we act on it.', 'Stay one step ahead.'],
  health: ['Healthy assets, steady output.', 'Listen to the warning signs.', 'Prevent, then repair.'],
  water: ['Every drop saved counts.', 'Fix small leaks today, before they grow.', 'Reuse more, draw less.'],
  energy: ['Waste less, produce more.', 'A tuned boiler pays back every day.', 'Cleaner energy, stronger plant.'],
  oee: ['Small stops add up. Remove one today.', 'Quality first time, every time.', 'Better than yesterday.'],
  popt: ['Measure, adjust, improve.', 'Steady operation is safe operation.', 'Every kilowatt-hour matters.'],
  fin: ['Strong teams build strong results.', 'Control cost, protect value.', 'Growth comes from good daily decisions.'],
  hse: ['Safety first. Every person home safe.', 'If it is not safe, stop the job.', 'Report it today, prevent it tomorrow.'],
  sus: ['Protect today, power tomorrow.', 'Less waste, more future.', 'Small green steps make a big change.'],
  env: ['Clean air starts with every shift.', 'Protect the river, protect the future.', 'Measure it, then improve it.'],
  rel: ['Reliable equipment starts with good care.', 'Fix it before it fails.', 'Longer uptime, stronger results.'],
  perf: ['Peak performance is a team result.', 'Plan the work, then beat the plan.', 'Reliable today, ready for tomorrow.'],
};

export function Board({ id }) {
  const b = BOARDS[id], { running } = useApp();
  const [card, setCard] = useState(null);
  const [step, setStep] = useState(0);
  const cycle = b.cards.filter((c) => !c.time);
  useEffect(() => {
    if (!running || card) return undefined;
    const t = setInterval(() => setStep((n) => n + 1), 1700);
    return () => clearInterval(t);
  }, [running, card]);
  return (
    <>
      <Full ratio={b.size[0] / b.size[1]}>
      <div className="photo-scroll">
        <div className={`photo live ${running ? '' : 'paused'}`}>
          <img src={b.src} alt={b.title} />
          <svg className="flows soft" viewBox={`0 ${b.off} ${b.size[0]} ${b.size[1]}`} preserveAspectRatio="none" aria-hidden="true">
            {b.flows?.map(([col, d]) => <path key={d} d={d} stroke={col} />)}
            {b.rings?.map(([x, y, r], i) => <circle key={'g' + i} className="spin" cx={x} cy={y} r={r} style={{ strokeDasharray: `${r * 1.2} ${r * 5.09}`, animationDelay: `${i * -0.7}s` }} />)}
            {b.nodes?.map(([x, y], i) => <circle key={i} className="ripple" cx={x} cy={y} r="16" style={{ animationDelay: `${(i % 4) * 0.4}s` }} />)}
          </svg>
          {b.cards.map((c) => <Hotspot key={c.id} card={c} size={b.size} off={b.off} onClick={() => setCard(c)} on={running && !card && cycle[step % cycle.length] === c} />)}
        </div>
      </div>
      </Full>
      {MOTIVES[id] && <p className="motive"><span key={Math.floor(step / 3) % 3}>{MOTIVES[id][Math.floor(step / 3) % 3]}</span></p>}
      <div className="cardtabs" role="group" aria-label={`${b.title} data`}>{cycle.map((c) => <button key={c.id} onClick={() => setCard(c)}>{c.name}</button>)}</div>
      {card && <Card card={card} close={() => setCard(null)} />}
    </>
  );
}
