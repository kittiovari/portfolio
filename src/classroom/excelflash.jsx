import { useEffect, useMemo, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion, useReducedMotion } from 'framer-motion'
import Avatar from './Avatar.jsx'
import { play } from './ui.jsx'
import { CARD_PER_ONE, EXCEL_STEP, fmtSteps } from './track.js'

/*
  Kiválóság – teljes képernyős ünneplés: a korona fentről a diák fejére ereszkedik,
  taps, két konfettiágyú a sarkokból, hulló rózsaszirmok. Magától eltűnik (~4,2 mp), kattintásra / Esc-re azonnal.
*/
const SHOW_MS = 4200
const CONFETTI = ['#F2B92C', '#FFD43B', '#E8467C', '#7C5CE0', '#2E9C95', '#3B82F6', '#FF8A3D', '#FFFFFF']
const PETALS = ['#F7A8C0', '#F28AAA', '#E8467C', '#FFC2D4', '#D93A68']

// konfettiágyúk: vásznon rajzolt részecskék (bal és jobb alsó sarokból, befelé-felfelé)
export function useConfetti(ref, on, ms = SHOW_MS) {
  useEffect(() => {
    const cv = ref.current
    if (!cv || !on) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const W = (cv.width = window.innerWidth * dpr)
    const H = (cv.height = window.innerHeight * dpr)
    const c = cv.getContext('2d')
    const parts = []
    const shoot = (fromLeft, n, delay) => {
      for (let i = 0; i < n; i++) {
        const ang = 0.12 + Math.random() * 0.5 // a függőlegestől mért szög, befelé döntve
        const sp = H * (0.03 + Math.random() * 0.016)
        parts.push({
          x: fromLeft ? W * 0.02 : W * 0.98, y: H * 1.01,
          vx: (fromLeft ? 1 : -1) * Math.sin(ang) * sp, vy: -Math.cos(ang) * sp,
          w: (6 + Math.random() * 8) * dpr, h: (8 + Math.random() * 12) * dpr,
          r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.35,
          col: CONFETTI[Math.floor(Math.random() * CONFETTI.length)], born: delay + Math.random() * 120,
        })
      }
    }
    shoot(true, 130, 250); shoot(false, 130, 250); shoot(true, 70, 1000); shoot(false, 70, 1000)
    const t0 = performance.now()
    let raf
    let prev = t0
    const g = H * 0.0006 // gravitáció 60 fps-es képkockára vetítve
    const frame = (now) => {
      const el = now - t0
      const k = Math.min(3, (now - prev) / 16.7) // időarányos lépés: lassú gépen is ugyanaz a röppálya
      prev = now
      c.clearRect(0, 0, W, H)
      for (const p of parts) {
        if (el < p.born) continue
        const drag = Math.pow(0.99, k)
        p.vy += g * k; p.vx *= drag; p.vy *= drag
        p.x += p.vx * k; p.y += p.vy * k; p.r += p.vr * k
        if (p.y > H + 40) continue
        const sq = Math.abs(Math.cos(p.r * 1.7)) * 0.8 + 0.2
        c.save(); c.translate(p.x, p.y); c.rotate(p.r)
        c.fillStyle = p.col
        c.fillRect(-p.w / 2, (-p.h / 2) * sq, p.w, p.h * sq)
        c.restore()
      }
      if (el < ms + 400) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [ref, on, ms])
}

function Crown() {
  // angyalszárny glóriával (a kiválóság jele)
  const w = 'M30 30C27 18 17 11 4 13c2 3 5 4.6 8.6 5C8.4 20 6 23 5 27c3.8-.7 7-.4 9.8.8-3 2.4-4.6 6-4.3 9.6 3-1.6 6.2-2.2 9.2-2 -1.2 2.8-1.2 6 0 9 5-4 9.2-8.6 10.3-14.4z'
  return (
    <svg viewBox="0 0 64 50" className="cr-xflash__crown" aria-hidden="true">
      <ellipse cx="32" cy="7" rx="10" ry="3.6" fill="none" stroke="#F2B92C" strokeWidth="3.4" />
      <path d={w} fill="#FFFFFF" stroke="#9A6E06" strokeWidth="2.4" strokeLinejoin="round" />
      <path d={w} fill="#FFFFFF" stroke="#9A6E06" strokeWidth="2.4" strokeLinejoin="round" transform="matrix(-1 0 0 1 64 0)" />
      <path d="M12 18c5 0 10 2 13 6M10 26c5-.3 9 1 12 4" stroke="#F2D98C" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M52 18c-5 0-10 2-13 6M54 26c-5-.3-9 1-12 4" stroke="#F2D98C" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  )
}

export default function ExcelFlash({ students, onDone }) {
  const still = useReducedMotion()
  const sounded = useRef(false)
  useEffect(() => { if (!sounded.current) { sounded.current = true; play('applause') } }, [])
  const done = useRef(onDone)
  done.current = onDone
  const canvas = useRef(null)
  useConfetti(canvas, !still)
  useEffect(() => {
    const t = setTimeout(() => done.current(), (still ? 2200 : SHOW_MS) + (students.some((s) => s.five) ? 1500 : 0))
    const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); done.current() } }
    window.addEventListener('keydown', esc, true)
    return () => { clearTimeout(t); window.removeEventListener('keydown', esc, true) }
  }, [still])
  const petals = useMemo(() => Array.from({ length: 26 }, (_, i) => ({
    i, left: Math.random() * 100, delay: Math.random() * 1.8, dur: 3 + Math.random() * 2.4,
    size: 16 + Math.random() * 18, sway: 30 + Math.random() * 60, col: PETALS[i % PETALS.length], rot: Math.random() * 360,
  })), [])
  const many = students.length > 1
  return createPortal(
    <motion.div className="cr-xflash" role="alert" aria-label={`Excellence: ${students.map((s) => s.name).join(', ')}`} onClick={() => done.current()}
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
      <div className={`cr-xflash__who ${many ? 'is-many' : ''}`}>
        {students.slice(0, 6).map((s, i) => (
          <motion.span key={s.id} className="cr-xflash__st" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.1 + i * 0.08, type: 'spring', stiffness: 260, damping: 16 }}>
            <span className="cr-xflash__head">
              <motion.span className="cr-xflash__crownwrap"
                initial={still ? false : { y: -260, rotate: -25, opacity: 0 }}
                animate={{ y: 0, rotate: 0, opacity: 1 }}
                transition={{ delay: 0.45 + i * 0.1, type: 'spring', stiffness: 170, damping: 11 }}>
                <Crown />
                {!still && <motion.i className="cr-xflash__glint" initial={{ scale: 0, opacity: 0 }} animate={{ scale: [0, 1.6, 0], opacity: [0, 1, 0] }} transition={{ delay: 1 + i * 0.1, duration: 0.7 }} />}
              </motion.span>
              <span className="cr-xflash__av"><Avatar a={s.avatar} /></span>
            </span>
            <b>{s.name}</b>
            {s.n > 0 && (
              <span className={`cr-xflash__count ${s.five ? 'is-five' : ''}`} aria-label={`${s.n} of 5`}>
                {Array.from({ length: 5 }, (_, k) => (
                  <motion.i key={k} className={k < s.n ? 'is-on' : ''} initial={k === s.n - 1 && !still ? { scale: 0, y: -30 } : false}
                    animate={{ scale: 1, y: 0 }} transition={{ delay: 1.2 + i * 0.1, type: 'spring', stiffness: 380, damping: 12 }}><Crown /></motion.i>
                ))}
                <em>{s.n}/5</em>
              </span>
            )}
          </motion.span>
        ))}
      </div>
      <motion.div className="cr-xflash__txt" initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: still ? 0 : 0.9, duration: 0.45 }}>
        <h2>Excellence!</h2>
        {students.some((s) => s.cancel == null) && <span className="cr-xflash__gain">+{fmtSteps(EXCEL_STEP)} on the track{many && students.some((s) => s.cancel != null) ? ` · ${students.filter((s) => s.cancel == null).map((s) => s.name).join(', ')}` : ''}</span>}
        {students.some((s) => s.cancel != null) && (
          <motion.span className="cr-xflash__cancel" initial={still ? false : { opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.3 }}>
            <i aria-hidden="true" />Yellow card cancelled{!many ? ` · now ${students[0].cancel}/${CARD_PER_ONE}` : `: ${students.filter((s) => s.cancel != null).map((s) => s.name).join(', ')}`}
          </motion.span>
        )}
        {students.some((s) => s.five) && (
          <motion.p className="cr-xflash__five" initial={still ? false : { scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 1.5, type: 'spring', stiffness: 300, damping: 12 }}>
            5th excellence – grade 5 or a mini test skip!{many ? ` ${students.filter((s) => s.five).map((s) => s.name).join(', ')}` : ''}
          </motion.p>
        )}
      </motion.div>
    </motion.div>,
    document.body,
  )
}
