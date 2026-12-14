export function Logo({ size = 26 }) {
  return (
    <svg className="logo" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect x="2" y="2" width="60" height="60" rx="14" fill="#2a2723" />
      <rect x="9" y="9" width="21" height="21" rx="6" fill="#a9b5ef" />
      <rect x="34" y="9" width="21" height="21" rx="6" fill="#f3b1a8" />
      <rect x="9" y="34" width="21" height="21" rx="6" fill="#f6dc84" />
      <rect x="34" y="34" width="21" height="21" rx="6" fill="#aee3c6" />
    </svg>
  )
}

export function Icon({ name }) {
  const common = { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
  if (name === 'search') return <svg {...common}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
  if (name === 'home') return <svg {...common}><path d="M4 11.5 12 4l8 7.5" /><path d="M7 10.5V20h10v-9.5" /></svg>
  if (name === 'clock') return <svg {...common}><circle cx="12" cy="12" r="8" /><path d="M12 8v5l3 2" /></svg>
  if (name === 'star') return <svg {...common}><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17.8 6.6 19.9l1-6.1L3.2 9.5l6.1-.9L12 3z" /></svg>
  if (name === 'panel') return <svg {...common}><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M9 4v16" /></svg>
  if (name === 'sun') return <svg {...common}><circle cx="12" cy="12" r="3.5" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M18.5 5.5l-1.4 1.4M6.9 17.1l-1.4 1.4" /></svg>
  if (name === 'up') return <svg {...common} width="22" height="22"><path d="M12 19V6M6 11l6-6 6 6" /></svg>
  return null
}
