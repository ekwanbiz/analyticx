// Ikon garisan ringkas (tiada pustaka luar)
const P = {
  home: 'M3 10.5L12 3l9 7.5M5 9.5V21h14V9.5M10 21v-6h4v6',
  grid: 'M3 3h7.5v7.5H3zM13.5 3H21v7.5h-7.5zM3 13.5h7.5V21H3zM13.5 13.5H21V21h-7.5z',
  gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1',
  refresh: 'M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5',
  chev: 'M9 6l6 6-6 6',
  chevL: 'M15 6l-6 6 6 6',
  cal: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',
  x: 'M6 6l12 12M18 6L6 18',
  ext: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
  users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14a5.5 5.5 0 0 1 3.5 6',
  eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
  repeat: 'M20 12a8 8 0 0 1-14.3 5M4 12a8 8 0 0 1 14.3-5M18 3v4h-4M6 21v-4h4',
  plus: 'M12 5v14M5 12h14',
  mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
}
export function Icon({ name, size = 20, stroke = 2, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[name]} />
    </svg>
  )
}

// Logo Analytic X (pilihan B: Grid Trend)
export function BrandLogo({ size = 48 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="Analytic X">
      <rect width="48" height="48" rx="12" fill="#141A3A" />
      <g transform="translate(6 6) scale(0.75)">
        <rect x="6" y="6" width="16" height="16" rx="4" fill="#fff" />
        <rect x="26" y="6" width="16" height="16" rx="4" fill="#6E66F0" />
        <rect x="6" y="26" width="16" height="16" rx="4" fill="#6E66F0" />
        <path d="M27 40l5-6 4 3 6-9" fill="none" stroke="#35D29A" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  )
}
