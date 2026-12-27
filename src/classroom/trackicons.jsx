/*
  Az órai értékelés ikonjai: inaktív állapotban halvány körvonal, aktívan kitöltött, színes.
  state: 'off' | 'on' (a háziénál 'done' | 'missing' is)
*/

export function HwIcon({ state = 'off', className = '' }) {
  const on = state === 'done' || state === 'missing'
  return (
    <svg viewBox="0 0 24 24" className={`cr-ico cr-ico--hw is-${state} ${className}`} aria-hidden="true">
      <path d="M6 3.5h10.5a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 6 3.5z" className="cr-ico__body" />
      <path d="M8 3.5v17" className="cr-ico__spine" />
      {state === 'done' && <path d="M10.5 12.3l2.2 2.2 4-4.3" className="cr-ico__mark" />}
      {state === 'missing' && <path d="M11 9.5l5 5M16 9.5l-5 5" className="cr-ico__mark" />}
      {!on && <path d="M11 9h4.5M11 12h4.5" className="cr-ico__lines" />}
    </svg>
  )
}

export function StarMark({ on = false, className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={`cr-ico cr-ico--star ${on ? 'is-on' : ''} ${className}`} aria-hidden="true">
      <path d="M12 3.2l2.6 5.5 6 .8-4.4 4.1 1.1 5.9L12 16.6l-5.3 2.9 1.1-5.9L3.4 9.5l6-.8z" className="cr-ico__body" />
    </svg>
  )
}

// szorgalmi joker: csillagszóró
export function SparkIcon({ on = false, className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={`cr-ico cr-ico--spark ${on ? 'is-on' : ''} ${className}`} aria-hidden="true">
      <path d="M10 3.5l1.7 5.1 5.1 1.7-5.1 1.7L10 17.1l-1.7-5.1-5.1-1.7 5.1-1.7z" className="cr-ico__body" />
      <path d="M18 14l.8 2.2 2.2.8-2.2.8L18 20l-.8-2.2-2.2-.8 2.2-.8z" className="cr-ico__body" />
    </svg>
  )
}

// tanári kiválósági pont: korona
export function CrownIcon({ on = false, className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={`cr-ico cr-ico--crown ${on ? 'is-on' : ''} ${className}`} aria-hidden="true">
      <path d="M3.5 8l4.3 3.6L12 5l4.2 6.6L20.5 8l-1.6 10H5.1z" className="cr-ico__body" />
      <path d="M5.5 20.5h13" className="cr-ico__base" />
    </svg>
  )
}

export function CardMark({ on = false, className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={`cr-ico cr-ico--card ${on ? 'is-on' : ''} ${className}`} aria-hidden="true">
      <rect x="6.5" y="3.5" width="11" height="16" rx="2" transform="rotate(-8 12 11.5)" className="cr-ico__body" />
    </svg>
  )
}
