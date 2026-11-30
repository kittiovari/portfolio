// A hóráskönyv saját vonalrajzos ikonjai (currentColor, 24×24)
const S = ({ children, size = 20, ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    {children}
  </svg>
)

// ── Évszakok (a hónapsáv jelei) ──
export const Leaf = (p) => (
  <S {...p}>
    <path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z" />
    <path d="M5 19 13 11" />
  </S>
)
export const Frost = (p) => (
  <S {...p}>
    <path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9" />
    <path d="m9.5 4.5 2.5 2 2.5-2M9.5 19.5l2.5-2 2.5 2" />
  </S>
)
export const Sprout = (p) => (
  <S {...p}>
    <path d="M12 21v-9" />
    <path d="M12 12c0-4-2.5-6.5-7-6.5 0 4 2.5 6.5 7 6.5z" />
    <path d="M12 14c0-3.5 2.2-6 6.5-6 0 3.5-2.2 6-6.5 6z" />
  </S>
)
export const Sun = (p) => (
  <S {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
  </S>
)
export const SEASON_ICON = { autumn: Leaf, winter: Frost, spring: Sprout, summer: Sun }

// ── Elemtípusok ──
export const Frame = (p) => (
  <S {...p}>
    <rect x="3.5" y="4" width="17" height="16" rx="1" />
    <rect x="6.5" y="7" width="11" height="10" />
    <path d="m6.5 15 3.5-3.5 2.5 2.5 1.8-1.8 3.2 3.3" />
  </S>
)
export const Wheat = (p) => (
  <S {...p}>
    <path d="M12 21V6" />
    <path d="M12 6c-1.6-.6-2.4-2-2.2-3.5C11.4 3 12.2 4.4 12 6zm0 0c1.6-.6 2.4-2 2.2-3.5C12.6 3 11.8 4.4 12 6z" />
    <path d="M12 10c-2-.2-3.4-1.6-3.6-3.4 2 .2 3.4 1.6 3.6 3.4zm0 0c2-.2 3.4-1.6 3.6-3.4-2 .2-3.4 1.6-3.6 3.4z" />
    <path d="M12 14c-2-.2-3.4-1.6-3.6-3.4 2 .2 3.4 1.6 3.6 3.4zm0 0c2-.2 3.4-1.6 3.6-3.4-2 .2-3.4 1.6-3.6 3.4z" />
  </S>
)
export const Amphora = (p) => (
  <S {...p}>
    <path d="M9.5 3.5h5M10 3.5v3c-2.8 1.3-4 3.8-4 6.5 0 3.3 2.4 6 6 7.5 3.6-1.5 6-4.2 6-7.5 0-2.7-1.2-5.2-4-6.5v-3" />
    <path d="M10 6.5C7.5 6 6 7.2 6.3 9M14 6.5c2.5-.5 4 .7 3.7 2.5" />
    <path d="M7.5 12.5h9M8 15.5h8" />
  </S>
)
export const Candle = (p) => (
  <S {...p}>
    <path d="M12 3c1.4 1.6 1.8 3 .9 4.2a1.2 1.2 0 0 1-1.8 0C10.2 6 10.6 4.6 12 3z" />
    <rect x="9.5" y="9.5" width="5" height="9.5" rx=".6" />
    <path d="M6 21h12" />
  </S>
)
export const Brush = (p) => (
  <S {...p}>
    <path d="M20 4 11.5 12.5" />
    <path d="M11.5 12.5c-1.5-1.1-3.6-.8-4.6.8-.9 1.4-.3 3-1.6 4.6-.6.8-1.3 1.1-1.8 1.1 2.6 1.6 6 1.2 7.6-.8 1.3-1.7 1.4-4.2.4-5.7z" />
    <path d="m15 9 1.5 1.5" />
  </S>
)
export const Quill = (p) => (
  <S {...p}>
    <path d="M20 3.5C13 4.5 8 9.5 6.5 17" />
    <path d="M20 3.5c.5 4.5-1.5 9-6.5 11.5-2 1-4.5 1.5-7 2" />
    <path d="M10.5 10.5 14 11M8.5 13.5 12 14" />
    <path d="M6.5 17 4 20.5" />
  </S>
)
export const Note = (p) => (
  <S {...p}>
    <path d="M9 18V5.5l11-2V16" />
    <circle cx="6.5" cy="18" r="2.5" /><circle cx="17.5" cy="16" r="2.5" />
    <path d="M9 9.5l11-2" />
  </S>
)
export const Book = (p) => (
  <S {...p}>
    <path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5z" />
    <path d="M12 6.5v13" />
  </S>
)
export const TYPE_ICON = { music: Note, poem: Quill, prose: Book, artwork: Frame, tradition: Wheat, myth: Amphora, feast: Candle, own: Brush, reflection: Quill }

// ── Kezelőelemek ──
export const Search = (p) => (<S {...p}><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5 5" /></S>)
export const Plus = (p) => (<S {...p}><path d="M12 5v14M5 12h14" /></S>)
export const Lock = (p) => (<S {...p}><rect x="5" y="10.5" width="14" height="9.5" rx="2" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></S>)
export const Close = (p) => (<S {...p}><path d="M6 6l12 12M18 6 6 18" /></S>)
export const Pencil = (p) => (<S {...p}><path d="M4 20h4L19 9l-4-4L4 16v4z" /><path d="m13.5 6.5 4 4" /></S>)
export const Trash = (p) => (<S {...p}><path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13" /></S>)
export const ImageIcon = (p) => (<S {...p}><rect x="3.5" y="5" width="17" height="14" rx="2" /><circle cx="9" cy="10" r="1.6" /><path d="m4 17.5 5-4.5 4 3.5 2.5-2 4.5 3.5" /></S>)
export const LinkIcon = (p) => (<S {...p}><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" /><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" /></S>)

// Évkör – a hóráskönyv kártyájának illusztrációja (12 hónap, évszakonként színezve)
export const YearWheel = ({ className }) => {
  const seasons = ['#C98A4B', '#C98A4B', '#C98A4B', '#8FA3B0', '#8FA3B0', '#8FA3B0', '#8DAE7E', '#8DAE7E', '#8DAE7E', '#D9B45A', '#D9B45A', '#D9B45A']
  const r = 70
  const seg = (i) => {
    const a0 = ((i * 30 - 90 + 2) * Math.PI) / 180
    const a1 = (((i + 1) * 30 - 90 - 2) * Math.PI) / 180
    return `M ${100 + r * Math.cos(a0)} ${100 + r * Math.sin(a0)} A ${r} ${r} 0 0 1 ${100 + r * Math.cos(a1)} ${100 + r * Math.sin(a1)}`
  }
  return (
    <svg className={className} viewBox="0 0 200 200" fill="none" aria-hidden="true">
      {seasons.map((c, i) => <path key={i} d={seg(i)} stroke={c} strokeWidth={i < 5 ? 14 : 9} strokeLinecap="round" opacity={i < 5 ? 1 : 0.55} />)}
      <circle cx="100" cy="100" r="44" fill="#FBF8F1" stroke="#D8D0BE" />
      <path d="M86 116c0-18 10-30 30-32-2 20-12 32-30 32z" fill="#7E9A6E" />
      <path d="M86 116 104 98" stroke="#FBF8F1" strokeWidth="2" strokeLinecap="round" />
      <circle cx="100" cy="30" r="5" fill="#3E4A36" />
    </svg>
  )
}

// Holdfázis-ikon: phase 0 = újhold, 0.25 első negyed, 0.5 telihold, 0.75 utolsó negyed
// (északi félteke: növekvő holdnál a jobb oldal világos)
export const MoonIcon = ({ phase, size = 14, className }) => {
  const r = 10, c = 12
  const p = ((phase % 1) + 1) % 1
  const rx = Math.abs(Math.cos(2 * Math.PI * p)) * r
  let d = ''
  if (p > 0.015 && p < 0.985) {
    const waxing = p < 0.5
    const crescent = p < 0.25 || p > 0.75
    // külső félkör a világos oldalon, majd a terminátor (ellipszisív) vissza a tetejére
    const outerSweep = waxing ? 1 : 0
    const termSweep = waxing ? (crescent ? 0 : 1) : (crescent ? 1 : 0)
    d = `M ${c} ${c - r} A ${r} ${r} 0 0 ${outerSweep} ${c} ${c + r} A ${rx} ${r} 0 0 ${termSweep} ${c} ${c - r} Z`
  }
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx={c} cy={c} r={r} fill="var(--moon-dark, #C9C2B2)" />
      {p >= 0.485 && p <= 0.515 ? <circle cx={c} cy={c} r={r} fill="var(--moon-lit, #FFF4CF)" /> : d && <path d={d} fill="var(--moon-lit, #FFF4CF)" />}
      <circle cx={c} cy={c} r={r} fill="none" stroke="var(--moon-line, #A79C80)" strokeWidth="1" />
    </svg>
  )
}
