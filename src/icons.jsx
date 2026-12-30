import React from 'react';

const P = {
  home: 'M3 11 12 4l9 7M5 10v10h5v-6h4v6h5V10',
  bolt: 'M13 3 5 14h6l-1 7 8-11h-6z',
  drop: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z',
  gauge: 'M4 18a9 9 0 1 1 16 0M12 15l4-5',
  coin: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M15 9c-1-2-6-2-6 .5s6 2 6 4.500-5 2.500-6 .5M12 6v12',
  shield: 'M12 3 20 6v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8.500 12l2.500 2.500 4.500-5',
  leaf: 'M5 19C4 9 11 4 20 4c0 10-6 16-15 15M5 19c3-6 7-9 11-11',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  chart: 'M4 4v16h16M8 15v-3M12 15V8M16 15v-5M20 15V6',
  plant: 'M3 21h18M5 21V9h3v12M11 21V4h3v17M17 21v-9l3 2v7',
  cube: 'M12 3 20 7.500v9L12 21l-8-4.500v-9zM4 7.500 12 12l8-4.500M12 12v9',
  wrench: 'M14 6a4 4 0 0 1 5-1l-3 3 1 2 2 1 2-3a5 5 0 0 1-6 6l-7 7a2 2 0 0 1-3-3l7-7a5 5 0 0 1 2-5z',
  ship: 'M3 16l2 4h14l2-4-9-3zM6 14V8h12v6M12 8V4',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18',
  spark: 'M3 17l5-6 4 3 4-8 5 4M19 17v4M17 19h4',
  doc: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
  user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21c1-5 4-7 8-7s7 2 8 7',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l5 5',
};

export function Icon({ name, size = 20 }) {
  if (name === 'flame') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <defs><linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFB547" /><stop offset="0.6" stopColor="#FF9B36" /><stop offset="1" stopColor="#8547D6" /></linearGradient></defs>
        <path d="M12 1c1 5 8 8 8 14a8 8 0 0 1-16 0c0-4 3-6 4-9 1 2 2 3 2 4 2-2 3-5 2-9z" fill="url(#fl)" />
        <path d="M12 13c3 3 4 4 4 6a4 4 0 0 1-8 0c0-2 2-3 4-6z" fill="#101010" />
      </svg>
    );
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[name]} /></svg>;
}
