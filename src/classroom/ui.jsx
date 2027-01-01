import { useBackClose } from '../backstack.js'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, useDragControls } from 'framer-motion'
import { lockBody, unlockBody } from '../lib/bodylock.js'
import './board.css'
import './sheets.css'

const ease = [0.22, 1, 0.36, 1]

// Esc: mindig csak a legfelső (utoljára megnyílt) lap / teljes képernyő záródik be
// (korábban az egymásra nyílt lapok egyszerre csukódtak be)
const escStack = []
let escBound = false
export function useEscape(onClose) {
  useBackClose(onClose)
  const ref = useRef(onClose)
  ref.current = onClose
  useEffect(() => {
    if (!escBound) {
      escBound = true
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && escStack.length) { e.stopPropagation(); escStack[escStack.length - 1]() }
      })
    }
    const entry = () => ref.current?.()
    escStack.push(entry)
    return () => { const i = escStack.lastIndexOf(entry); if (i >= 0) escStack.splice(i, 1) }
  }, [])
}

// Számlálós görgetészár: több egymásra nyíló lapnál is csak az utolsó bezárása
// oldja fel – így nem ragad be a „nem lehet görgetni” állapot.
export { lockBody, unlockBody }
function useBodyLock(active = true) {
  useEffect(() => {
    if (!active) return undefined
    const prevFocus = document.activeElement
    lockBody()
    return () => {
      unlockBody()
      prevFocus?.focus?.({ preventScroll: true })
    }
  }, [active])
}

// Telefonon (≤760 px) a lapok alulról nyíló drawerek / teljes képernyős nézetek
const PHONE_Q = '(max-width: 760px)'
export function usePhone() {
  const [on, setOn] = useState(() => typeof window !== 'undefined' && window.matchMedia?.(PHONE_Q).matches)
  useEffect(() => {
    const m = window.matchMedia?.(PHONE_Q)
    if (!m) return undefined
    const f = () => setOn(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  return on
}

// Panel – asztalon középre nyílik, telefonon alulról (a széles lapok teljes képernyőn).
// Fejléc: egy sor (kis ikon-csempe + cím), hogy a tartalomnak maradjon hely.
// side: széles kijelzőn (≥1100 px) jobb oldali sáv – a lap mögötte látható és használható marad (pl. Prep az óraterv mellett)
const SIDE_Q = '(min-width: 1100px)'
function useSideOk() {
  const [on, setOn] = useState(() => typeof window !== 'undefined' && window.matchMedia?.(SIDE_Q).matches)
  useEffect(() => {
    const m = window.matchMedia?.(SIDE_Q)
    if (!m) return undefined
    const f = () => setOn(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  return on
}
export function Sheet({ title, color, icon, onClose, onBack, wide, side = false, children, className = '' }) {
  useEscape(onBack || onClose) // a „vissza” (Esc / böngésző) előbb az előző lépésre visz, ha van
  const sideOk = useSideOk()
  const asSide = side && sideOk
  useBodyLock(!asSide)
  useEffect(() => {
    if (!asSide) return undefined
    document.body.classList.add('has-side-sheet')
    return () => document.body.classList.remove('has-side-sheet')
  }, [asSide])
  // kattintás a sávon kívül (a terv mellett) bezárja – ez az első kattintás csak bezár, a terven nem csinál semmit;
  // a sávból nyíló másik ablakra (teljes képernyő, másik lap, lenyíló) kattintás nem számít kívülnek
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    if (!asSide) return undefined
    const down = (e) => {
      const t = e.target
      if (!(t instanceof Element) || !t.isConnected) return
      if (t.closest('.cr-sheet--side, .cr-full, .cr-overlay:not(.is-side), [role="dialog"], [role="listbox"], [role="menu"]')) return
      // csak a legfelső sáv zár be (ha egymásra nyíltak)
      const all = document.querySelectorAll('.cr-sheet--side')
      if (ref.current && all[all.length - 1] !== ref.current) return
      e.preventDefault(); e.stopPropagation()
      const eat = (ev) => { ev.preventDefault(); ev.stopPropagation() }
      window.addEventListener('click', eat, { capture: true, once: true })
      setTimeout(() => window.removeEventListener('click', eat, { capture: true }), 600)
      closeRef.current?.()
    }
    window.addEventListener('pointerdown', down, true)
    return () => window.removeEventListener('pointerdown', down, true)
  }, [asSide])
  const ref = useRef(null)
  const phone = usePhone()
  const drag = useDragControls()
  useEffect(() => { ref.current?.focus() }, [])
  const grab = (e) => { if (phone && !e.target.closest('button, a, input, select, textarea')) drag.start(e) }
  const motionProps = asSide
    ? { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' }, transition: { duration: 0.32, ease } }
    : phone
    ? {
        initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' }, transition: { duration: 0.32, ease },
        drag: 'y', dragListener: false, dragControls: drag, dragConstraints: { top: 0, bottom: 0 }, dragElastic: { top: 0, bottom: 0.7 },
        onDragEnd: (_, i) => { if (i.offset.y > 110 || i.velocity.y > 600) onClose?.() },
      }
    : { initial: { opacity: 0, y: 18, scale: 0.97 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: 10, scale: 0.98 }, transition: { duration: 0.3, ease } }
  return createPortal(
    <motion.div
      className={`cr-overlay${asSide ? ' is-side' : ''}`}
      onMouseDown={(e) => { if (!asSide && e.target === e.currentTarget) onClose?.() }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <motion.div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-label={typeof title === 'string' ? title : undefined}
        aria-modal={asSide ? 'false' : 'true'}
        className={`cr-sheet ${asSide ? 'cr-sheet--side' : wide ? 'cr-sheet--wide' : ''} ${className}`}
        {...motionProps}
      >
        <span className="cr-sheet__grip" aria-hidden="true" onPointerDown={grab} />
        {color ? (
          <header className="cr-sheet__hero" style={{ '--tool': color }} onPointerDown={grab}>
            {onBack && <button className="cr-iconbtn cr-sheet__back" onClick={onBack} aria-label="Back"><Icon.back /></button>}
            {icon && <span className="cr-sheet__heroicon">{icon}</span>}
            <h2>{title}</h2>
          </header>
        ) : (
          title && (
            <header className="cr-sheet__head" onPointerDown={grab}>
              {onBack && <button className="cr-iconbtn" onClick={onBack} aria-label="Back"><Icon.back /></button>}
              <h2>{title}</h2>
            </header>
          )
        )}
        <button className="cr-iconbtn cr-sheet__close" onClick={onClose} aria-label="Close"><Icon.close /></button>
        <div className="cr-sheet__body">{children}</div>
      </motion.div>
    </motion.div>,
    document.body,
  )
}

// Teljes képernyős eszköznézet (időzítő, véletlen választó stb.) – kivetítőre
// compact: kis lebegő panel (a lap alatta görgethető, használható) – pl. az Instructions vetítés óra közben
// back: ha van, az Esc / a vissza gomb egy szinttel feljebb visz (pl. játéklista → összes terület)
export function FullScreen({ color, onClose, back, children, className = '', compact = false }) {
  useEscape(back || onClose)
  useBodyLock(!compact)
  return createPortal(
    <motion.div
      className={`cr-full ${className}`}
      style={{ '--tool': color }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      role="dialog"
      aria-modal={compact ? undefined : 'true'}
    >
      <button className="cr-iconbtn cr-full__close" onClick={onClose} aria-label="Close"><Icon.close /></button>
      {children}
    </motion.div>,
    document.body,
  )
}

// ── Vonalas ikonok ──
const svg = (d, extra) => (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    {typeof d === 'string' ? <path d={d} /> : d}
    {extra}
  </svg>
)

export const Icon = {
  close: svg('M6 6l12 12M18 6L6 18'),
  logout: svg('M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 8l4 4-4 4M19 12H9'),
  back: svg('M15 18l-6-6 6-6'),
  plus: svg('M12 5v14M5 12h14'),
  grid: svg(<><circle cx="6" cy="6" r="1.4" /><circle cx="12" cy="6" r="1.4" /><circle cx="18" cy="6" r="1.4" /><circle cx="6" cy="12" r="1.4" /><circle cx="12" cy="12" r="1.4" /><circle cx="18" cy="12" r="1.4" /><circle cx="6" cy="18" r="1.4" /><circle cx="12" cy="18" r="1.4" /><circle cx="18" cy="18" r="1.4" /></>),
  clock: svg(<><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>),
  check: svg('M5 12.5l4.5 4.5L19 7.5'),
  checkbox: svg(<><rect x="4" y="4" width="16" height="16" rx="4" /><path d="M8 12.2l2.8 2.8L16 9.5" /></>),
  shuffle: svg('M4 7h3.5c4.5 0 4.5 10 9 10H20M17 14l3 3-3 3M4 17h3.5c1.6 0 2.6-1.3 3.4-3M13.1 10C13.9 8.3 14.9 7 16.5 7H20M17 4l3 3-3 3'),
  timer: svg(<><circle cx="12" cy="13.5" r="7.5" /><path d="M12 9.5v4l2.5 1.5M9.5 3h5" /></>),
  people: svg(<><circle cx="8" cy="9" r="3" /><circle cx="16.5" cy="9" r="3" /><path d="M2.5 19c.6-3 2.8-4.7 5.5-4.7S12.9 16 13.5 19M11.5 15.3c1.2-.7 2.9-1 5-1 2.7 0 4.9 1.7 5.5 4.7" /></>),
  list: svg(<><path d="M9 6.5h11M9 12h11M9 17.5h11" /><circle cx="4.5" cy="6.5" r="1" /><circle cx="4.5" cy="12" r="1" /><circle cx="4.5" cy="17.5" r="1" /></>),
  bubbles: svg(<><path d="M10 4.5c3.6 0 6.5 2.4 6.5 5.4s-2.9 5.4-6.5 5.4c-.8 0-1.6-.1-2.3-.3L4.5 16.5l.9-3c-1.2-1-1.9-2.2-1.9-3.6 0-3 2.9-5.4 6.5-5.4z" /><path d="M18.5 10.5c1.8.9 3 2.4 3 4.2 0 1.1-.5 2.2-1.4 3l.7 2.4-2.6-1.1c-.6.2-1.3.3-2 .3-2.1 0-3.9-.9-4.9-2.3" /></>),
  sun: svg(<><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4" /></>),
  pause: svg('M9 6v12M15 6v12'),
  play: svg('M8 5.5v13l10.5-6.5z'),
  reset: svg('M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v4h4'),
  board: svg(<><rect x="3" y="4" width="18" height="12" rx="1.5" /><path d="M7 8.5h7M7 11.5h10M9 16l-2 4M15 16l2 4" /></>),
  pencil: svg('M15.5 5.5l3 3L8 19H5v-3zM13.5 7.5l3 3'),
  trash: svg('M5 7h14M10 11v6M14 11v6M6.5 7l1 12.5h9l1-12.5M9.5 7V4.5h5V7'),
  download: svg('M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14'),
  sound: svg('M4 9.5v5h3.5L12 18.5V5.5L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11'),
  mute: svg('M4 9.5v5h3.5L12 18.5V5.5L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5'),
  next: svg('M9 6l6 6-6 6'),
  expand: svg('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'),
  eye: svg(<><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="3" /></>),
  compact: svg('M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5'),
  prev: svg('M7 6v12M18 6.5v11L9.5 12z'),
  skip: svg('M17 6v12M6 6.5v11l8.5-5.5z'),
  gear: svg(<><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></>),
  music: svg(<><path d="M9 18V5.5l11-2V16" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="17.5" cy="16" r="2.5" /></>),
  trophy: svg('M8 4h8v5a4 4 0 0 1-8 0zM8 6H5v1.5A3 3 0 0 0 8 10.5M16 6h3v1.5a3 3 0 0 1-3 3M12 13v4M8.5 20h7M10 17h4v3h-4z'),
  dice: svg('M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01'),
}

// ── Hangok (WebAudio, nincs külső fájl) ──
let ctx = null
let muted = (() => { try { return localStorage.getItem('cr-muted') === '1' } catch { return false } })()
export const isMuted = () => muted
export const setMuted = (m) => { muted = m; try { localStorage.setItem('cr-muted', m ? '1' : '0') } catch { /* */ } }

function tone(freq, start, dur, type = 'sine', gain = 0.18) {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)()
  const t = ctx.currentTime + start
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(ctx.destination)
  o.start(t)
  o.stop(t + dur + 0.05)
}

// taps: sok rövid, szűrt zajlöket (sűrűn indul, lassan elhal) – fájl nélkül
let noiseBuf = null
function clap(start, gain) {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)()
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.08), ctx.sampleRate)
    const d = noiseBuf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3)
  }
  const t = ctx.currentTime + start
  const src = ctx.createBufferSource()
  src.buffer = noiseBuf
  src.playbackRate.value = 0.8 + Math.random() * 0.5
  const f = ctx.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.value = 1100 + Math.random() * 1500
  f.Q.value = 0.9
  const g = ctx.createGain()
  g.gain.value = gain
  src.connect(f).connect(g).connect(ctx.destination)
  src.start(t)
}
function applause(len = 2.6, at = 0) {
  let t = 0
  while (t < len) {
    const fade = t < 0.4 ? t / 0.4 : Math.max(0, 1 - (t - 0.4) / (len - 0.4))
    clap(at + t, 0.06 + 0.22 * fade * Math.random())
    t += 0.012 + Math.random() * 0.03 * (1.6 - fade)
  }
}

export function play(kind) {
  if (muted) return
  try {
    if (kind === 'positive') { tone(784, 0, 0.18); tone(1046.5, 0.09, 0.32) }
    else if (kind === 'negative') { tone(220, 0, 0.32, 'triangle', 0.22); tone(174.6, 0.12, 0.38, 'triangle', 0.2) }
    // játékvezetői síp (sárga lap): két rövid, trillázó fütty
    else if (kind === 'whistle') { for (let i = 0; i < 6; i++) tone(i % 2 ? 2650 : 2900, i * 0.045, 0.06, 'sine', 0.1); for (let i = 0; i < 12; i++) tone(i % 2 ? 2650 : 2900, 0.38 + i * 0.045, 0.06, 'sine', 0.1) }
    // célba érés – metró: ajtócsengő, bélyegző-puffanás, taps; futás: fanfár, taps
    else if (kind === 'finish-metro') { tone(659.3, 0, 0.5, 'sine', 0.16); tone(523.3, 0.45, 0.8, 'sine', 0.16); tone(70, 1.7, 0.25, 'triangle', 0.5); tone(110, 1.7, 0.12, 'square', 0.08); applause(3, 1.8) }
    else if (kind === 'finish-run') { [523.3, 659.3, 784, 1046.5].forEach((f, i) => tone(f, 1.1 + i * 0.12, i === 3 ? 0.7 : 0.16, 'triangle', 0.14)); applause(3.2, 1.2) }
    else if (kind === 'applause') { applause(); tone(523.3, 0.05, 0.25, 'triangle', 0.08); tone(784, 0.2, 0.5, 'triangle', 0.08) }
    else if (kind === 'tick') tone(1200, 0, 0.05, 'square', 0.04)
    else if (kind === 'pick') { tone(660, 0, 0.12); tone(880, 0.1, 0.12); tone(1320, 0.2, 0.35) }
    else if (kind === 'alarm') { for (let i = 0; i < 3; i++) { tone(880, i * 0.5, 0.25); tone(1174.7, i * 0.5 + 0.12, 0.3) } }
    else if (kind === 'phase') { tone(523.3, 0, 0.2); tone(659.3, 0.15, 0.2); tone(784, 0.3, 0.4) }
  } catch { /* hang nélkül is működik */ }
}
