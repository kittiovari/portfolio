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
  const on = state === 'done' || state === 'missing' || state === 'perfect'
  const anim = useAnim(state)
  return (
    <svg viewBox="0 0 24 24" className={`cr-ico cr-ico--hw is-${state} ${anim} ${className}`} aria-hidden="true">
      <path d="M6 3.5h10.5a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 6 3.5z" className="cr-ico__body" />
      <path d="M8 3.5v17" className="cr-ico__spine" />
      {state === 'done' && <path d="M10.5 12.3l2.2 2.2 4-4.3" className="cr-ico__mark" />}
      {state === 'perfect' && <path d="M13.2 8.2l1.2 2.5 2.7.4-2 1.9.5 2.7-2.4-1.3-2.4 1.3.5-2.7-2-1.9 2.7-.4z" className="cr-ico__star" />}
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

// szorgalmi joker: joker kártya 🃏 (jól látható, nem keverhető a koronával)
export function SparkIcon({ on = false, className = '' }) {
  const anim = useAnim(on)
  return (
    <svg viewBox="0 0 24 24" className={`cr-ico cr-ico--spark ${on ? 'is-on' : ''} ${anim} ${className}`} aria-hidden="true">
      {/* joker kártya 🃏: hátul egy második lap, elöl a joker csillaggal és sarokjelekkel */}
      <rect x="8.6" y="2.6" width="11.6" height="16" rx="2" transform="rotate(10 14.4 10.6)" className="cr-ico__sep" />
      <rect x="3.6" y="4.4" width="12.4" height="17" rx="2.2" transform="rotate(-8 9.8 12.9)" className="cr-ico__body" />
      <path d="M9.8 8.6l1.15 2.45 2.65.3-1.97 1.8.55 2.6-2.38-1.36-2.38 1.36.55-2.6-1.97-1.8 2.65-.3z" transform="rotate(-8 9.8 12.9)" className="cr-ico__star" />
      <circle cx="6.4" cy="7.3" r="0.9" className="cr-ico__pip" />
      <circle cx="13.3" cy="18.4" r="0.9" className="cr-ico__pip" />
    </svg>
  )
}

// tanári kiválósági pont: korona
// angyalszárny (a kiválóság jele)
export function CrownIcon({ on = false, className = '' }) {
  const anim = useAnim(on)
  return (
    <svg viewBox="0 0 24 24" className={`cr-ico cr-ico--crown ${on ? 'is-on' : ''} ${anim} ${className}`} aria-hidden="true">
      {/* kiválóság: angyalszárny glóriával – a jobb szárny a bal pontos tükörképe (x = 12 tengely) */}
      <path d="M11 14.5C10.2 9.6 6.6 6.2 1.6 6.4c.8 1.3 1.9 2 3 2.3-1.5.4-2.6 1.4-3 2.8 1.4-.3 2.7-.2 3.8.3-1.1.7-1.7 1.8-1.7 3.1 2.6-.9 5.3-.9 7.3-.4z" className="cr-ico__body" />
      <path d="M13 14.5C13.8 9.6 17.4 6.2 22.4 6.4c-.8 1.3-1.9 2-3 2.3 1.5.4 2.6 1.4 3 2.8-1.4-.3-2.7-.2-3.8.3 1.1.7 1.7 1.8 1.7 3.1-2.6-.9-5.3-.9-7.3-.4z" className="cr-ico__body" />
      <ellipse cx="12" cy="4.2" rx="3.4" ry="1.3" className="cr-ico__base" fill="none" />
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

// osztályjáték győztes csapata: kupa
export function GameIcon({ on = false, className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={`cr-ico cr-ico--game ${on ? 'is-on' : ''} ${className}`} aria-hidden="true">
      <path d="M7 4h10v5a5 5 0 0 1-10 0z" className="cr-ico__body" />
      <path d="M7 6H4.5a2.5 2.5 0 0 0 2.6 3.6M17 6h2.5a2.5 2.5 0 0 1-2.6 3.6M12 14v3.5M8.5 20h7M9.5 17.5h5v2.5h-5z" className="cr-ico__sep" />
    </svg>
  )
}

// röpdolgozat-kihagyás: jegy (belépő) bevágott szélekkel és szaggatott tépővonallal
export function TicketIcon({ on = false, className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={`cr-ico cr-ico--ticket ${on ? 'is-on' : ''} ${className}`} aria-hidden="true">
      <path d="M3 7.5a1.5 1.5 0 0 1 1.5-1.5h15A1.5 1.5 0 0 1 21 7.5V10a2 2 0 0 0 0 4v2.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16.5V14a2 2 0 0 0 0-4z" className="cr-ico__body" />
      <path d="M15 6.5v11" className="cr-ico__sep" strokeDasharray="1.6 1.8" />
      <path d="M6.5 10.5h5M6.5 13.5h3.5" className="cr-ico__sep" />
    </svg>
  )
}

// „free homework” füzet: a 2. / 3. sárga lappal járó, jutalom nélküli plusz házi
export function FreeHwIcon({ className = '', label = false }) {
  return (
    <svg viewBox="0 0 24 24" className={`cr-ico cr-ico--free ${className}`} aria-hidden="true">
      <path d="M5 3.5h12.5a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 5 3.5z" fill="#E8467C" stroke="#8E1F47" strokeWidth="1.6" />
      <path d="M7 3.5v17" stroke="rgba(255,255,255,.5)" strokeWidth="1.4" />
      <rect x="8.6" y="8.2" width="9.4" height="6" rx="1.2" fill="#fff" />
      {label ? <text x="13.3" y="12.6" textAnchor="middle" fontSize="3.6" fontWeight="900" fill="#8E1F47">FREE</text> : <path d="M10.4 11.2h5.8" stroke="#8E1F47" strokeWidth="1.4" strokeLinecap="round" />}
    </svg>
  )
}

// dicséret: szalagos rozetta (minden 10. kiválóság)
export function PraiseIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={`cr-ico cr-ico--praise ${className}`} aria-hidden="true">
      <path d="M8.2 13.5 6 21.5l3.3-1.6 2 2.6 1.4-7.4M15.8 13.5l2.2 8-3.3-1.6-2 2.6-1.4-7.4" fill="#E2574C" stroke="#9E2F27" strokeWidth="1.2" strokeLinejoin="round" />
      <circle cx="12" cy="9.2" r="6.6" fill="#F5C23A" stroke="#B7860C" strokeWidth="1.4" />
      <path d="m12 5.6 1.1 2.3 2.5.3-1.8 1.7.5 2.5L12 11.2l-2.3 1.2.5-2.5-1.8-1.7 2.5-.3z" fill="#fff" />
    </svg>
  )
}
