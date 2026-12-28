import { useEffect, useMemo, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion, useReducedMotion } from 'framer-motion'
import Avatar from './Avatar.jsx'
import { play } from './ui.jsx'
import { CARD_PER_ONE, EXCEL_STEP, fmtSteps } from './track.js'

/*
  Kiválóság – teljes képernyős jelenet: égbolt, felhők; a diák avatarja angyalszárnnyal, glóriával repked,
  tollpihék szállnak. Magától eltűnik (~4,6 mp), kattintásra / Esc-re azonnal.
  (A konfettiágyú + rózsaszirom ünneplés a 👍 órai munkáé lett: pointflash.jsx.)
*/
const SHOW_MS = 4600
const CONFETTI = ['#F2B92C', '#FFD43B', '#E8467C', '#7C5CE0', '#2E9C95', '#3B82F6', '#FF8A3D', '#FFFFFF']
export const PETALS = ['#F7A8C0', '#F28AAA', '#E8467C', '#FFC2D4', '#D93A68']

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

export function Crown() {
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

// nagy angyalszárny (bal); a jobb oldali a tükörképe. A tő a jobb szélen (100, 30) van – ott forog csapkodáskor.
export function Wing({ className = '' }) {
  return (
    <svg viewBox="0 0 100 80" className={className} aria-hidden="true">
      <path d="M100 30C80 5 40 0 4 8c10 6 16 10 22 12C12 22 6 28 2 36c12 0 20 1 28 3C18 44 12 50 10 58c12-3 22-4 32-4-6 6-8 12-6 20 20-8 40-18 64-30z" fill="#FFFFFF" stroke="#C9A646" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M96 32C76 20 50 16 22 18M94 38C72 32 50 34 30 40M92 42C74 42 58 48 42 54" fill="none" stroke="#E6D3A0" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export default function ExcelFlash({ students, onDone }) {
  const still = useReducedMotion()
  const sounded = useRef(false)
  useEffect(() => { if (!sounded.current) { sounded.current = true; play('applause') } }, [])
  const done = useRef(onDone)
  done.current = onDone
  useEffect(() => {
    const t = setTimeout(() => done.current(), (still ? 2200 : SHOW_MS) + (students.some((s) => s.five) ? 1500 : 0))
    const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); done.current() } }
    window.addEventListener('keydown', esc, true)
    return () => { clearTimeout(t); window.removeEventListener('keydown', esc, true) }
  }, [still])
  const feathers = useMemo(() => Array.from({ length: 18 }, (_, i) => ({
    i, left: Math.random() * 100, delay: 0.6 + Math.random() * 2, dur: 3.4 + Math.random() * 2.4,
    size: 18 + Math.random() * 16, sway: 30 + Math.random() * 70, rot: Math.random() * 360,
  })), [])
  const clouds = useMemo(() => Array.from({ length: 6 }, (_, i) => ({ i, top: 8 + Math.random() * 70, size: 18 + Math.random() * 22, dur: 16 + Math.random() * 14, from: -30 + Math.random() * 120 })), [])
  const many = students.length > 1
  return createPortal(
    <motion.div className="cr-xflash cr-aflash" role="alert" aria-label={`Excellence: ${students.map((s) => s.name).join(', ')}`} onClick={() => done.current()}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.4 } }} transition={{ duration: 0.25 }}>
      <div className="cr-aflash__sky" aria-hidden="true">
        {clouds.map((c) => <i key={c.i} className="cr-aflash__cloud" style={{ top: `${c.top}%`, '--sz': `${c.size}vmin`, '--d': `${c.dur}s`, '--from': `${c.from}vw` }} />)}
      </div>
      {!still && (
        <div className="cr-xflash__petals" aria-hidden="true">
          {feathers.map((p) => (
            <svg key={p.i} viewBox="0 0 20 40" className="cr-xflash__petal cr-aflash__feather"
              style={{ left: `${p.left}%`, width: p.size, '--d': `${p.delay}s`, '--t': `${p.dur}s`, '--sway': `${p.sway}px`, '--r': `${p.rot}deg` }}>
              <path d="M10 2C4 10 3 22 7 32l3 6 3-6c4-10 3-22-3-30z" fill="#FFFFFF" stroke="#E6D3A0" strokeWidth="1.2" />
              <path d="M10 6v32" stroke="#E6D3A0" strokeWidth="1" />
            </svg>
          ))}
        </div>
      )}
      <div className={`cr-xflash__who cr-aflash__who ${many ? 'is-many' : ''}`}>
        {students.slice(0, 6).map((s, i) => (
          <span key={s.id} className="cr-xflash__st">
            {/* felröppen alulról, aztán lebeg-repked */}
            <motion.span className="cr-aflash__fly"
              initial={still ? false : { y: '70vh', opacity: 0 }}
              animate={still ? { y: 0, opacity: 1 } : { y: ['70vh', '-6vh', '0vh'], opacity: 1 }}
              transition={{ delay: 0.15 + i * 0.12, duration: 1.3, times: [0, 0.7, 1], ease: 'easeOut' }}>
              <motion.span className="cr-aflash__bob" animate={still ? undefined : { y: [0, -18, 0, -10, 0], x: [0, 8, 0, -8, 0], rotate: [0, 3, 0, -3, 0] }}
                transition={{ delay: 1.4 + i * 0.12, duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}>
                <motion.span className="cr-aflash__wing is-l" animate={still ? undefined : { rotate: [0, -28, 0] }} transition={{ duration: 0.42, repeat: Infinity, ease: 'easeInOut', delay: i * 0.07 }}><Wing /></motion.span>
                <motion.span className="cr-aflash__wing is-r" animate={still ? undefined : { rotate: [0, 28, 0] }} transition={{ duration: 0.42, repeat: Infinity, ease: 'easeInOut', delay: i * 0.07 }}><Wing /></motion.span>
                <motion.i className="cr-aflash__halo" initial={still ? false : { scale: 0, y: -40 }} animate={{ scale: 1, y: 0 }} transition={{ delay: 1 + i * 0.12, type: 'spring', stiffness: 220, damping: 10 }} />
                <span className="cr-aflash__av"><Avatar a={s.avatar} /></span>
              </motion.span>
            </motion.span>
            <b>{s.name}</b>
            {s.n > 0 && (
              <span className={`cr-xflash__count ${s.five ? 'is-five' : ''}`} aria-label={`${s.n} of 5`}>
                {Array.from({ length: 5 }, (_, k) => (
                  <motion.i key={k} className={k < s.n ? 'is-on' : ''} initial={k === s.n - 1 && !still ? { scale: 0, y: -30 } : false}
                    animate={{ scale: 1, y: 0 }} transition={{ delay: 1.6 + i * 0.1, type: 'spring', stiffness: 380, damping: 12 }}><Crown /></motion.i>
                ))}
                <em>{s.n}/5</em>
              </span>
            )}
          </span>
        ))}
      </div>
      <motion.div className="cr-xflash__txt" initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: still ? 0 : 1.1, duration: 0.45 }}>
        <h2>Excellence!</h2>
        {students.some((s) => s.cancel == null) && <span className="cr-xflash__gain">+{fmtSteps(EXCEL_STEP)} on the track{many && students.some((s) => s.cancel != null) ? ` · ${students.filter((s) => s.cancel == null).map((s) => s.name).join(', ')}` : ''}</span>}
        {students.some((s) => s.cancel != null) && (
          <motion.span className="cr-xflash__cancel" initial={still ? false : { opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.5 }}>
            <i aria-hidden="true" />Yellow card cancelled{!many ? ` · now ${students[0].cancel}/${CARD_PER_ONE}` : `: ${students.filter((s) => s.cancel != null).map((s) => s.name).join(', ')}`}
          </motion.span>
        )}
        {students.some((s) => s.five) && (
          <motion.p className="cr-xflash__five" initial={still ? false : { scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 1.7, type: 'spring', stiffness: 300, damping: 12 }}>
            5th excellence – grade 5 or a mini test skip!{many ? ` ${students.filter((s) => s.five).map((s) => s.name).join(', ')}` : ''}
          </motion.p>
        )}
      </motion.div>
    </motion.div>,
    document.body,
  )
}
