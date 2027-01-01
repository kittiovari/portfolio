import { Art } from './art.jsx'
import { useEffect, useMemo, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion, useReducedMotion } from 'framer-motion'
import Avatar from './Avatar.jsx'
import { play } from './ui.jsx'
import { CARD_PER_ONE } from './track.js'

/*
  A 2. és a 3. sárga lap egy órán – teljes képernyős jelenet.
  2. lap: leesik a fejfedő / haj, szarv nő, piros lesz a szem, a kezébe „FREE HOMEWORK” füzet kerül.
  3. lap: a szarvas ördög jégcsappá fagy, az égből „FREE HOMEWORK” füzetek hullanak és kupacban ellepik.
  students: [{ id, name, avatar, here (az órán kapott lapok száma), n, why }]
*/
const ORD = ['', '1st', '2nd', '3rd']

export function FreeBook({ className = '' }) {
  return (
    <svg viewBox="0 0 60 44" className={`cr-dflash__book ${className}`} aria-hidden="true">
      <path d="M4 4h48a4 4 0 0 1 4 4v28a4 4 0 0 1-4 4H4z" fill="#E8467C" stroke="#7E1A3E" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M10 4v36" stroke="rgba(255,255,255,.45)" strokeWidth="2" />
      <rect x="14" y="11" width="37" height="20" rx="3" fill="#fff" />
      <text x="32.5" y="19.6" textAnchor="middle" fontSize="7" fontWeight="900" fill="#7E1A3E" fontFamily="system-ui, sans-serif">FREE</text>
      <text x="32.5" y="27.4" textAnchor="middle" fontSize="5.6" fontWeight="800" fill="#7E1A3E" fontFamily="system-ui, sans-serif">HOMEWORK</text>
    </svg>
  )
}

// a kupac: soronként egyre kevesebb füzet (piramis), egy-egy véletlen dőléssel
function usePile(rows) {
  return useMemo(() => {
    const out = []
    let k = 0
    for (let r = 0; r < rows; r++) {
      const n = rows + 1 - r
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * 0.86 + (Math.random() - 0.5) * 0.18
        out.push({ k: k++, x, r, rot: (Math.random() - 0.5) * 50, from: (Math.random() - 0.5) * 3 })
      }
    }
    return out
  }, [rows])
}

function Stage({ s, still, big }) {
  const third = s.here >= 3
  const pile = usePile(big ? 7 : 5)
  // 3. lap: az ördög már az elejétől ott áll; 2. lap: a normál avatarból változik át
  const T = third ? { hat: 0, devil: 0, book: 0, ice: 0.9, rain: 1.5 } : { hat: 0.75, devil: 1.25, book: 1.9 }
  return (
    <span className={`cr-dflash__st ${third ? 'is-ice' : 'is-devil'} ${big ? 'is-big' : ''}`}>
      <span className="cr-dflash__stage">
        {!third && !still && (
          <>
            <motion.span className="cr-dflash__layer" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ delay: T.devil, duration: 0.35 }}>
              <Avatar a={s.avatar} mod={{ noHead: true }} />
            </motion.span>
            <motion.span className="cr-dflash__layer is-hat" initial={{ y: 0, rotate: 0, opacity: 1 }}
              animate={{ y: ['0%', '-14%', '180%'], x: ['0%', '4%', '22%'], rotate: [0, -12, 70], opacity: [1, 1, 0] }}
              transition={{ delay: T.hat, duration: 0.9, times: [0, 0.25, 1], ease: 'easeIn' }}>
              <Avatar a={s.avatar} mod={{ headOnly: true }} />
            </motion.span>
          </>
        )}
        <motion.span className={`cr-dflash__layer is-devil ${still ? 'is-still' : ''}`} style={{ '--horn-delay': `${T.devil + 0.1}s` }}
          initial={still || third ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: T.devil, duration: 0.35 }}>
          <motion.span className="cr-dflash__body"
            animate={third && !still ? { filter: ['saturate(1) brightness(1)', 'saturate(0.25) brightness(1.15) hue-rotate(160deg)'] } : undefined}
            transition={{ delay: T.ice, duration: 0.7 }}>
            <Avatar a={s.avatar} mod={{ devil: true }} />
            {/* 3. lap: amikor ráfagy a jég, megszeppen */}
            {third && (
              <motion.span className="cr-dflash__scared" initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: T.ice + 0.15, duration: 0.2 }}>
                <motion.span style={{ display: 'block', width: '100%', height: '100%' }} animate={still ? undefined : { x: [0, -3, 3, -2, 2, 0] }} transition={{ delay: T.ice + 0.15, duration: 0.45 }}>
                  <Avatar a={s.avatar} mod={{ devil: true, scared: true }} />
                </motion.span>
              </motion.span>
            )}
          </motion.span>
        </motion.span>
        <motion.span className="cr-dflash__hand" initial={still || third ? false : { scale: 0, rotate: -40, y: 20 }} animate={{ scale: 1, rotate: -12, y: 0 }}
          transition={{ delay: T.book, type: 'spring', stiffness: 260, damping: 12 }}>
          <FreeBook />
        </motion.span>
        {third && (
          <motion.svg className="cr-dflash__ice" viewBox="0 0 120 140" preserveAspectRatio="none" aria-hidden="true"
            initial={still ? false : { scaleY: 0, opacity: 0 }} animate={{ scaleY: 1, opacity: 1 }}
            transition={{ delay: T.ice, duration: 0.6, ease: [0.3, 1.4, 0.6, 1] }} style={{ originY: 1 }}>
            <defs>
              <linearGradient id="cr-ice-g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#E9F8FF" stopOpacity="0.85" />
                <stop offset="0.55" stopColor="#9FD8F5" stopOpacity="0.55" />
                <stop offset="1" stopColor="#5DB2E3" stopOpacity="0.7" />
              </linearGradient>
            </defs>
            {/* jégcsap-tömb: csipkés tető, lefelé csüngő jégcsapok az oldalán */}
            <path d="M10 136L8 40L18 22L26 34L34 12L44 28L54 6L64 26L74 10L84 30L94 16L104 36L112 26L112 136Z" fill="url(#cr-ice-g)" stroke="#E9F8FF" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M8 60L2 60L5 82ZM112 54L118 54L115 78ZM8 92L3 92L6 108ZM112 96L117 96L114 112Z" fill="#BFE7FA" stroke="#E9F8FF" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M22 46L22 112M30 40L30 70M96 48L96 100" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
            <path d="M88 60l4 4m0-4l-4 4M28 96l3 3m0-3l-3 3" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
          </motion.svg>
        )}
        {third && (
          <span className="cr-dflash__pile" aria-hidden="true">
            {pile.map((b) => (
              <motion.span key={b.k} className="cr-dflash__pb" style={{ '--x': b.x, '--r': b.r }}
                initial={still ? false : { y: '-120vh', x: `${b.from * 30}%`, rotate: b.rot * 3, opacity: 1 }}
                animate={{ y: 0, x: '0%', rotate: b.rot }}
                transition={{ delay: T.rain + b.r * 0.32 + Math.random() * 0.25, duration: 0.75, ease: [0.5, 0, 0.75, 1.15] }}>
                <FreeBook />
              </motion.span>
            ))}
          </span>
        )}
      </span>
      <b className="cr-dflash__name">{s.name}</b>
      {s.why && <small className="cr-dflash__why">{s.why}</small>}
    </span>
  )
}

export default function DevilFlash({ students, onDone }) {
  const still = useReducedMotion()
  const third = students.some((s) => s.here >= 3)
  const many = students.length > 1
  const sounded = useRef(false)
  useEffect(() => { if (!sounded.current) { sounded.current = true; play('whistle'); setTimeout(() => play('negative'), third ? 900 : 1250) } }, [third])
  const done = useRef(onDone)
  done.current = onDone
  useEffect(() => {
    const t = setTimeout(() => done.current(), still ? 2600 : third ? 6200 : 4800)
    const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); done.current() } }
    window.addEventListener('keydown', esc, true)
    return () => { clearTimeout(t); window.removeEventListener('keydown', esc, true) }
  }, [still, third])
  const lvl = Math.max(...students.map((s) => s.here || 1))
  return createPortal(
    <motion.div className={`cr-cflash cr-dflash ${third ? 'is-ice' : 'is-devil'}`} role="alert" onClick={onDone}
      aria-label={`${ORD[lvl]} yellow card: ${students.map((s) => s.name).join(', ')}`}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.35 } }} transition={{ duration: 0.25 }}>
      <motion.div className="cr-cflash__spot" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.6, delay: 0.15 }} />
      <motion.h2 className="cr-dflash__title" initial={still ? false : { y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
        <span className="cr-dflash__cards" aria-hidden="true">{Array.from({ length: lvl }, (_, i) => <motion.i key={i} initial={still ? false : { scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: -8 + i * 8 }} transition={{ delay: 0.25 + i * 0.15, type: 'spring', stiffness: 400, damping: 12 }} />)}</span>
        {third ? '3rd yellow card – frozen!' : '2nd yellow card'}
      </motion.h2>
      <div className={`cr-dflash__who ${many ? 'is-many' : ''}`}>
        {students.slice(0, 6).map((s) => <Stage key={s.id} s={{ ...s, here: Math.max(2, s.here || 2) }} still={still} big={!many} />)}
        {students.length > 6 && <span className="cr-cflash__more">+{students.length - 6}</span>}
      </div>
      <motion.div className="cr-dflash__txt" initial={still ? false : { y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: third ? 2.4 : 2.1 }}>
        {third
          ? <p><b>No points this lesson</b> – homework, <Art name="thumb" className="cr-art cr-art--xs" /> and excellence are frozen.<br />Free homework for next lesson: it earns nothing – not done = another yellow card.</p>
          : <p><b>Free homework</b> for next lesson – it earns nothing.<br />Not done = another yellow card. One more card today freezes the lesson.</p>}
        {students.some((s) => s.one) && <p className="cr-cflash__one">{CARD_PER_ONE}th yellow card – grade 1 for classwork</p>}
      </motion.div>
    </motion.div>,
    document.body,
  )
}
