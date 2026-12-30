/* Animated SVG process diagrams and the schematic facility map. */
import React from 'react';
import { FACILITIES, nf } from './data.js';
import { C, useApp } from './ui.jsx';
import map from './assets/map.jpg';
import useZoom from './useZoom.jsx';
import Full from './Full.jsx';

/* nodes: [{id,label,sub,x,y,w?,color?}], links: [[from,to,color?]] */
export function Flow({ nodes, links, selected, onSelect, width = 1000, height = 320 }) {
  const { running } = useApp();
  const by = Object.fromEntries(nodes.map((n) => [n.id, { w: 140, ...n }]));
  return (
    <div className="scroll-x">
      <svg className={`flow ${running ? '' : 'paused'}`} viewBox={`0 0 ${width} ${height}`} style={{ minWidth: 720 }}>
        {links.map(([a, b, color = C.cyan], i) => {
          const s = by[a], t = by[b];
          const back = t.x <= s.x;
          const x1 = back ? s.x + s.w / 2 : s.x + s.w, y1 = back ? s.y + 52 : s.y + 26;
          const x2 = back ? t.x + t.w / 2 : t.x, y2 = back ? t.y + 52 : t.y + 26;
          const low = Math.max(y1, y2) + 34;
          const d = back ? `M${x1},${y1} C${x1},${low} ${x2},${low} ${x2},${y2}` : `M${x1},${y1} C${(x1 + x2) / 2},${y1} ${(x1 + x2) / 2},${y2} ${x2},${y2}`;
          return (
            <g key={i}>
              <path d={d} fill="none" stroke="#2a2a2a" strokeWidth="7" />
              <path d={d} fill="none" stroke={color} strokeWidth="2.2" className="dash" />
            </g>
          );
        })}
        {Object.values(by).map((n) => (
          <g key={n.id} className="node" transform={`translate(${n.x},${n.y})`} onClick={() => onSelect?.(n.id)} tabIndex={onSelect ? 0 : -1} onKeyDown={(e) => e.key === 'Enter' && onSelect?.(n.id)} role={onSelect ? 'button' : undefined}>
            <rect width={n.w} height="52" rx="9" fill="#181818" stroke={selected === n.id ? C.cyan : '#333'} strokeWidth={selected === n.id ? 2 : 1} />
            <circle cx="13" cy="16" r="4" fill={n.color || C.green} />
            <text x="24" y="20" fill={C.text} fontSize="12.5" fontWeight="600">{n.label}</text>
            <text x="13" y="40" fill={C.dim} fontSize="11.5">{n.sub}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}

/* Facility map on the Egypt picture, with zoom and pan. Bubble size follows `value`. Positions are map.jpg pixels. */
const POS = { OFF: [380, 75], FLD: [250, 250], GAS: [985, 420], REF: [668, 345], PET: [795, 520], STO: [710, 725], PIP: [480, 412], EXP: [1035, 578] };
export function SiteMap({ value, unit, color = C.cyan, onPick }) {
  const { fac, running } = useApp();
  const zm = useZoom(1306, 835);
  const vals = FACILITIES.map((f) => value(f.id));
  const max = Math.max(...vals) || 1;
  const k = 1 / Math.sqrt(zm.z);
  return (
    <Full ratio={1306 / 835}>
      <div className="mapzoom">
        <svg className={`sitemap real ${running ? '' : 'paused'}`} role="group" aria-label="Facility map of Egypt, simulated" {...zm.svgProps}>
          <image href={map} width="1306" height="987" />
          {[['OFF', 'GAS'], ['FLD', 'PIP'], ['PIP', 'REF'], ['GAS', 'PET'], ['GAS', 'REF'], ['REF', 'STO'], ['STO', 'EXP']].map(([a, b]) => <line key={a + b} x1={POS[a][0]} y1={POS[a][1]} x2={POS[b][0]} y2={POS[b][1]} stroke={color} strokeWidth={3 * k} opacity=".8" className="dash" />)}
          {FACILITIES.map((f, i) => (
            <g key={f.id} className="node" transform={`translate(${POS[f.id]}) scale(${k})`} onClick={() => onPick(f.id)} tabIndex={0} role="button" aria-label={f.name} onKeyDown={(e) => e.key === 'Enter' && onPick(f.id)}>
              <circle r={22 + 46 * Math.sqrt(vals[i] / max)} fill={color} opacity={fac === f.id ? 0.55 : 0.28} />
              <circle r="13" fill={color} stroke="#fff" strokeWidth="3" />
              <rect x="-76" y="22" width="152" height="52" rx="10" fill="rgba(5,5,5,.82)" stroke="rgba(255,255,255,.25)" />
              <text y="44" textAnchor="middle" fill="#fff" fontSize="21" fontWeight="600">{f.short}</text>
              <text y="66" textAnchor="middle" fill="#cfcfcf" fontSize="19">{nf(vals[i])} {unit}</text>
            </g>
          ))}
        </svg>
        {zm.controls}
      </div>
    </Full>
  );
}
