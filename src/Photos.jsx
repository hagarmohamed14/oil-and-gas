/* The supplied pictures with clickable areas on top. Coordinates are picture pixels. */
import React, { useEffect, useRef, useState } from 'react';
import overview from './assets/overview.jpg';
import offshore from './assets/offshore.jpg';
import onshore from './assets/onshore.jpg';
import flow from './assets/flow.jpg';
import map from './assets/map.jpg';
import Full from './Full.jsx';
import { Card, Hotspot } from './Board.jsx';
import { OVERVIEW_CARDS } from './boards.js';
import { C, Chart, Stats, useApp, xy } from './ui.jsx';
import { STAGES, END_USES } from './stages.js';
import { PRODUCT_PHOTOS, PRODUCT_PHOTO } from './products.js';
import { PETRO_PHOTOS } from './petro.js';

const Spot = ({ box: [x1, y1, x2, y2], size: [w, h], off = 0, label, onClick, on }) => (
  <button className={`spot ${on ? 'on' : ''}`} aria-label={label} title={label} onClick={onClick}
    style={{ left: `${(x1 / w) * 100}%`, top: `${((y1 - off) / h) * 100}%`, width: `${((x2 - x1) / w) * 100}%`, height: `${((y2 - y1) / h) * 100}%` }} />
);

export function OverviewPhoto() {
  const { open, go } = useApp();
  const [card, setCard] = useState(null);
  const S = [1672, 748];
  const show = (photo) => open({ type: 'photos', photo });
  return (
    <>
      <Full ratio={S[0] / S[1]}>
      <div className="photo-scroll">
        <div className="photo">
          <img src={overview} alt="Downstream operations view with the Egypt oil and gas network" />
          {OVERVIEW_CARDS.map((c) => <Hotspot key={c.id} card={c} size={S} off={104} onClick={() => setCard(c)} />)}
          <Spot label="Egypt oil and gas network: open the operations map" box={[1236, 230, 1655, 535]} size={S} off={104} onClick={() => go('opsmap')} />
          <button className="point map openmap" style={{ left: '77%', top: '54%' }} onClick={() => go('opsmap')}><i /><span>Open map</span></button>
          {[['offshore', 'Offshore production', 31, 40], ['onshore', 'Onshore production', 62, 58]].map(([id, label, x, y]) => (
            <button key={id} className={`point ${id}`} style={{ left: `${x}%`, top: `${y}%` }} onClick={() => show(id)}>
              <i /><span>{label}</span>
            </button>
          ))}
        </div>
      </div>
      </Full>
      <div className="cardtabs" role="group" aria-label="Overview data">
        <button className="strong" onClick={() => go('opsmap')}>Open map</button>
        {OVERVIEW_CARDS.map((c) => <button key={c.id} onClick={() => setCard(c)}>{c.name}</button>)}
      </div>
      {card && <Card card={card} close={() => setCard(null)} />}
    </>
  );
}

const FLOW_PRODUCTS = ['Fuels', 'LPG', 'Petrochemicals', 'Bitumen', 'Lubricants'].flatMap((n, i) => { const y = 381 + i * 69; return [[n, [441, y, 773, y + 62]], [n, [817, y, 1315, y + 62]]]; });

/* [name, text, facility or view it opens, areas] */
const MAP_PLACES = [
  ['Offshore platforms', 'Offshore production in the Mediterranean, sent ashore by subsea line.', 'OFF', [[423, 42, 533, 87], [345, 30, 420, 112]]],
  ['Western Desert fields', 'Onshore oil fields feeding the oil pipeline network.', 'FLD', [[184, 214, 312, 257], [105, 150, 250, 262], [112, 265, 210, 375]]],
  ['Delta producing areas', 'Producing areas in the Nile Delta.', 'FLD', [[647, 157, 783, 198], [585, 165, 665, 235]]],
  ['Sinai gas fields', 'Gas fields connected by gas pipeline.', 'GAS', [[932, 181, 1036, 222], [885, 210, 990, 258]]],
  ['Refineries', 'Crude is refined into fuels and feedstock.', 'REF', [[698, 323, 807, 356], [610, 305, 745, 395]]],
  ['Gas processing plants', 'Raw gas is treated to sales specification.', 'GAS', [[1002, 375, 1112, 433], [915, 390, 1060, 485]]],
  ['Petrochemical plants', 'Gas and refinery feed become chemicals.', 'PET', [[727, 501, 861, 545]]],
  ['Product transport by truck', 'Road tankers carry products where there is no pipeline.', 'supply', [[349, 425, 462, 484]]],
  ['Export terminal', 'Cargoes load here for export by tanker.', 'EXP', [[1076, 562, 1188, 608], [985, 555, 1185, 665]]],
  ['Storage terminals', 'Tank farms hold crude and products.', 'STO', [[807, 710, 921, 756], [620, 660, 805, 790]]],
  ['Oil production', 'Figure printed in the map picture. Open Production for the dashboard values.', 'production', [[17, 856, 328, 973]]],
  ['Gas production', 'Figure printed in the map picture. Open Production for the dashboard values.', 'production', [[346, 856, 615, 973]]],
  ['Storage capacity', 'Figure printed in the map picture. Open Supply Chain for tank levels.', 'supply', [[633, 856, 897, 973]]],
  ['Products by truck', 'Figure printed in the map picture. Open Supply Chain for shipments.', 'supply', [[914, 856, 1237, 973]]],
];

/* Moving flows on the Egypt map, in map.jpg pixels. */
const MO = '#FFC46B', MG = '#8FE3FF', MP = '#E3B5FF';
const MAP_FLOWS = [
  [MO, 'M170,255 L232,281 L368,310 L385,325 L480,412 L560,425 L600,480 L605,520 L688,655 L740,668'], [MO, 'M213,188 L345,200 L478,190 L580,196'], [MO, 'M580,232 L478,262 L410,290 L372,312'],
  [MG, 'M415,97 C470,120 530,80 590,85 S660,105 685,120 L780,102'], [MG, 'M685,120 L680,225 L742,243 L815,230 L815,182'], [MG, 'M815,230 L925,260 L985,275 L1033,268'], [MG, 'M985,275 L962,362 L920,438 L940,470 L1000,495 L1100,517'], [MG, 'M1100,517 Q1150,560 1228,622 Q1235,680 1185,700 Q1195,725 1215,750'],
  [MP, 'M742,250 L740,285 L722,305'], [MP, 'M610,385 L562,428 L560,470'], [MP, 'M745,383 L770,395 L770,455 L880,475 L915,440'], [MP, 'M880,475 L882,575 L985,597'], [MP, 'M998,632 L930,645 L850,690 L808,692'],
];
const TRUCK_ROUTE = MAP_FLOWS[0][1];

const OtherButton = ({ onClick }) => <button className="point map other" style={{ left: '5%', top: '58%' }} onClick={onClick}><i /><span>Other products</span></button>;

/* The process picture on the Production page. */
export function ProcessPhoto({ stage, product, onStage, onProduct }) {
  const p = PHOTOS.flow;
  const { running } = useApp();
  return (
    <Full ratio={p.size[0] / p.size[1]}>
    <div className="photo-scroll">
      <div className={`photo live ${running ? '' : 'paused'}`}>
        <img src={p.src} alt="Downstream process from refined feed to products and end uses" />
        {Object.entries(p.stages).flatMap(([sid, list]) => list.map((b) => <Spot key={sid} label={STAGES.find((s) => s[0] === sid)[1]} box={b} size={p.size} on={!product && stage === sid} onClick={() => onStage(sid)} />))}
        {p.products.map(([name, b], i) => <Spot key={name + i} label={name} box={b} size={p.size} on={product === name} onClick={() => onProduct(name)} />)}
        <OtherButton onClick={() => onProduct('Other')} />
        <svg className="flows soft" viewBox={`0 0 ${p.size[0]} ${p.size[1]}`} preserveAspectRatio="none" aria-hidden="true">
          {p.flows.map(([color, d]) => <path key={d} d={d} stroke={color} />)}
        </svg>
      </div>
    </div>
    </Full>
  );
}

/* Temperature range printed in a step's text, turned into a simulated trend inside that range. */
function Related({ name, text }) {
  const t = text.match(/(\d+) to (\d+) °C/);
  const pr = text.match(/(\d+) to (\d+) bar/);
  const [lo, hi] = t ? [+t[1], +t[2]] : [70, 96];
  const data = Array.from({ length: 24 }, (_, i) => Math.round((lo + hi) / 2 + Math.sin(i / 2.3 + name.length) * (hi - lo) * 0.22 + Math.sin(i * 1.7) * (hi - lo) * 0.08));
  return (
    <>
      <Stats items={[[t ? 'Temperature now' : 'Activity index', t ? `${data[23]} °C` : `${data[23]} of 100`], ...(t ? [['Printed range', `${lo} to ${hi} °C`]] : []), ...(pr ? [['Pressure range', `${pr[1]} to ${pr[2]} bar`]] : []), ['State', 'Inside range', 'up']]} />
      <p className="note">Last 24 hours, simulated</p>
      <Chart height={150} option={xy(data.map((_, i) => `-${23 - i}h`), [{ name: t ? '°C' : 'Index', data, area: true, color: C.violet }])} />
    </>
  );
}

/* Every supplied petrochemical picture, one under the other, animated and clickable. */
export function PetroAll() {
  const { running } = useApp();
  const [pick, setPick] = useState(null); // [picture key, place name]
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!running || pick) return undefined;
    const t = setInterval(() => setTick((n) => n + 1), 1800);
    return () => clearInterval(t);
  }, [running, pick]);
  const list = petroList();
  const chosen = pick && list.find((q) => q[0] === pick[0])[1].places.find((x) => x[0] === pick[1]);
  return (
    <div className="petroall">
      {list.map(([key, q]) => (
        <section key={key} id={`petro-${key}`}>
          <h4>{q.title}</h4>
          <Full ratio={q.size[0] / q.size[1]}>
            <div className="photo-scroll">
              <div className={`photo live ${running ? '' : 'paused'}`}>
                <img src={q.src} alt={q.title} />
                <svg className="flows soft" viewBox={`0 ${q.off} ${q.size[0]} ${q.size[1]}`} preserveAspectRatio="none" aria-hidden="true">{q.flows.map(([color, d]) => <path key={d} d={d} stroke={color} />)}</svg>
                {q.places.flatMap(([name, , , areas]) => areas.map((b, i) => <Spot key={name + i} label={name} box={b} size={q.size} off={q.off} on={pick ? pick[0] === key && pick[1] === name : q.seq && q.seq[tick % q.seq.length] === name} onClick={() => setPick([key, name])} />))}
              </div>
            </div>
          </Full>
        </section>
      ))}
      {chosen && <Info title={chosen[0]} close={() => setPick(null)}><p>{chosen[1]}</p><Related key={chosen[0]} name={chosen[0]} text={chosen[1]} /></Info>}
    </div>
  );
}
const petroList = () => {
  const p = PETRO_PHOTOS;
  return [['petro1', p.petro1], ['flow', p.petro1.strip], ['petro2', p.petro2], ['petro3', p.petro3], ['units', p.petro3.strip], ['petro4', p.petro4]];
};

/* Floating glass panel with the details of whatever was clicked. */
const Info = ({ title, close, children }) => (
  <aside className="glass infobox" aria-live="polite">
    <header><div><small>SIMULATION</small><h3>{title}</h3></div><button className="icon" onClick={close} aria-label="Close details">✕</button></header>
    {children}
  </aside>
);

/* The number cards printed at the top of the offshore and onshore pictures (84 rows offset, as the other areas). */
const kpi = (id, name, [x1, y1, x2, y2], value, end, change, unit) => ({ id, name, value, box: [x1, y1 + 84, x2, y2 + 84], series: { end, change, unit }, rows: [['Change', `+${change}%`]], analysis: [`${name} is up ${change}% in this simulated view.`] });

/* Stage areas per picture: stage id -> list of boxes. */
const steps = (xs, y1, y2, half) => xs.map((x) => [x - half, y1, x + half, y2]);
const icons = (xs) => xs.map((x) => [x - 45, 120, x + 45, 205]);
const PHOTOS = {
  offshore: {
    title: 'Offshore production', src: offshore, size: [1344, 672], off: 84, stages: (() => {
      const o = icons([473, 585, 684, 776, 874]), s = steps([102, 269, 433, 600, 755, 891], 615, 725, 68);
      return {
        feed: [[46, 300, 158, 344], [30, 350, 165, 505], s[0]], sep: [[225, 246, 396, 290], [205, 300, 395, 480], o[0], s[1]], conv: [[480, 237, 597, 280], [455, 290, 660, 450], o[1], s[2]],
        treat: [[689, 243, 793, 298], [675, 310, 830, 430], o[2], s[3]], blend: [[874, 243, 977, 285], [850, 295, 1005, 400], o[3], s[4]], dist: [[1122, 224, 1199, 263], [1010, 265, 1250, 360], [1181, 433, 1303, 478], [940, 450, 1205, 575], o[4], s[5]],
      };
    })(),
    flowOff: 0,
    flows: [['#8FE3FF', 'M95,385 C60,390 30,377 20,362'], ['#8FE3FF', 'M95,388 L207,358'], ['#8FE3FF', 'M400,315 L505,358'], ['#8FE3FF', 'M646,300 L712,326'], ['#8FE3FF', 'M800,276 L880,298'], ['#8FE3FF', 'M1010,268 L1058,262'], ['#8FE3FF', 'M1248,244 Q1296,254 1293,286 Q1292,312 1258,318 L1152,338 Q1123,345 1122,378']],
    kpis: [
      kpi('of-prod', 'Offshore total production', [13, 12, 206, 120], '95.8 KBD', 95.8, 2.5, 'KBD'), kpi('of-yield', 'Offshore product yield', [219, 12, 399, 120], '96.3%', 96.3, 0.8, '%'),
      kpi('of-store', 'Offshore storage capacity', [950, 12, 1149, 120], '420 K m³', 420, 1.2, 'K m³'), kpi('of-exp', 'Offshore export share', [1162, 12, 1332, 120], '72%', 72, 1.5, '%'),
    ],
    products: [[975, 1043], [1045, 1112], [1113, 1165], [1168, 1262], [1266, 1332]].map(([a, b], i) => [['Fuels', 'Fuels', 'LPG', 'Petrochemicals', 'Other'][i], [a, 640, b, 730]]),
  },
  onshore: {
    title: 'Onshore production', src: onshore, size: [1344, 672], off: 84, stages: (() => {
      const o = icons([499, 620, 736, 851]), s = steps([101, 271, 443, 615, 789], 610, 722, 75);
      return {
        feed: [[27, 301, 157, 347], [20, 370, 165, 470], s[0]], sep: [[231, 236, 410, 283], [175, 290, 440, 540], o[0], s[1]], treat: [[529, 237, 657, 300], [470, 310, 735, 500], o[1], s[2]],
        blend: [[786, 249, 903, 297], [755, 310, 965, 440], o[2], s[3]], dist: [[1068, 224, 1201, 270], [1000, 275, 1270, 380], [1157, 438, 1290, 485], [940, 490, 1270, 590], o[3], s[4]],
      };
    })(),
    flowOff: 0,
    flows: [['#8FE3FF', 'M28,325 L98,352 L172,352'], ['#8FE3FF', 'M420,318 L508,336'], ['#8FE3FF', 'M678,326 L747,312'], ['#8FE3FF', 'M900,283 L975,287'], ['#8FE3FF', 'M978,292 L1226,328 Q1258,333 1234,345 L1162,362 Q1139,370 1138,398'], ['#FFC46B', 'M560,490 L720,445 L1000,362']],
    kpis: [
      kpi('on-prod', 'Onshore total production', [13, 9, 215, 124], '120.5 KBD', 120.5, 3.1, 'KBD'), kpi('on-yield', 'Onshore product yield', [231, 9, 425, 124], '97.1%', 97.1, 0.5, '%'),
      kpi('on-temp', 'Onshore plant temperature', [936, 9, 1128, 124], '68 °C', 68, 0.3, '°C'), kpi('on-eff', 'Onshore plant efficiency', [1143, 9, 1332, 124], '96.8%', 96.8, 0.7, '%'),
    ],
    products: [[905, 985], [997, 1072], [1082, 1160], [1165, 1242], [1250, 1325]].map(([a, b], i) => [['Fuels', 'Fuels', 'Petrochemicals', 'LPG', 'Other'][i], [a, 645, b, 730]]),
  },
  flow: {
    title: 'Process flow and products', src: flow, size: [1344, 756], stages: Object.fromEntries([['feed', 41, 233], ['sep', 278, 440], ['conv', 489, 665], ['treat', 703, 868], ['blend', 911, 1075], ['dist', 1125, 1308]].map(([id, a, b]) => [id, [[a, 206, b, 304]]])),
    products: FLOW_PRODUCTS,
    flows: [...[[236, 276], [444, 488], [668, 702], [874, 910], [1083, 1123]].map(([a, b]) => ['#8FB4FF', `M${a},263 L${b},263`]),
      ...[411, 480, 549, 618, 689].flatMap((y) => [['#8FE3FF', `M255,569 C370,569 320,${y} 440,${y}`], ['#B9A6FF', `M778,${y} L814,${y}`]])],
  },
  map: {
    title: 'Egypt infrastructure map', src: map, size: [1306, 987], off: 9, stages: {}, products: [], places: MAP_PLACES, flows: MAP_FLOWS, flowOff: 0,
  },
  ...PRODUCT_PHOTOS,
  ...PETRO_PHOTOS,
};

export default function PhotoViewer({ start, close }) {
  const { go, open, running } = useApp();
  const [id, setId] = useState(start);
  const [pick, setPick] = useState(null); // {stage} or {product}
  const box = useRef();
  const [card, setCard] = useState(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!running || pick || card) return undefined;
    const t = setInterval(() => setTick((n) => n + 1), 1600);
    return () => clearInterval(t);
  }, [running, pick, card]);
  useEffect(() => { box.current.focus(); }, []);
  const p = PHOTOS[id], S = p.size;
  const show = (next) => { setId(next); setPick(null); box.current.scrollTop = 0; };
  const chooseProduct = (name) => (PRODUCT_PHOTO[name] ? show(PRODUCT_PHOTO[name]) : setPick({ product: name }));
  const tabs = Object.entries(PHOTOS).filter(([k, v]) => (!!v.product === !!p.product || (p.product && k === 'flow')) && (!v.group || k === 'petro1'));
  const lit = p.kpis && !pick && !card && running ? Object.keys(p.stages)[tick % Object.keys(p.stages).length] : null;
  const places = [...(p.places || []), ...(p.strip?.places || [])];
  const find = (name) => places.find((x) => x[0] === name);
  const place = pick?.place && find(pick.place);
  const stage = pick?.stage && STAGES.find((s) => s[0] === pick.stage);
  const product = pick?.product && END_USES.find((u) => u[0] === pick.product);
  return (
    <div className="viewer" role="dialog" aria-label={p.title} tabIndex={-1} ref={box}>
      <header>
        <h2>{p.group ? 'Petrochemicals' : p.title}</h2>
        <div className="seg">{tabs.map(([k, v]) => <button key={k} aria-pressed={k === id || (!!p.group && v.group === p.group)} onClick={() => show(k)}>{v.group ? 'Petrochemicals' : v.title}</button>)}</div>
        <span className="simchip">SIMULATION</span>
        <button className="icon" onClick={close} aria-label="Close">✕</button>
      </header>
      {p.group && <div className="seg sub">{petroList().map(([k, q], i) => <button key={k} onClick={() => document.getElementById(`petro-${k}`)?.scrollIntoView({ behavior: 'smooth' })}>{i + 1}. {q.title}</button>)}</div>}
      {p.group ? <PetroAll /> : (
      <div className="viewer-body">
        <div className="photo-scroll">
          {(() => {
            const q = p, Q = q.size;
            return (
              <div className={`photo zoom live ${running ? '' : 'paused'}`} key={id} style={{ maxWidth: `calc((100vh - 70px) * ${S[0] / S[1]})` }}>
                <img src={q.src} alt={q.title} />
                {Object.entries(q.stages || {}).flatMap(([sid, list]) => list.map((b, i) => <Spot key={sid + i} label={STAGES.find((s) => s[0] === sid)[1]} box={b} size={Q} off={q.off} on={pick?.stage === sid || lit === sid} onClick={() => setPick({ stage: sid })} />))}
                {(q.products || []).map(([name, b], i) => <Spot key={name + i} label={name} box={b} size={Q} off={q.off} on={pick?.product === name} onClick={() => chooseProduct(name)} />)}
                {id === 'flow' && <OtherButton onClick={() => show('other')} />}
                {q.kpis?.map((c) => <Spot key={c.id} label={c.name} box={c.box} size={Q} off={q.off} onClick={() => { setPick(null); setCard(c); }} />)}
                {q.flows && (
                  <svg className="flows" viewBox={`0 ${q.flowOff ?? q.off ?? 0} ${Q[0]} ${Q[1]}`} preserveAspectRatio="none" aria-hidden="true">
                    {q.flows.map(([color, d]) => <path key={d} d={d} stroke={color} />)}
                    {running && q.kpis && q.flows.map(([color, d], i) => <circle key={'m' + i} r="6" fill="#fff" style={{ filter: `drop-shadow(0 0 6px ${color})` }}><animateMotion dur={`${i === q.flows.length - 1 ? 5 : 2.2}s`} begin={`-${i * 0.4}s`} repeatCount="indefinite" path={d} /></circle>)}
                    {running && id === 'map' && [0, 3, 6].map((t) => <circle key={t} r="7" fill="#fff"><animateMotion dur="9s" begin={`-${t}s`} repeatCount="indefinite" path={TRUCK_ROUTE} /></circle>)}
                  </svg>
                )}
                {q.places?.flatMap(([name, , link, areas]) => areas.map((b, i) => <Spot key={name + i} label={name} box={b} size={Q} off={q.off} on={pick?.place === name} onClick={() => (link?.startsWith('photo:') ? show(link.slice(6)) : setPick({ place: name }))} />))}
              </div>
            );
          })()}
          {p.kpis && (
            <div className="cardtabs" role="group" aria-label={`${p.title} data`}>
              {Object.keys(p.stages).map((sid) => <button key={sid} onClick={() => setPick({ stage: sid })}>{STAGES.find((s) => s[0] === sid)[1]}</button>)}
              {p.kpis.map((c) => <button key={c.id} onClick={() => { setPick(null); setCard(c); }}>{c.name.replace(/^O\w+ /, '')}</button>)}
            </div>
          )}
        </div>
        {card && <Card card={card} close={() => setCard(null)} />}
        {pick && (
          <Info title={stage?.[1] || product?.[0] || place?.[0] || pick.product} close={() => setPick(null)}>
            {stage && <><p>{stage[3]}</p><Stats items={stage[4].map(([k, v, u]) => [k, `${v === 1 ? '165,000' : v} ${u}`])} /><Related key={stage[0]} name={stage[1]} text={stage[3]} /></>}
            {product && <><p>{product[1]}</p><Stats items={[['End uses', product[2]]]} /><Related key={product[0]} name={product[0]} text={product[1]} /></>}
            {place && <><p>{place[1]}</p><Related key={place[0]} name={place[0]} text={place[1]} />{place[2] && <button className="btn" onClick={() => (place[2].length === 3 ? open({ type: 'facility', id: place[2] }) : go(place[2]))}>{place[2].length === 3 ? 'Open facility details' : 'Open dashboard page'}</button>}{place[0] === 'Petrochemical plants' && <button className="btn ghost" onClick={() => show('petro1')}>Petrochemical pictures</button>}</>}
          </Info>
        )}
        {id === 'map' && !pick && <button className="btn mapgo" onClick={() => go('opsmap')}>Open interactive operations map</button>}
      </div>
      )}
    </div>
  );
}
