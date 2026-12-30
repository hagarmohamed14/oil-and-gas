import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Ctx, Sect, ReportSet } from './ui.jsx';
import { FACILITIES, EQUIPMENT, ALERTS, INCIDENTS, facility } from './data.js';
import { Icon } from './icons.jsx';
import Drawer from './Drawer.jsx';
import PhotoViewer from './Photos.jsx';
import { NAV, TABS } from './nav.js';
import schneider from './assets/schneider.png';
import aveva from './assets/aveva.png';
import backdrop from './assets/overview.jpg';

const RANGES = [{ label: '7D', days: 7 }, { label: '30D', days: 30 }, { label: '90D', days: 90 }, { label: '12M', days: 365 }];
const fromHash = () => (TABS.some((t) => t.id === location.hash.slice(1)) ? location.hash.slice(1) : 'overview');

export default function App() {
  const [view, setView] = useState(fromHash);
  const [fac, setFac] = useState('ALL');
  const [range, setRange] = useState(RANGES[1]); // 30-day window; the date buttons were removed on request
  const [running, setRunning] = useState(() => !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const [panel, open] = useState(null);
  const [menu, setMenu] = useState(null); // 'bell' | 'user' | 'search'
  const [query, setQuery] = useState('');
  const [acked, setAcked] = useState([]);
  const [now, setNow] = useState(new Date());
  const top = useRef();

  useEffect(() => { const id = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(id); }, []);
  useEffect(() => {
    const onHash = () => setView(fromHash());
    const onKey = (e) => { if (e.key === 'Escape') { setMenu(null); open(null); } };
    const outside = (e) => { if (!e.target.closest('[data-menu]')) setMenu(null); };
    window.addEventListener('hashchange', onHash); window.addEventListener('keydown', onKey); window.addEventListener('pointerdown', outside);
    return () => { window.removeEventListener('hashchange', onHash); window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', outside); };
  }, []);

  const go = (id) => { setView(id); setMenu(null); open(null); try { history.replaceState(null, '', '#' + id); } catch { /* preview frames */ } window.scrollTo(0, 0); };
  const current = TABS.find((t) => t.id === view);
  const View = current.View;
  const unread = ALERTS.filter((a) => a.level !== 'Info' && !acked.includes(a.id)).length;
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const hit = (s) => s.toLowerCase().includes(q);
    return [
      ...TABS.filter((t) => hit(t.main.label + ' ' + t.label)).map((t) => ({ kind: 'View', label: `${t.main.label}: ${t.label}`, run: () => go(t.id) })),
      ...FACILITIES.filter((f) => hit(f.name + ' ' + f.type)).map((f) => ({ kind: 'Facility', label: f.name, run: () => open({ type: 'facility', id: f.id }) })),
      ...EQUIPMENT.filter((e) => hit(e.id + ' ' + e.name)).map((e) => ({ kind: 'Equipment', label: `${e.id} ${e.name}`, run: () => open({ type: 'equipment', id: e.id }) })),
      ...ALERTS.filter((a) => hit(a.title)).map((a) => ({ kind: 'Alert', label: a.title, run: () => open({ type: 'alert', alert: a }) })),
      ...INCIDENTS.filter((i) => hit(i.id)).map((i) => ({ kind: 'Incident', label: `${i.id} ${i.title}`, run: () => open({ type: 'incident', incident: i }) })),
    ].slice(0, 8);
  }, [query]);
  const pick = (r) => { setMenu(null); setQuery(''); r.run(); };
  const ctx = { fac, setFac, range, open, running, go, acked, ack: (id) => setAcked((a) => [...a, id]) };

  return (
    <Ctx.Provider value={ctx}>
      <div className="backdrop" style={{ backgroundImage: `url(${backdrop})` }} aria-hidden="true" />
      <header className="top" ref={top}>
        <div className="toprow">
        <div className="brand">
          <Icon name="flame" size={34} />
          <div><b>OIL &amp; GAS</b><span>Enterprise intelligence</span></div>
        </div>
        <div className="logos"><img src={schneider} alt="Schneider Electric" /><img className="aveva" src={aveva} alt="AVEVA" /></div>
        <div className="search" data-menu>
          <Icon name="search" size={15} />
          <input id="global-search" type="search" placeholder="Search assets, equipment, views" value={query} aria-label="Global search"
            onChange={(e) => { setQuery(e.target.value); setMenu('search'); }} onFocus={() => setMenu('search')}
            onKeyDown={(e) => e.key === 'Enter' && results[0] && pick(results[0])} />
          {menu === 'search' && query && (
            <div className="pop">
              {results.map((r) => <button key={r.kind + r.label} onClick={() => pick(r)}><em>{r.kind}</em>{r.label}</button>)}
              {!results.length && <p className="empty">Nothing matches. Try a tag such as P-201.</p>}
            </div>
          )}
        </div>
        <select id="facility" value={fac} onChange={(e) => setFac(e.target.value)} aria-label="Facility">
          <option value="ALL">All facilities</option>
          {FACILITIES.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
        </select>
        <div className="clock"><b>{now.toLocaleTimeString('en-GB')}</b><span>{now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span></div>
        <button className={`sim ${running ? '' : 'off'}`} onClick={() => setRunning(!running)} title="Pause or resume the simulated sensor feed">
          <i /><span><b>SIMULATION</b><em>{running ? 'Feed running' : 'Feed paused'}</em></span>
        </button>
        <div className="rel" data-menu>
          <button className="icon" aria-label={`Notifications, ${unread} open`} onClick={() => setMenu(menu === 'bell' ? null : 'bell')}><Icon name="bell" />{unread > 0 && <sup>{unread}</sup>}</button>
          {menu === 'bell' && (
            <div className="pop right">
              {ALERTS.map((a) => <button key={a.id} onClick={() => { setMenu(null); open({ type: 'alert', alert: a }); }}><em className={a.level === 'Critical' ? 'down' : ''}>{acked.includes(a.id) ? 'Seen' : a.level}</em>{a.title}</button>)}
            </div>
          )}
        </div>
        <div className="rel" data-menu>
          <button className="icon" aria-label="User profile" onClick={() => setMenu(menu === 'user' ? null : 'user')}><Icon name="user" /></button>
          {menu === 'user' && (
            <div className="pop right">
              <p><b>Demo executive</b><br />Operations director, sample profile</p>
              <button onClick={() => { setMenu(null); open({ type: 'sources' }); }}>Data sources and integrations</button>
              <button onClick={() => { setRunning(!running); setMenu(null); }}>{running ? 'Pause' : 'Resume'} simulation and motion</button>
              <button onClick={() => { setFac('ALL'); setRange(RANGES[1]); setMenu(null); }}>Reset filters</button>
            </div>
          )}
        </div>
        </div>
        <nav className="subbar" aria-label={`${current.main.label} sections`}>
          {current.main.tabs.map((t) => <button key={t.id} className={view === t.id ? 'on' : ''} aria-current={view === t.id ? 'page' : undefined} onClick={() => go(t.id)}>{t.label}</button>)}
        </nav>
      </header>

      <main>
        <div className="titlebar">
          <div>
            <h1>{current.label}</h1>
            <p>{fac === 'ALL' ? 'All facilities' : facility(fac).name} · <span className="simnote">Simulated data, no live systems connected</span></p>
          </div>
        </div>
        <div className="view" key={view}><Sect.Provider value={current.section || null}><ReportSet.Provider value={current.reports || null}><View /></ReportSet.Provider></Sect.Provider></div>
      </main>

      <nav className="bottom" aria-label="Main">
        {NAV.map((m) => (
          <button key={m.id} className={current.main.id === m.id ? 'on' : ''} aria-current={current.main.id === m.id ? 'true' : undefined} onClick={() => go(m.tabs[0].id)}><Icon name={m.icon} /><span className="long">{m.label}</span><span className="short">{m.short}</span></button>
        ))}
      </nav>

      {panel?.type === 'photos' && <PhotoViewer start={panel.photo} close={() => open(null)} />}
      {panel && panel.type !== 'photos' && <Drawer panel={panel} close={() => open(null)} />}
    </Ctx.Provider>
  );
}
