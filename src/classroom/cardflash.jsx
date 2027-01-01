import { Art } from './art.jsx'
import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion, useReducedMotion } from 'framer-motion'
import Avatar from './Avatar.jsx'
import { play } from './ui.jsx'
import { CARD_PER_ONE } from './track.js'

/*
  Sárga lap – teljes képernyős jelenet: a játékvezető keze lentről felemelkedik és magasba tartja a lapot,
  sípszó, alatta a diák(ok) avatarja és neve. Magától eltűnik (~2,8 mp), kattintásra / Esc-re azonnal.
  Nem büntet: a pályán senki nem lép vissza, csak aznap nincs 👍.
*/
const SHOW_MS = 2800

export default function CardFlash({ students, onDone }) {
  const still = useReducedMotion()
  // a szülő minden újrarajzolásakor új onDone jön – az időzítő ettől nem indulhat újra
  const sounded = useRef(false)
  useEffect(() => { if (!sounded.current) { sounded.current = true; play('whistle') } }, [])
  const done = useRef(onDone)
  done.current = onDone
  useEffect(() => {
    const t = setTimeout(() => done.current(), (still ? 1800 : SHOW_MS) + (students.some((s) => s.one) ? 1600 : 0))
    const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); done.current() } }
    window.addEventListener('keydown', esc, true)
    return () => { clearTimeout(t); window.removeEventListener('keydown', esc, true) }
  }, [still])
  const many = students.length > 1
  const ones = students.filter((s) => s.one)
  return createPortal(
    <motion.div className="cr-cflash" role="alert" aria-label={`Yellow card: ${students.map((s) => s.name).join(', ')}`} onClick={onDone}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.35 } }} transition={{ duration: 0.25 }}>
      <motion.div className="cr-cflash__spot" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.6, delay: 0.15 }} />
      <motion.svg className="cr-cflash__ref" viewBox="0 0 200 320" aria-hidden="true"
        initial={still ? false : { y: 420, rotate: 18 }}
        animate={still ? { y: 0, rotate: -6 } : { y: [420, -18, 6, 0], rotate: [18, -14, -4, -6] }}
        transition={{ duration: 0.9, times: [0, 0.55, 0.8, 1], ease: 'easeOut' }}>
        {/* kar: fekete játékvezetői mez ujja */}
        <path d="M78 196 L66 330 L134 330 L124 196 Z" fill="#1E1A24" />
        <path d="M70 290 L130 290" stroke="#E8E2D6" strokeWidth="6" opacity="0.5" />
        {/* a lap */}
        <motion.g initial={still ? false : { rotate: -10 }} animate={still ? undefined : { rotate: [-10, 6, -3, 0] }} transition={{ duration: 0.7, delay: 0.55 }} style={{ originX: '100px', originY: '170px' }}>
          <rect x="52" y="10" width="96" height="140" rx="10" fill="#FFD43B" stroke="#C99A06" strokeWidth="5" />
          <path d="M66 26 L84 26" stroke="#FFF3B0" strokeWidth="7" strokeLinecap="round" />
        </motion.g>
        {/* ököl, ami a lap alját fogja */}
        <path d="M70 150 Q66 132 82 130 L120 130 Q136 132 132 150 L130 186 Q128 202 110 204 L92 204 Q74 202 72 186 Z" fill="#F1C3A0" stroke="#B9805B" strokeWidth="4" />
        <path d="M80 148 L122 148 M80 164 L122 164 M80 180 L120 180" stroke="#B9805B" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M70 150 Q60 160 70 172" fill="none" stroke="#B9805B" strokeWidth="4" strokeLinecap="round" />
      </motion.svg>
      <motion.div className="cr-cflash__txt" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: still ? 0 : 0.7, duration: 0.4 }}>
        <h2>Yellow card</h2>
        {(() => { const w = [...new Set(students.map((s) => s.why).filter(Boolean))]; return w.length === 1 ? <motion.span className="cr-cflash__why" initial={still ? false : { scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.95, type: 'spring', stiffness: 300 }}>{w[0]}</motion.span> : null })()}
        <div className={`cr-cflash__who ${many ? 'is-many' : ''}`}>
          {students.slice(0, 8).map((s) => (
            <span key={s.id} className={`cr-cflash__st ${s.one ? 'is-one' : ''}`}><span className="cr-cflash__av"><Avatar a={s.avatar} /></span><b>{s.name}</b>
              {s.n > 0 && (
                <span className="cr-cflash__count" aria-label={`${s.n} of ${CARD_PER_ONE} yellow cards`}>
                  {Array.from({ length: CARD_PER_ONE }, (_, i) => (
                    <motion.i key={i} className={i < s.n ? 'is-on' : ''} initial={i === s.n - 1 && !still ? { scale: 0, rotate: -40 } : false}
                      animate={{ scale: 1, rotate: -8 }} transition={{ delay: 1.1, type: 'spring', stiffness: 400, damping: 14 }} />
                  ))}
                  <em>{s.n}/{CARD_PER_ONE}</em>
                </span>
              )}
            </span>
          ))}
          {students.length > 8 && <span className="cr-cflash__more">+{students.length - 8}</span>}
        </div>
        {ones.length > 0 && (
          <motion.p className="cr-cflash__one" initial={still ? false : { scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 1.4, type: 'spring' }}>
            {CARD_PER_ONE}th yellow card – grade 1 for classwork{many ? `: ${ones.map((s) => s.name).join(', ')}` : ''}
          </motion.p>
        )}
        <p>No classwork <Art name="thumb" className="cr-art cr-art--xs" /> this lesson – nobody steps back on the track.</p>
      </motion.div>
    </motion.div>,
    document.body,
  )
}
