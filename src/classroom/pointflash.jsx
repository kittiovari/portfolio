import { useEffect, useMemo, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion, useReducedMotion } from 'framer-motion'
import Avatar from './Avatar.jsx'
import { play } from './ui.jsx'
import { useConfetti, PETALS } from './excelflash.jsx'
import { StarMark } from './trackicons.jsx'

/*
  👍 órai munka – teljes képernyős ünneplés: két konfettiágyú, hulló rózsaszirmok,
  a pontot kapó diákok kis avatarjai körben táncolnak, pörögnek, forognak együtt, a nevükkel.
  Magától eltűnik (~4,4 mp), kattintásra / Esc-re azonnal.
*/
const SHOW_MS = 4400

export default function PointFlash({ students, onDone }) {
  const still = useReducedMotion()
  const sounded = useRef(false)
  useEffect(() => { if (!sounded.current) { sounded.current = true; play('positive') } }, [])
  const done = useRef(onDone)
  done.current = onDone
  const canvas = useRef(null)
  useConfetti(canvas, !still, SHOW_MS)
  useEffect(() => {
    const t = setTimeout(() => done.current(), still ? 2200 : SHOW_MS)
    const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); done.current() } }
    window.addEventListener('keydown', esc, true)
    return () => { clearTimeout(t); window.removeEventListener('keydown', esc, true) }
  }, [still])
  const petals = useMemo(() => Array.from({ length: 26 }, (_, i) => ({
    i, left: Math.random() * 100, delay: Math.random() * 1.8, dur: 3 + Math.random() * 2.4,
    size: 16 + Math.random() * 18, sway: 30 + Math.random() * 60, col: PETALS[i % PETALS.length], rot: Math.random() * 360,
  })), [])
  const list = students.slice(0, 32)
  const n = list.length
  // a kör sugara és az avatarok mérete a létszámhoz igazodik (vmin)
  const R = n === 1 ? 0 : Math.min(34, 12 + n * 1.6)
  const size = n === 1 ? 26 : Math.max(7, Math.min(16, (2 * Math.PI * R) / n * 0.62))
  return createPortal(
    <motion.div className="cr-xflash cr-pflash" role="alert" aria-label={`Classwork thumbs-up: ${students.map((s) => s.name).join(', ')}`} onClick={() => done.current()}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.4 } }} transition={{ duration: 0.25 }}>
      <div className="cr-xflash__rays" aria-hidden="true" />
      {!still && (
        <div className="cr-xflash__petals" aria-hidden="true">
          {petals.map((p) => (
            <svg key={p.i} viewBox="0 0 20 24" className="cr-xflash__petal"
              style={{ left: `${p.left}%`, width: p.size, '--d': `${p.delay}s`, '--t': `${p.dur}s`, '--sway': `${p.sway}px`, '--r': `${p.rot}deg` }}>
              <path d="M10 1C4 6 1 12 3 18c1.5 4 5 5.5 7 5 2-.5 5.5-1 7-5 2-6-1-12-7-17z" fill={p.col} />
              <path d="M10 4c-1 6-1 12 0 18" stroke="rgba(255,255,255,0.45)" strokeWidth="1" fill="none" />
            </svg>
          ))}
        </div>
      )}
      <canvas ref={canvas} className="cr-xflash__confetti" aria-hidden="true" />
      <div className="cr-pflash__stage" style={{ '--R': `${R}vmin`, '--sz': `${size}vmin` }}>
        {/* középen a 👍 és a felirat */}
        <div className={`cr-pflash__mid ${n === 1 ? 'is-solo' : ''}`}>
          <motion.div className="cr-pflash__midin" initial={still ? false : { scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.2, type: 'spring', stiffness: 260, damping: 11 }}>
            <StarMark on className="cr-pflash__thumb" />
            <h2>Great work!</h2>
            <span className="cr-xflash__gain">+1 classwork</span>
          </motion.div>
        </div>
        {/* a kör: lassan forog, benne mindenki táncol */}
        <motion.div className="cr-pflash__ring" animate={still || n === 1 ? undefined : { rotate: 360 }} transition={{ duration: 9, ease: 'linear', repeat: Infinity }}>
          {list.map((s, i) => {
            const a = (i / n) * 360
            return (
              <div key={s.id} className="cr-pflash__seat" style={{ '--a': `${a}deg` }}>
                {/* a forgó kör ellenében visszafordul, hogy a név olvasható maradjon */}
                <motion.div className="cr-pflash__up" animate={still || n === 1 ? undefined : { rotate: -360 }} transition={{ duration: 9, ease: 'linear', repeat: Infinity }}>
                  <motion.span className="cr-pflash__st" initial={still ? false : { scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.3 + i * 0.04, type: 'spring', stiffness: 300, damping: 14 }}>
                    <motion.span className="cr-pflash__dance"
                      animate={still ? undefined : { y: [0, -22, 0, -12, 0], rotate: [0, -14, 0, 14, 0, 360], scaleX: [1, 0.9, 1.08, 0.94, 1, 1] }}
                      transition={{ delay: 0.8 + (i % 4) * 0.12, duration: 1.6, repeat: Infinity, repeatDelay: 0.1, ease: 'easeInOut', times: [0, 0.2, 0.4, 0.6, 0.75, 1] }}>
                      <Avatar a={s.avatar} />
                    </motion.span>
                    <b>{s.name}</b>
                  </motion.span>
                </motion.div>
              </div>
            )
          })}
        </motion.div>
      </div>
      {students.length > 32 && <p className="cr-pflash__more">+{students.length - 32} more</p>}
    </motion.div>,
    document.body,
  )
}
