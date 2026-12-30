/* Zoom and pan for an SVG map with a W x H drawing. */
import React, { useEffect, useRef, useState } from 'react';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export default function useZoom(W, H) {
  const [v, set] = useState({ z: 1, x: 0, y: 0 });
  const svg = useRef(), moved = useRef(false);
  const fix = (z, x, y) => { z = clamp(z, 1, 5); return { z, x: clamp(x, 0, W - W / z), y: clamp(y, 0, H - H / z) }; };
  /* Zoom by f, keeping the point at fraction (px, py) of the view in place. */
  const zoom = (f, px = 0.5, py = 0.5) => set((o) => { const z = clamp(o.z * f, 1, 5); return fix(z, o.x + px * (W / o.z - W / z), o.y + py * (H / o.z - H / z)); });
  useEffect(() => {
    const el = svg.current;
    const wheel = (e) => { e.preventDefault(); const r = el.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.2 : 1 / 1.2, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, []);
  const down = (e) => {
    moved.current = false;
    const start = { px: e.clientX, py: e.clientY, ...v }, r = svg.current.getBoundingClientRect();
    const move = (m) => {
      const dx = m.clientX - start.px, dy = m.clientY - start.py;
      if (Math.abs(dx) + Math.abs(dy) > 6) moved.current = true;
      if (moved.current) set(fix(start.z, start.x - (dx / r.width) * (W / start.z), start.y - (dy / r.height) * (H / start.z)));
    };
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  };
  const controls = (
    <div className="zoomctl" role="group" aria-label="Map zoom">
      <button onClick={() => zoom(1.4)} aria-label="Zoom in">＋</button>
      <button onClick={() => zoom(1 / 1.4)} aria-label="Zoom out">－</button>
      <button onClick={() => set({ z: 1, x: 0, y: 0 })} aria-label="Reset zoom">{Math.round(v.z * 100)}%</button>
    </div>
  );
  return {
    z: v.z, controls,
    svgProps: { ref: svg, viewBox: `${v.x} ${v.y} ${W / v.z} ${H / v.z}`, onPointerDown: down, onClickCapture: (e) => { if (moved.current) { e.stopPropagation(); moved.current = false; } }, style: { touchAction: v.z > 1 ? 'none' : 'pan-y', cursor: v.z > 1 ? 'grab' : 'default' } },
  };
}
