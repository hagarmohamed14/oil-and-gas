/* "What if" simulators under the four pictures. Every result is simulated from the picture's figures. */
import React, { useEffect, useState } from 'react';
import { C, Chart, Stats, Tabs, useApp, xy } from './ui.jsx';
import { nf } from './data.js';

const STRATEGY = { Balanced: [2.3, -3.1, -4.6], 'Max throughput': [4.5, 1.8, 0.9], 'Energy saving': [-1.2, -6.4, -5.8] };

/* sliders: [key, label, min, max, step, start, unit]. run(v) returns { stats, line: [name, value at full effect], note } */
const SIMS = {
  water: {
    sliders: [['demand', 'Water demand change', -20, 30, 1, 0, '%'], ['reuse', 'Recycling rate', 10, 50, 1, 25, '%'], ['leak', 'Leak loss', 0, 10, 0.5, 1, '%']],
    run: (v) => {
      const use = 2450 * (1 + v.demand / 100), reused = (use * v.reuse) / 100, lost = (use * v.leak) / 100, fresh = use - reused + lost;
      return { stats: [['Consumption', `${nf(use)} m³/d`], ['Recycled', `${nf(reused)} m³/d`], ['Lost to leaks', `${nf(lost)} m³/d`], ['Fresh water needed', `${nf(fresh)} m³/d`]], line: ['Fresh water, m³/h', fresh / 24],
        note: fresh > 3000 ? 'Shortage: fresh water need is above the 3,000 m³/day source. Raise recycling or cut demand.' : `The 3,000 m³/day source covers this, with ${nf(3000 - fresh)} m³/day spare.`, bad: fresh > 3000 };
    },
  },
  env: {
    sliders: [['load', 'Plant load change', -20, 20, 1, 0, '%'], ['filter', 'Stack filter efficiency', 60, 99, 1, 90, '%'], ['treat', 'Water treatment level', 60, 100, 1, 90, '%']],
    run: (v) => {
      const load = 1 + v.load / 100, air = (load * (100 - v.filter)) / 10, wat = 1 + (90 - v.treat) / 25;
      const pm = 12 * air, so2 = 9 * air, cod = 28 * load * wat, co2 = 12450 * load;
      const over = [pm > 35 && 'PM2.5', so2 > 40 && 'SO₂', cod > 80 && 'COD'].filter(Boolean);
      return { stats: [['PM2.5', `${nf(pm, 1)} µg/m³`], ['SO₂', `${nf(so2, 1)} ppb`], ['Water COD', `${nf(cod)} mg/L`], ['Carbon footprint', `${nf(co2)} tCO₂e`]], line: ['PM2.5, µg/m³', pm],
        note: over.length ? `Over the example limit for ${over.join(', ')}. Cut load or improve filtering and treatment.` : 'Within the example limits (PM2.5 35, SO₂ 40, COD 80).', bad: over.length > 0 };
    },
  },
  energy: {
    sliders: [['load', 'Plant load change', -20, 20, 1, 0, '%'], ['solar', 'Solar share', 5, 40, 1, 18, '%'], ['tune', 'Boiler tuning saving', 0, 8, 0.5, 0, '%']],
    run: (v) => {
      const mwh = 4850 * (1 + v.load / 100) * (1 - v.tune / 100), rest = (100 - v.solar) / 82;
      const share = { grid: 32 * rest, gas: 38 * rest, diesel: 12 * rest, solar: v.solar };
      const co2 = (m, x) => (m * (x.grid * 0.45 + x.gas * 0.2 + x.diesel * 0.27)) / 100;
      const price = (x) => x.grid * 90 + x.gas * 60 + x.diesel * 190 + x.solar * 35;
      const base = { grid: 32, gas: 38, diesel: 12, solar: 18 };
      const cost = 1.24 * (mwh / 4850) * (price(share) / price(base)), dco2 = (co2(mwh, share) / co2(4850, base) - 1) * 100;
      return { stats: [['Consumption', `${nf(mwh)} MWh/d`], ['Energy cost', `$${nf(cost, 2)}M/d`], ['CO₂ change', `${dco2 > 0 ? '+' : ''}${nf(dco2, 1)}%`], ['Yearly saving', `$${nf((1.24 - cost) * 365, 1)}M`]], line: ['Load, MW', mwh / 24],
        note: mwh > 5200 ? 'Above the 5,200 MWh peak shown in the picture. Shed or shift load.' : cost <= 1.2401 ? 'This mix costs the same or less than today.' : 'This mix costs more than today.', bad: mwh > 5200 };
    },
  },
  oee: {
    sliders: [['a', 'Availability', 80, 100, 0.1, 95.1, '%'], ['p', 'Performance', 80, 100, 0.1, 94.3, '%'], ['q', 'Quality', 90, 100, 0.1, 97.8, '%']],
    run: (v) => {
      const o = (v.a * v.p * v.q) / 10000, base = (95.1 * 94.3 * 97.8) / 10000, rate = 12500 * (o / base);
      return { stats: [['OEE = A × P × Q', `${nf(o, 1)}%`], ['Production', `${nf(rate)} bbl/d`], ['Change from today', `${nf(rate - 12500)} bbl/d`], ['Value per day, at $78/bbl', `$${nf(((rate - 12500) * 78) / 1000)}k`]], line: ['OEE, %', o],
        note: o >= 90 ? 'On target (90% or more).' : `Below the 90% target by ${nf(90 - o, 1)} points.`, bad: o < 90 };
    },
  },
  popt: {
    sliders: [['load', 'Plant load', 80, 105, 1, 100, '%']], strategy: true,
    run: (v) => {
      const [t, e, cst] = v.on === 'ON' ? STRATEGY[v.strategy] : [0, 0, 0];
      const thr = ((12800 / 1.023) * v.load * (1 + t / 100)) / 100, kwh = ((8.7 / 0.969) * (1 + e / 100)) * (1 + Math.max(0, v.load - 100) / 100);
      const cost = (1.18 / 0.954) * (1 + cst / 100) * (0.4 + (0.6 * v.load) / 100);
      return { stats: [['Throughput', `${nf(thr)} bbl/d`], ['Energy per barrel', `${nf(kwh, 2)} kWh`], ['Operating cost', `$${nf(cost, 2)}M/d`], ['Cost per barrel', `$${nf((cost * 1e6) / thr, 1)}`]], line: ['Throughput, bbl/h', thr / 24],
        note: v.load > 100 ? 'Running above design load. Energy per barrel and wear rise.' : v.on === 'ON' ? `Engine on, ${v.strategy.toLowerCase()} strategy.` : 'Engine off. No optimisation is applied.', bad: v.load > 100 };
    },
  },
};

export default function Sim({ id }) {
  const cfg = SIMS[id], { running } = useApp();
  const start = () => ({ ...Object.fromEntries(cfg.sliders.map((s) => [s[0], s[5]])), ...(cfg.strategy ? { on: 'ON', strategy: 'Balanced' } : {}) });
  const [v, setV] = useState(start);
  const [hour, setHour] = useState(24);
  const [play, setPlay] = useState(false);
  useEffect(() => {
    if (!play || !running) return undefined;
    const t = setInterval(() => setHour((h) => Math.min(24, h + 1)), 300);
    return () => clearInterval(t);
  }, [play, running]);
  useEffect(() => { if (hour >= 24) setPlay(false); }, [hour]);
  const r = cfg.run(v);
  /* The change from today ramps in over the first six hours, with a small repeating ripple. */
  const now = cfg.run(start()).line[1];
  const data = Array.from({ length: 24 }, (_, h) => (h < hour ? +((now + (r.line[1] - now) * Math.min(1, h / 6)) * (1 + 0.012 * Math.sin(h * 1.3))).toFixed(1) : null));
  return (
    <div className="simbox">
      <div className="simctl">
        {cfg.strategy && <><label>Optimization engine</label><Tabs options={['ON', 'OFF']} value={v.on} onChange={(on) => setV({ ...v, on })} /><Tabs options={Object.keys(STRATEGY)} value={v.strategy} onChange={(strategy) => setV({ ...v, strategy, on: 'ON' })} /></>}
        {cfg.sliders.map(([key, label, min, max, step, , unit]) => (
          <label key={key}><span>{label}<b>{v[key]}{unit}</b></span><input type="range" min={min} max={max} step={step} value={v[key]} onChange={(e) => setV({ ...v, [key]: +e.target.value })} /></label>
        ))}
        <div className="chips">
          <button onClick={() => { setHour(1); setPlay(true); }}>▶ Run 24 hours</button>
          <button onClick={() => { setV(start()); setPlay(false); setHour(24); }}>Reset</button>
        </div>
      </div>
      <div className="simout">
        <Stats items={r.stats} />
        <p className={`callout ${r.bad ? 'warn' : ''}`}>{r.note}</p>
        <p className="note">{play ? `Running: hour ${hour} of 24` : 'Hour by hour, next 24 hours'} · {r.line[0]}</p>
        <Chart height={220} option={{ ...xy(data.map((_, h) => `${String(h).padStart(2, '0')}:00`), [{ name: r.line[0], data, area: true, color: r.bad ? C.warn : C.cyan }]), animationDurationUpdate: 250 }} />
      </div>
    </div>
  );
}
