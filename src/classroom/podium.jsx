import { useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import Avatar from './Avatar.jsx'
import { dayKey, pickName } from './model.js'

/*
  Óra végi dobogó: az adott napon (órán) a legtöbb pontot gyűjtők teljes képernyőn.
  Azonos pontszámú diákok közös fokra kerülnek (így egy fokon többen is állhatnak).
*/
export function TrophyIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 4h8v5a4 4 0 0 1-8 0V4z" /><path d="M8 6H5a1 1 0 0 0-1 1c0 2 1.5 3.5 4 4" /><path d="M16 6h3a1 1 0 0 1 1 1c0 2-1.5 3.5-4 4" /><path d="M12 13v4M8.5 20h7M10 17h4" />
    </svg>
  )
}

// A nap pontjai diákonként, a legjobb 3 különböző pontszám (helyezés) szerint csoportosítva
export function podiumOf(doc, day = dayKey()) {
  const total = {}
  for (const e of doc.events || []) {
    if (dayKey(new Date(e.t)) !== day) continue
    total[e.s] = (total[e.s] || 0) + e.v
  }
  const groups = new Map()
  for (const s of doc.students) {
    const v = total[s.id] || 0
    if (v > 0) groups.set(v, [...(groups.get(v) || []), s])
  }
  return [...groups.entries()].sort((a, b) => b[0] - a[0]).slice(0, 3)
    .map(([points, students], i) => ({ place: i + 1, points, students }))
}

// Minden olyan nap, amelyen valaki (valakik) az 1. helyen végzett: [{ day, t, ids, points }]
export function podiumWins(doc) {
  const perDay = new Map()
  for (const e of doc.events || []) {
    const d = dayKey(new Date(e.t))
    const day = perDay.get(d) || {}
    day[e.s] = (day[e.s] || 0) + e.v
    perDay.set(d, day)
  }
  const out = []
  for (const [day, tot] of perDay) {
    const known = Object.entries(tot).filter(([id, v]) => v > 0 && doc.students.some((s) => s.id === id))
    if (!known.length) continue
    const top = Math.max(...known.map(([, v]) => v))
    out.push({ day, t: new Date(`${day}T12:00`).getTime(), ids: known.filter(([, v]) => v === top).map(([id]) => id), points: top })
  }
  return out.sort((a, b) => a.t - b.t)
}

const MEDAL = { 1: '#F2C14E', 2: '#C9CED6', 3: '#D98A4A' }
const CONFETTI = ['#E4572E', '#F2C14E', '#4C9F70', '#3E7CB1', '#B65FCF', '#fff']

export default function Podium({ doc, day, onClose }) {
  // day: az óra napja (az óraterv Overall evaluation lépéséből); alapból a mai nap
  const places = useMemo(() => podiumOf(doc, day || undefined), [doc, day])
  // teljes képernyő (ha a böngésző engedi) + Esc
  useEffect(() => {
    try { document.documentElement.requestFullscreen?.().catch(() => {}) } catch { /* nem támogatott */ }
    const esc = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('keydown', esc)
      try { if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}) } catch { /* nem támogatott */ }
    }
  }, [onClose])
  const confetti = useMemo(() => Array.from({ length: 46 }, (_, i) => ({
    left: Math.random() * 100, delay: Math.random() * 4, dur: 4 + Math.random() * 4,
    color: CONFETTI[i % CONFETTI.length], round: i % 3 === 0, w: 6 + Math.random() * 8,
  })), [])
  // sorrend a dobogón: 2. – 1. – 3.
  const order = [2, 1, 3].map((p) => places.find((x) => x.place === p)).filter(Boolean)
  const delayOf = { 3: 0.3, 2: 1.0, 1: 1.8 }

  return (
    <div className="cr-podium" role="dialog" aria-modal="true" aria-label="Lesson podium">
      <div className="cr-podium__confetti" aria-hidden="true">
        {confetti.map((c, i) => (
          <i key={i} className={c.round ? 'is-round' : ''} style={{ left: `${c.left}%`, width: c.w, height: c.round ? c.w : c.w * 0.5, background: c.color, animationDelay: `${c.delay}s`, animationDuration: `${c.dur}s` }} />
        ))}
      </div>
      <button className="cr-podium__close" onClick={onClose} aria-label="Close podium" title="Close (Esc)">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
      <h2 className="cr-podium__title">Top of the lesson!</h2>
      {places.length === 0 ? (
        <p className="cr-podium__empty">No points have been given in this lesson yet.</p>
      ) : (
        <div className="cr-podium__stage">
          {order.map((pl) => (
            <motion.div key={pl.place} className={`cr-podium__col is-p${pl.place}`}
              initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: delayOf[pl.place], type: 'spring', stiffness: 120, damping: 16 }}>
              <div className="cr-podium__who">
                {pl.students.map((s) => (
                  <div key={s.id} className="cr-podium__one">
                    <span className="cr-podium__face"><Avatar a={s.avatar} /></span>
                    <b>{pickName(s, doc.students)}</b>
                  </div>
                ))}
              </div>
              <div className="cr-podium__block">
                <span className="cr-podium__medal" style={{ background: MEDAL[pl.place] }}>{pl.place}</span>
                <strong>{pl.points}</strong>
                <small>point{pl.points === 1 ? '' : 's'}</small>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
