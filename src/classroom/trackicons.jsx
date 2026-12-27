import { useEffect, useRef, useState } from 'react'

/*
  Az órai értékelés ikonjai: inaktív állapotban halvány körvonal, aktívan kitöltött, színes.
  state: 'off' | 'on' (a háziénál 'done' | 'missing' is)
*/

// bekapcsoláskor (és a házi állapotváltásakor) egyszer lejátszott, a funkcióhoz illő animáció
// (oldalbetöltéskor nem animál – csak ha a jelölés éppen most változik)
function useAnim(sig) {
  const prev = useRef(sig)
  const [anim, setAnim] = useState(false)
  useEffect(() => {
    if (prev.current === sig) return
    prev.current = sig
    if (!sig || sig === 'off') { setAnim(false); return }
    setAnim(false)
    const r = requestAnimationFrame(() => setAnim(true))
    const t = setTimeout(() => setAnim(false), 1400)
    return () => { cancelAnimationFrame(r); clearTimeout(t) }
  }, [sig])
  return anim ? 'is-anim' : ''
}

export function HwIcon({ state = 'off', className = '' }) {
  const on = state === 'done' || state === 'missing'
  const anim = useAnim(state)
  return (
    <svg viewBox="0 0 24 24" className={`cr-ico cr-ico--hw is-${state} ${anim} ${className}`} aria-hidden="true">
      <path d="M6 3.5h10.5a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 6 3.5z" className="cr-ico__body" />
      <path d="M8 3.5v17" className="cr-ico__spine" />
      {state === 'done' && <path d="M10.5 12.3l2.2 2.2 4-4.3" className="cr-ico__mark" />}
      {state === 'missing' && <path d="M11 9.5l5 5M16 9.5l-5 5" className="cr-ico__mark" />}
      {!on && <path d="M11 9h4.5M11 12h4.5" className="cr-ico__lines" />}
    </svg>
  )
}

// órai munka: 👍 (like) – felfelé mutató hüvelykujj
export function StarMark({ on = false, className = '' }) {
  const anim = useAnim(on)
  return (
    <svg viewBox="0 0 24 24" className={`cr-ico cr-ico--star ${on ? 'is-on' : ''} ${anim} ${className}`} aria-hidden="true">
      <path d="M8.6 10.4l3.3-6.2c.3-.6 1-.9 1.6-.7 1.3.4 2 1.7 1.7 3l-.6 2.6h4.6c1.4 0 2.4 1.3 2.1 2.6l-1.6 6.9c-.2 1-1.1 1.7-2.1 1.7H8.6z" className="cr-ico__body" />
      <rect x="3" y="10.2" width="4.2" height="10.1" rx="1.2" className="cr-ico__body" />
    </svg>
  )
}

// szorgalmi joker: udvari bolond sapkája – két lelógó, csengős csúcs (nem keverhető a koronával)
export function SparkIcon({ on = false, className = '' }) {
  const anim = useAnim(on)
  return (
    <svg viewBox="0 0 24 24" className={`cr-ico cr-ico--spark ${on ? 'is-on' : ''} ${anim} ${className}`} aria-hidden="true">
      <path d="M6 17.3C5.4 11.4 6.4 6.6 9.8 4.6 7.2 5.2 4.4 7.6 3.1 11c3.6-.9 7.1 0 8.9 2.3 1.8-2.3 5.3-3.2 8.9-2.3-1.3-3.4-4.1-5.8-6.7-6.4 3.4 2 4.4 6.8 3.8 12.7z" className="cr-ico__body" />
      <rect x="5" y="17.3" width="14" height="3.1" rx="1.2" className="cr-ico__body" />
      <circle cx="3.1" cy="12.6" r="1.6" className="cr-ico__bell" />
      <circle cx="20.9" cy="12.6" r="1.6" className="cr-ico__bell" />
    </svg>
  )
}

// tanári kiválósági pont: korona
export function CrownIcon({ on = false, className = '' }) {
  const anim = useAnim(on)
  return (
    <svg viewBox="0 0 24 24" className={`cr-ico cr-ico--crown ${on ? 'is-on' : ''} ${anim} ${className}`} aria-hidden="true">
      <path d="M3.5 8l4.3 3.6L12 5l4.2 6.6L20.5 8l-1.6 10H5.1z" className="cr-ico__body" />
      <path d="M5.5 20.5h13" className="cr-ico__base" />
    </svg>
  )
}

export function CardMark({ on = false, className = '' }) {
  const anim = useAnim(on)
  return (
    <svg viewBox="0 0 24 24" className={`cr-ico cr-ico--card ${on ? 'is-on' : ''} ${anim} ${className}`} aria-hidden="true">
      <rect x="6.5" y="3.5" width="11" height="16" rx="2" transform="rotate(-8 12 11.5)" className="cr-ico__body" />
    </svg>
  )
}
