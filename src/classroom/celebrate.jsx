import { Mascot } from './mascot.jsx'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'
import Avatar from './Avatar.jsx'
import { Art } from './art.jsx'
import { play } from './ui.jsx'
import './celebrate.css'

// Élményelemek az osztályjátékokhoz: teljes képernyős „Yes!” konfetti / vicces „Oops!” jó és rossz válasznál,
// és a játékot záró örömképernyő (a győztes csapat ünneplése, taps a második helyezettnek).
const COLORS = ['#FFD25A', '#FF7A6B', '#6BC8FF', '#8FE3A6', '#C79BFF', '#FFFFFF']

function Confetti({ n = 70, spread = 1, loop = false }) {
  const bits = useMemo(() => Array.from({ length: n }, (_, i) => ({
    x: (Math.random() - 0.5) * 120 * spread, r: Math.random() * 720 - 360, d: 0.9 + Math.random() * 1.3, delay: Math.random() * (loop ? 2.5 : 0.25),
    c: COLORS[i % COLORS.length], w: 8 + Math.random() * 8, round: Math.random() < 0.3, left: 50 + (Math.random() - 0.5) * 20,
  })), [n, spread, loop])
  return (
    <div className="cr-cel__confetti" aria-hidden>
      {bits.map((b, i) => (
        <motion.i key={i} style={{ left: `${b.left}%`, background: b.c, width: b.w, height: b.round ? b.w : b.w * 0.45, borderRadius: b.round ? '50%' : 2 }}
          initial={{ y: '-10vh', x: 0, rotate: 0, opacity: 1 }}
          animate={{ y: '110vh', x: `${b.x}vw`, rotate: b.r, opacity: [1, 1, 0.8] }}
          transition={{ duration: b.d * (loop ? 2.2 : 1.5), delay: b.delay, ease: 'easeIn', repeat: loop ? Infinity : 0 }} />
      ))}
    </div>
  )
}

// egy rövid jelenet (kb. 1,4 mp), nem kattintható át – a játék alatta folytatódik
export function Burst({ kind, text, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, kind === 'yes' ? 1500 : 1300); return () => clearTimeout(t) }, [kind, onDone])
  return createPortal(
    <div className={`cr-cel__burst is-${kind}`} aria-live="polite">
      {kind === 'yes' && <Confetti />}
      <motion.b className="cr-cel__word"
        initial={kind === 'yes' ? { scale: 0.3, rotate: -8, opacity: 0 } : { scale: 1.6, opacity: 0 }}
        animate={kind === 'yes' ? { scale: [0.3, 1.15, 1], rotate: [-8, 4, 0], opacity: 1 } : { scale: 1, opacity: 1, rotate: [0, -7, 6, -4, 3, 0], x: [0, -18, 16, -10, 6, 0] }}
        transition={{ duration: kind === 'yes' ? 0.55 : 0.7 }}>
        {text || (kind === 'yes' ? 'Yes!' : 'Oops!')}
      </motion.b>
      {kind === 'oops' && <motion.span className="cr-cel__face" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 }}><Mascot name={['Worried x', 'Confused x', 'Embarrassed x', 'Miserable x'][Math.floor(Math.random() * 4)]} color="#FFD25A" size={120} /></motion.span>}
    </div>,
    document.body,
  )
}

// useBurst(): [jelenet, fire('yes' | 'oops', szöveg?)] – a hanggal együtt
export function useBurst() {
  const [b, setB] = useState(null)
  const fire = useCallback((kind, text) => { play(kind === 'yes' ? 'positive' : 'negative'); setB({ kind, text, id: Date.now() }) }, [])
  const node = b ? <Burst key={b.id} kind={b.kind} text={b.text} onDone={() => setB(null)} /> : null
  return [node, fire]
}

// a játékot záró örömképernyő: teams = [{ name, color, score, ids }], byId = { id: diák }
// döntetlen: „It’s a tie!” – egy nyakkendő (tie) hull le és leng, a csíkjai a holtversenyes csapatok színei
function Necktie({ colors }) {
  const id = 'tie' + colors.join('').replace(/#/g, '')
  const stripes = []
  for (let k = 0; k < 9; k++) stripes.push(<rect key={k} x="-20" y={20 + k * 14} width="140" height="7" fill={colors[k % colors.length]} transform="rotate(-30 50 80)" />)
  return (
    <motion.div className="cr-cel__necktie" initial={{ y: -260, rotate: 0 }} animate={{ y: 0, rotate: [0, 14, -10, 6, -3, 0] }} transition={{ y: { type: 'spring', stiffness: 140, damping: 11 }, rotate: { duration: 2.2, delay: 0.4, ease: 'easeInOut' } }}>
      <svg viewBox="0 0 100 160" aria-hidden>
        <defs><clipPath id={id}><path d="M38 22 L62 22 L56 36 L70 128 L50 154 L30 128 L44 36 Z" /></clipPath></defs>
        <path d="M30 4 L70 4 L64 22 L36 22 Z" fill={colors[0]} stroke="#241422" strokeWidth="3" strokeLinejoin="round" />
        <path d="M38 22 L62 22 L56 36 L70 128 L50 154 L30 128 L44 36 Z" fill="#fff" />
        <g clipPath={`url(#${id})`}>{stripes}</g>
        <path d="M38 22 L62 22 L56 36 L70 128 L50 154 L30 128 L44 36 Z" fill="none" stroke="#241422" strokeWidth="3" strokeLinejoin="round" />
        <path d="M44 36 L56 36" stroke="#241422" strokeWidth="2.5" />
      </svg>
    </motion.div>
  )
}

export function Finale({ title, teams, byId, nameOf = (s) => s.first, onGive, given, onBack, onNew, onClose }) {
  const sorted = [...teams].sort((a, b) => b.score - a.score)
  const top = sorted[0]?.score || 0
  const win = top > 0 ? sorted.filter((t) => t.score === top) : []
  const rest = sorted.filter((t) => !win.includes(t))
  const second = rest.length ? rest.filter((t) => t.score === rest[0].score) : []
  const others = rest.filter((t) => !second.includes(t))
  const ids = win.flatMap((t) => t.ids)
  useEffect(() => { play(win.length ? 'finish-run' : 'applause') }, [win.length])
  return createPortal(
    <div className="cr-cel__finale">
      {win.length > 0 && <Confetti n={90} spread={1.4} loop />}
      <div className="cr-cel__inner">
        <p className="cr-cel__kick">{title}</p>
        {win.length ? (
          <>
            {win.length > 1 ? <Necktie colors={win.map((t) => t.color)} /> : (
              <motion.div className="cr-cel__trophy" initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 12 }}>
                <Art name="trophy" className="cr-art" />
              </motion.div>
            )}
            <motion.h2 initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.25 }}>
              {win.length > 1 ? <span className="cr-cel__tie">It’s a <em>tie</em>!</span> : 'Congratulations, '}{win.length > 1 && <br />}{win.map((t) => <span key={t.name} style={{ '--tc': t.color }}>{t.name}</span>).reduce((a, x, i) => (i ? [...a, ' & ', x] : [x]), [])}!
            </motion.h2>
            {win.length > 1 && <motion.p className="cr-cel__tiesub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}>Tied on {top} point{top === 1 ? '' : 's'} – everybody in {win.length === 2 ? 'both teams' : 'these teams'} gets +½.</motion.p>}
            <div className={`cr-cel__winners${win.length > 1 ? ' is-tied' : ''}`}>
              {win.map((t) => (
                <div key={t.name} className="cr-cel__team is-win" style={{ '--tc': t.color }}>
                  <motion.span className="cr-cel__masc" initial={{ scale: 0 }} animate={{ scale: 1, rotate: [0, -8, 8, 0] }} transition={{ delay: 0.5, rotate: { duration: 1.2, repeat: Infinity, repeatDelay: 0.8 } }}><Mascot name={t.name} color={t.color} size={70} /></motion.span>
                  <b>{t.score}</b>
                  <ul>{t.ids.filter((id) => byId[id]).map((id, i) => (
                    <motion.li key={id} animate={{ y: [0, -14, 0] }} transition={{ duration: 0.7, repeat: Infinity, delay: (i % 6) * 0.1, repeatDelay: 0.6 }}>
                      <Avatar a={byId[id].avatar} /><small>{nameOf(byId[id])}</small>
                    </motion.li>
                  ))}</ul>
                </div>
              ))}
            </div>
          </>
        ) : <h2>Great game, everybody!</h2>}
        {second.length > 0 && (
          <motion.div className="cr-cel__second" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
            <motion.span className="cr-cel__clap" animate={{ rotate: [0, -12, 12, -12, 0], scale: [1, 1.15, 1] }} transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 0.4 }}><Art name="clap" className="cr-art" /></motion.span>
            <p>A big round of applause for {second.map((t) => <b key={t.name} style={{ '--tc': t.color }}>{t.name}</b>).reduce((a, x, i) => (i ? [...a, ' & ', x] : [x]), [])} – {second[0].score} point{second[0].score === 1 ? '' : 's'}!</p>
          </motion.div>
        )}
        {others.length > 0 && <p className="cr-cel__others">{others.map((t) => `${t.name} · ${t.score}`).join('   ')}</p>}
        <div className="cr-cel__btns">
          {onGive && ids.length > 0 && <button className="cr-cel__go" disabled={given} onClick={() => onGive(ids)}>{given ? `✓ +½ given to ${ids.length}` : `Give +½ game win to ${ids.length} student${ids.length > 1 ? 's' : ''}`}</button>}
          {onNew && <button className="cr-cel__ghost" onClick={onNew}>New game</button>}
          {onBack && <button className="cr-cel__ghost" onClick={onBack}>Back</button>}
          {onClose && <button className="cr-cel__ghost" onClick={onClose}>Close</button>}
        </div>
      </div>
    </div>,
    document.body,
  )
}

// „You got me!”: a meggyőző csapat diákjai kupacba ugranak a tanárra (kb. 2,8 mp, nem kattintható át)
export function PileScene({ kids, color = '#FFD25A', text, onDone }) {
  useEffect(() => { play('positive'); const t = setTimeout(onDone, 2900); return () => clearTimeout(t) }, [onDone])
  const list = kids.slice(0, 12)
  // a kupac: alul szélesebb sorok (4–3–3–2), mindenki kicsit elcsúszva, mintha ráugrott volna
  const rows = [4, 3, 3, 2]
  const spots = []
  rows.forEach((n, r) => { for (let k = 0; k < n; k++) spots.push({ x: (k - (n - 1) / 2) * 64 + ((r * 7 + k * 13) % 11) - 5, y: -r * 46, rot: ((k * 37 + r * 19) % 30) - 15 }) })
  const land = 0.25 + list.length * 0.16
  return createPortal(
    <div className="cr-cel__pile" style={{ '--tc': color }} aria-live="polite">
      <motion.b className="cr-cel__pileword" initial={{ scale: 0.3, opacity: 0, rotate: -6 }} animate={{ scale: [0.3, 1.12, 1], opacity: 1, rotate: [-6, 3, 0] }} transition={{ delay: land, duration: 0.5 }}>{text}</motion.b>
      <div className="cr-cel__pilestage">
        {list.map((a, i) => (
          <motion.span key={i} className="cr-cel__jumper" style={{ zIndex: 20 - i }}
            initial={{ x: (i % 2 ? 1 : -1) * (220 + (i % 3) * 60), y: -520, rotate: (i % 2 ? 1 : -1) * 120, opacity: 0 }}
            animate={{ x: spots[i].x, y: [-520, spots[i].y - 150, spots[i].y - 118], rotate: spots[i].rot, opacity: 1, scaleY: [1, 1, 0.82, 1] }}
            transition={{ delay: 0.15 + i * 0.16, duration: 0.55, ease: 'easeIn' }}>
            <Avatar a={a} />
          </motion.span>
        ))}
        <motion.span className="cr-cel__teacher" animate={{ scaleY: [1, 1, 0.78, 0.86], scaleX: [1, 1, 1.12, 1.08] }} transition={{ duration: land + 0.3, times: [0, 0.2, 0.9, 1] }}>
          <Art name="teacher" className="cr-art" />
          <motion.i initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: land }}>oof!</motion.i>
        </motion.span>
      </div>
      <Confetti n={50} />
    </div>,
    document.body,
  )
}
