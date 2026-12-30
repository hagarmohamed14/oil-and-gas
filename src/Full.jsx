/* Wraps a picture or the map so it can cover the whole screen. */
import React, { useEffect, useState } from 'react';

export default function Full({ ratio, children }) {
  const [on, set] = useState(false);
  const close = () => { set(false); if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); };
  const openFull = () => { set(true); document.documentElement.requestFullscreen?.().catch(() => {}); };
  useEffect(() => {
    if (!on) return undefined;
    const key = (e) => { if (e.key === 'Escape' && !document.querySelector('.modal, .drawer, .viewer')) close(); };
    const left = () => { if (!document.fullscreenElement) set(false); };
    window.addEventListener('keydown', key); document.addEventListener('fullscreenchange', left);
    document.body.classList.add('isfull');
    return () => { window.removeEventListener('keydown', key); document.removeEventListener('fullscreenchange', left); document.body.classList.remove('isfull'); };
  }, [on]);
  return (
    <div className={`full ${on ? 'on' : ''}`} style={{ '--r': ratio }}>
      <button className="fullbtn" onClick={on ? close : openFull}>{on ? '✕ Exit full screen' : '⛶ Full screen'}</button>
      <div className="fullin">{children}</div>
    </div>
  );
}
