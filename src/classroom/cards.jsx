import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useTransform, animate } from 'framer-motion'
import { FullScreen, play } from './ui.jsx'
import { Art } from './art.jsx'
import './cards.css'

// Gyakorlókártyák – CSAK tanári nézet (a Prep lap tetején). Quizlet-szerűen: koppintásra fordul,
// jobbra húzva „Got it”, balra „Again” (a következő körben újra jön). A tudott kártyák csak ezen az eszközön
// maradnak meg (localStorage). Tartalom: a meglévő anyagból (/api/curriculum?cards=1), semmi új.

export const KINDS = [
  { id: 'teach', label: 'Teaching', sub: 'situations for you', art: 'prep', c: '#E9E2F6' },
  { id: 'words', label: 'Words', sub: 'unit vocabulary', art: 'vocabulary', c: '#E1F0E4' },
  { id: 'grammar', label: 'Grammar', sub: 'fix the sentence', art: 'grammar', c: '#FCE6D8' },
  { id: 'quiz', label: 'Quiz', sub: 'game questions', art: 'quiz', c: '#FFF0C4' },
  { id: 'culture', label: 'Culture', sub: 'did you know?', art: 'reading', c: '#DFECF8' },
  { id: 'idioms', label: 'Idioms', sub: 'of the unit', art: 'speaking', c: '#F8E0EB' },
]
const kindOf = (id) => KINDS.find((k) => k.id === id) || KINDS[0]

let cache = null
let waiting = null
function useCards() {
  const [list, setList] = useState(cache)
  useEffect(() => {
    if (cache) return undefined
    let off = false
    waiting = waiting || fetch('/api/curriculum?cards=1', { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : null)).then((j) => { cache = j?.cards || []; return cache }).catch(() => [])
    waiting.then((c) => { if (!off) setList(c) })
    return () => { off = true }
  }, [])
  return list
}

const KEY = 'cr-cards-known'
const loadKnown = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') } catch { return {} } }
const saveKnown = (k) => { try { localStorage.setItem(KEY, JSON.stringify(k)) } catch { /* */ } }
const shuffle = (a) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]] } return x }

// ── Indító kártya a Prep lap tetején ──
export function PracticeCards({ codes = [], unit = null }) {
  const all = useCards()
  const [scope, setScope] = useState('lesson')
  const [kinds, setKinds] = useState(['teach', 'words', 'grammar'])
  const [run, setRun] = useState(null)
  const [known, setKnown] = useState(loadKnown)
  const pool = useMemo(() => {
    if (!all) return []
    return all.filter((c) => {
      if (scope === 'lesson') return codes.includes(c.l)
      if (scope === 'unit') return c.unit === unit
      return c.unit != null && c.unit >= 1 && (unit == null || c.unit <= unit)
    })
  }, [all, scope, codes, unit])
  const counts = useMemo(() => Object.fromEntries(KINDS.map((k) => [k.id, pool.filter((c) => c.kind === k.id).length])), [pool])
  const chosen = pool.filter((c) => kinds.includes(c.kind))
  const todo = chosen.filter((c) => !known[c.id])
  if (!all || !all.length) return null
  const toggle = (id) => setKinds((ks) => (ks.includes(id) ? ks.filter((k) => k !== id) : [...ks, id]))
  const start = (onlyNew) => setRun(shuffle(onlyNew && todo.length ? todo : chosen).slice(0, 40))
  const lessonLabel = codes.length ? codes.join(', ') : 'this lesson'
  return (
    <section className="cr-pc">
      <div className="cr-pc__top">
        <motion.span className="cr-pc__tile" animate={{ rotate: [-6, 4, -6] }} transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}><Art name="prep" className="cr-art" /></motion.span>
        <div>
          <h3>Practice cards</h3>
          <p>Tap to flip · swipe right if you know it, left to see it again</p>
        </div>
      </div>
      <div className="cr-pc__scope" role="radiogroup" aria-label="Which cards">
        {[['lesson', lessonLabel], ['unit', unit != null ? `Unit ${unit}` : 'This unit'], ['mix', unit ? `Mix · Units 1–${unit}` : 'Mix · all units']].map(([id, label]) => (
          <button key={id} type="button" role="radio" aria-checked={scope === id} className={scope === id ? 'is-on' : ''} onClick={() => setScope(id)}>{label}</button>
        ))}
      </div>
      <div className="cr-pc__kinds">
        {KINDS.map((k) => (
          <button key={k.id} type="button" className={kinds.includes(k.id) ? 'is-on' : ''} style={{ '--kc': k.c }} disabled={!counts[k.id]} aria-pressed={kinds.includes(k.id)} onClick={() => toggle(k.id)}>
            <span className="cr-pc__ktile"><Art name={k.art} className="cr-art" /></span>
            <b>{k.label}</b><small>{counts[k.id] ? `${counts[k.id]} cards` : 'none here'}</small>
          </button>
        ))}
      </div>
      <div className="cr-pc__go">
        <span className="cr-pc__stat">{chosen.length ? <><b>{chosen.length - todo.length}</b> / {chosen.length} learned</> : 'Pick a set of cards'}</span>
        {chosen.length > 0 && todo.length > 0 && todo.length < chosen.length && <button type="button" className="cr-pc__soft" onClick={() => start(false)}>All {chosen.length}</button>}
        <button type="button" className="cr-pc__start" disabled={!chosen.length} onClick={() => start(true)}>{todo.length && todo.length < chosen.length ? `Practise ${Math.min(todo.length, 40)} new` : 'Start'}</button>
      </div>
      <AnimatePresence>{run && <Deck cards={run} known={known} setKnown={(k) => { setKnown(k); saveKnown(k) }} onClose={() => setRun(null)} />}</AnimatePresence>
    </section>
  )
}

// ── A pakli: körök, húzás, fordítás ──
function Deck({ cards, known, setKnown, onClose }) {
  const [round, setRound] = useState(1)
  const [queue, setQueue] = useState(cards)
  const [i, setI] = useState(0)
  const [again, setAgain] = useState([])
  const [got, setGot] = useState(0)
  const [flip, setFlip] = useState(false)
  const [streak, setStreak] = useState(0)
  const [hist, setHist] = useState([])
  const [out, setOut] = useState(0)
  const c = queue[i]
  const doneRound = i >= queue.length
  const total = cards.length

  const decide = (ok) => {
    if (!c) return
    setOut(ok ? 1 : -1)
    setHist((h) => [...h, { i, ok, c }])
    if (ok) { setGot((g) => g + 1); setStreak((s) => s + 1); setKnown({ ...known, [c.id]: Date.now() }); play('positive') }
    else { setAgain((a) => [...a, c]); setStreak(0); play('negative') }
    setFlip(false)
    setI((n) => n + 1)
  }
  const undo = () => {
    const last = hist[hist.length - 1]
    if (!last || last.i !== i - 1) return
    setHist((h) => h.slice(0, -1))
    if (last.ok) { setGot((g) => g - 1); const k = { ...known }; delete k[last.c.id]; setKnown(k) } else setAgain((a) => a.slice(0, -1))
    setOut(0); setFlip(false); setI(i - 1)
  }
  const nextRound = () => { setQueue(shuffle(again)); setAgain([]); setI(0); setRound((r) => r + 1); setHist([]); setFlip(false) }

  useEffect(() => {
    const k = (e) => {
      if (e.target.closest?.('input, textarea')) return
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!doneRound) setFlip((f) => !f) }
      if (e.key === 'ArrowRight') decide(true)
      if (e.key === 'ArrowLeft') decide(false)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })

  const pct = Math.round((got / total) * 100)
  return (
    <FullScreen color="#FBF6EE" onClose={onClose} className="cr-deck">
      <div className="cr-deck__wrap" data-noswipe>
        <header className="cr-deck__head">
          <span className="cr-deck__round">Round {round}</span>
          <div className="cr-deck__bar" aria-label={`${got} of ${total} learned`}><i style={{ width: `${pct}%` }} /></div>
          <span className="cr-deck__pills">
            <span className="is-again">↺ {again.length}</span>
            <span className="is-got">✓ {got}</span>
          </span>
        </header>
        <div className="cr-deck__stage">
          {doneRound ? (
            <RoundEnd round={round} got={got} total={total} again={again.length} streak={streak} onNext={nextRound} onClose={onClose} />
          ) : (
            <>
              {queue[i + 1] && <div className="cr-deck__peek" style={{ '--kc': kindOf(queue[i + 1].kind).c }} aria-hidden />}
              <AnimatePresence initial={false} custom={out} mode="popLayout">
                <SwipeCard key={`${round}-${i}`} c={c} flip={flip} onFlip={() => setFlip((f) => !f)} onDecide={decide} />
              </AnimatePresence>
            </>
          )}
        </div>
        {!doneRound && (
          <footer className="cr-deck__btns">
            <button type="button" className="cr-deck__no" onClick={() => decide(false)}><span>✗</span>Again</button>
            <button type="button" className="cr-deck__undo" onClick={undo} disabled={!hist.length || hist[hist.length - 1].i !== i - 1} aria-label="Undo">↶</button>
            <button type="button" className="cr-deck__yes" onClick={() => decide(true)}><span>✓</span>Got it</button>
          </footer>
        )}
        {streak >= 3 && !doneRound && <motion.p key={streak} className="cr-deck__streak" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>🔥 {streak} in a row</motion.p>}
      </div>
    </FullScreen>
  )
}

function SwipeCard({ c, flip, onFlip, onDecide }) {
  const x = useMotionValue(0)
  const rot = useTransform(x, [-220, 220], [-14, 14])
  const yes = useTransform(x, [20, 120], [0, 1])
  const no = useTransform(x, [-120, -20], [1, 0])
  const moved = useRef(false)
  const k = kindOf(c.kind)
  return (
    <motion.div
      className="cr-deck__card"
      style={{ x, rotate: rot, '--kc': k.c }}
      drag="x"
      dragMomentum={false}
      onDragStart={() => { moved.current = true }}
      onDragEnd={(_, info) => {
        const go = info.offset.x > 110 || info.velocity.x > 700 ? 1 : info.offset.x < -110 || info.velocity.x < -700 ? -1 : 0
        if (go) onDecide(go > 0)
        else animate(x, 0, { type: 'spring', stiffness: 400, damping: 30 })
        setTimeout(() => { moved.current = false }, 50)
      }}
      onClick={() => { if (!moved.current) onFlip() }}
      initial={{ scale: 0.92, opacity: 0, y: 14 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      variants={{ gone: (dir) => ({ x: (dir || 1) * 520, rotate: (dir || 1) * 18, opacity: 0, transition: { duration: 0.28 } }) }}
      exit="gone"
      whileTap={{ cursor: 'grabbing' }}
      role="button"
      tabIndex={0}
      aria-label={flip ? 'Answer – tap to see the question' : 'Question – tap to see the answer'}
    >
      <motion.span className="cr-deck__stamp is-yes" style={{ opacity: yes }}>Got it</motion.span>
      <motion.span className="cr-deck__stamp is-no" style={{ opacity: no }}>Again</motion.span>
      <motion.div className="cr-deck__inner" animate={{ rotateY: flip ? 180 : 0 }} transition={{ duration: 0.45, ease: [0.3, 0.7, 0.3, 1] }}>
        <div className="cr-deck__face">
          <span className="cr-deck__tag"><Art name={k.art} className="cr-art" />{k.label}{c.tag && c.tag !== k.label ? ` · ${c.tag}` : ''}{c.l ? ` · ${c.l}` : c.unit ? ` · Unit ${c.unit}` : ''}</span>
          {c.ask && <p className="cr-deck__ask">{c.ask}</p>}
          <p className={`cr-deck__front${c.front.length > 140 ? ' is-long' : ''}`}>{c.front.split('\n').map((t, n) => <span key={n}>{t}</span>)}</p>
          <small className="cr-deck__hint">Tap to flip</small>
        </div>
        <div className="cr-deck__face is-back">
          <span className="cr-deck__tag"><Art name={k.art} className="cr-art" />Answer</span>
          <p className={`cr-deck__back${c.back.length > 140 ? ' is-long' : ''}`}>{c.back.split('\n').map((t, n) => <span key={n}>{t}</span>)}</p>
          {c.note && <p className="cr-deck__note">{c.note.split('\n').map((t, n) => <span key={n}>{t}</span>)}</p>}
          <small className="cr-deck__hint">Swipe → if you knew it · ← to see it again</small>
        </div>
      </motion.div>
    </motion.div>
  )
}

function RoundEnd({ round, got, total, again, onNext, onClose }) {
  const all = again === 0
  const stars = all ? 3 : got / total >= 0.6 ? 2 : 1
  useEffect(() => { play(all ? 'applause' : 'phase') }, [all])
  return (
    <motion.div className="cr-deck__end" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
      <motion.span className="cr-deck__mascot" animate={{ y: [0, -14, 0], rotate: [-4, 4, -4] }} transition={{ duration: 1.2, repeat: Infinity }}><Art name="prep" className="cr-art" /></motion.span>
      <p className="cr-deck__stars" aria-label={`${stars} of 3 stars`}>{[1, 2, 3].map((s) => <motion.span key={s} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.15 * s, type: 'spring' }} className={s <= stars ? 'is-on' : ''}>★</motion.span>)}</p>
      <h3>{all ? (round === 1 ? 'You knew them all!' : 'All done – well practised!') : `Round ${round} done`}</h3>
      <p>{all ? `${total} cards learned.` : `${got} of ${total} learned · ${again} to practise again`}</p>
      <div className="cr-deck__endbtns">
        {!all && <button type="button" className="cr-pc__start" onClick={onNext}>Practise the {again} again</button>}
        <button type="button" className={all ? 'cr-pc__start' : 'cr-pc__soft'} onClick={onClose}>Finish</button>
      </div>
    </motion.div>
  )
}
