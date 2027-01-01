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

// known: amit (utoljára) tudtál · tricky: amit balra húztál – két külön alkalommal elsőre kell tudni, hogy kikerüljön
const KEY = 'cr-cards-known'
const TKEY = 'cr-cards-tricky'
const SKEY = 'cr-cards-scope'
const KKEY = 'cr-cards-kinds'
const load = (k) => { try { return JSON.parse(localStorage.getItem(k) || '{}') } catch { return {} } }
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* */ } }
const shuffle = (a) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]] } return x }
const BATCHES = [[20, '20'], [50, '50'], [0, 'All']]
const TRICKY_PASSES = 2

// ── Indító kártya a Prep lap tetején ──
export function PracticeCards({ codes = [], unit = null }) {
  const all = useCards()
  // a választás (lecke és/vagy tetszőleges unitok, kártyatípusok) tartósan megmarad, amíg át nem állítod
  const [sel, setSelS] = useState(() => { const v = load(SKEY); return { lesson: v.lesson ?? true, units: Array.isArray(v.units) ? v.units : [] } })
  const setSel = (f) => setSelS((o) => { const n = typeof f === 'function' ? f(o) : f; save(SKEY, n); return n })
  const [kinds, setKindsS] = useState(() => { try { const v = JSON.parse(localStorage.getItem(KKEY) || 'null'); return Array.isArray(v) ? v : ['teach', 'words', 'grammar'] } catch { return ['teach', 'words', 'grammar'] } })
  const setKinds = (f) => setKindsS((o) => { const n = typeof f === 'function' ? f(o) : f; try { localStorage.setItem(KKEY, JSON.stringify(n)) } catch { /* */ } return n })
  const [batch, setBatch] = useState(20)
  const [run, setRun] = useState(null)
  const [known, setKnownS] = useState(() => load(KEY))
  const [tricky, setTrickyS] = useState(() => load(TKEY))
  const setKnown = (k) => { setKnownS(k); save(KEY, k) }
  const setTricky = (t) => { setTrickyS(t); save(TKEY, t) }
  const pool = useMemo(() => {
    if (!all) return []
    return all.filter((c) => (sel.lesson && codes.includes(c.l)) || (c.unit != null && sel.units.includes(c.unit)))
  }, [all, sel, codes])
  const unitNs = useMemo(() => [...new Set((all || []).map((c) => c.unit).filter((n) => n >= 1))].sort((a, b) => a - b), [all])
  const seen = (c) => known[c.id] || tricky[c.id]
  const counts = useMemo(() => Object.fromEntries(KINDS.map((k) => {
    const xs = pool.filter((c) => c.kind === k.id)
    return [k.id, { n: xs.length, done: xs.filter((c) => known[c.id] || tricky[c.id]).length }]
  })), [pool, known, tricky])
  const chosen = pool.filter((c) => kinds.includes(c.kind))
  const todo = chosen.filter((c) => !seen(c)) // sorrendben (unit, lecke) – így semmi nem marad ki
  const trickyAll = useMemo(() => (all || []).filter((c) => tricky[c.id]), [all, tricky])
  if (!all || !all.length) return null
  const toggle = (id) => setKinds((ks) => (ks.includes(id) ? ks.filter((k) => k !== id) : [...ks, id]))
  const take = (xs) => (batch ? xs.slice(0, batch) : xs)
  const startNext = () => setRun({ cards: shuffle(take(todo.length ? todo : chosen)), mode: 'learn' })
  const startTricky = () => setRun({ cards: shuffle(trickyAll), mode: 'tricky' })
  const lessonLabel = codes.length ? codes.join(', ') : 'this lesson'
  const pickLabel = [sel.lesson && codes.length ? `Lesson ${lessonLabel}` : '', sel.units.length ? `Unit${sel.units.length > 1 ? 's' : ''} ${sel.units.join(' + ')}` : ''].filter(Boolean).join(' + ') || 'Pick the lesson or one or more units'
  const doneN = chosen.length - todo.length
  const nextN = take(todo.length ? todo : chosen).length
  const trickyKinds = KINDS.map((k) => [k, trickyAll.filter((c) => c.kind === k.id).length]).filter(([, n]) => n)
  const reset = () => {
    if (!window.confirm(`Start these ${chosen.length} cards from zero? (Tricky cards stay.)`)) return
    const k = { ...known }; chosen.forEach((c) => { delete k[c.id] }); setKnown(k)
  }
  return (
    <section className="cr-pc">
      <div className="cr-pc__top">
        <motion.span className="cr-pc__tile" animate={{ rotate: [-6, 4, -6] }} transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}><Art name="prep" className="cr-art" /></motion.span>
        <div>
          <h3>Practice cards</h3>
          <p>Go through every card · swipe right if you know it, left and it goes to Tricky cards</p>
        </div>
      </div>
      <div className="cr-pc__scope" role="group" aria-label="Which cards – combine the lesson and any units">
        {codes.length > 0 && <button type="button" aria-pressed={sel.lesson} className={`is-lesson${sel.lesson ? ' is-on' : ''}`} onClick={() => setSel((o) => ({ ...o, lesson: !o.lesson }))}>{lessonLabel}</button>}
        <span className="cr-pc__units">
          {unitNs.map((n) => (
            <button key={n} type="button" aria-pressed={sel.units.includes(n)} aria-label={`Unit ${n}`} title={unit != null && n > unit ? `Unit ${n} · not taught yet` : `Unit ${n}`}
              className={`${sel.units.includes(n) ? 'is-on' : ''}${unit != null && n > unit ? ' is-later' : ''}`}
              onClick={() => setSel((o) => ({ ...o, units: o.units.includes(n) ? o.units.filter((x) => x !== n) : [...o.units, n].sort((a, b) => a - b) }))}>{n}</button>
          ))}
        </span>
        {unit != null && <button type="button" className="cr-pc__sofar" onClick={() => setSel({ lesson: false, units: unitNs.filter((n) => n <= unit) })}>All so far</button>}
      </div>
      <p className="cr-pc__sel">{pickLabel}</p>
      <div className="cr-pc__kinds">
        {KINDS.filter((k) => counts[k.id].n > 0).map((k) => {
          const ct = counts[k.id]
          return (
            <button key={k.id} type="button" className={kinds.includes(k.id) ? 'is-on' : ''} style={{ '--kc': k.c, '--kp': ct.n ? `${Math.round((ct.done / ct.n) * 100)}%` : '0%' }} disabled={!ct.n} aria-pressed={kinds.includes(k.id)} onClick={() => toggle(k.id)}>
              <span className="cr-pc__ktile"><Art name={k.art} className="cr-art" /></span>
              <b>{k.label}</b><small>{ct.n ? `${ct.done} / ${ct.n} done` : 'none here'}</small>
              {ct.n > 0 && <i className="cr-pc__kbar" aria-hidden />}
            </button>
          )
        })}
      </div>
      <div className="cr-pc__go">
        <span className="cr-pc__stat">
          {chosen.length ? (todo.length ? <><b>{doneN}</b> / {chosen.length} done · {todo.length} to go</> : <><b>All {chosen.length} done</b> <Art name="party" className="cr-art cr-art--xs" /></>) : 'Pick a set of cards'}
          {chosen.length > 0 && doneN > 0 && <button type="button" className="cr-pc__link" onClick={reset}>Start over</button>}
        </span>
        <span className="cr-pc__batch" role="radiogroup" aria-label="Cards per go">
          {BATCHES.map(([n, label]) => <button key={label} type="button" role="radio" aria-checked={batch === n} className={batch === n ? 'is-on' : ''} onClick={() => setBatch(n)}>{label}</button>)}
        </span>
        <button type="button" className="cr-pc__start" disabled={!chosen.length} onClick={startNext}>{!todo.length ? `Go through ${nextN} again` : doneN ? `Next ${nextN}` : `Start · ${nextN}`}</button>
      </div>
      <div className={`cr-pc__tricky${trickyAll.length ? '' : ' is-empty'}`}>
        <span className="cr-pc__ttile"><Art name="energy" className="cr-art" /></span>
        <div>
          <b>Tricky cards{trickyAll.length > 0 && <em className="cr-pc__tcount">{trickyAll.length}</em>}</b>
          <small>{trickyAll.length ? trickyKinds.map(([k, n]) => `${k.label} ${n}`).join(' · ') : 'Cards you swipe left collect here, from every unit and type.'}</small>
        </div>
        {trickyAll.length > 0 && <button type="button" className="cr-pc__start" onClick={startTricky}>Practise</button>}
      </div>
      <AnimatePresence>{run && <Deck cards={run.cards} mode={run.mode} known={known} tricky={tricky} setKnown={setKnown} setTricky={setTricky} onClose={() => setRun(null)} />}</AnimatePresence>
    </section>
  )
}

// ── A pakli: körök, húzás, fordítás ──
function Deck({ cards, mode, known, tricky, setKnown, setTricky, onClose }) {
  const [round, setRound] = useState(1)
  const [queue, setQueue] = useState(cards)
  const [i, setI] = useState(0)
  const [again, setAgain] = useState([])
  const [got, setGot] = useState(0)
  const [flip, setFlip] = useState(false)
  const [streak, setStreak] = useState(0)
  const [hist, setHist] = useState([])
  const [out, setOut] = useState(0)
  const [added, setAdded] = useState(0)
  const [freed, setFreed] = useState(0)
  const c = queue[i]
  const doneRound = i >= queue.length
  const total = cards.length

  const decide = (ok) => {
    if (!c) return
    setOut(ok ? 1 : -1)
    setHist((h) => [...h, { i, ok, c, k: known[c.id], t: tricky[c.id] }])
    if (ok) {
      setGot((g) => g + 1); setStreak((s) => s + 1); setKnown({ ...known, [c.id]: Date.now() }); play('positive')
      // a Tricky pakliból csak az elsőre tudott kártya halad kifelé (körönként legfeljebb egyszer)
      if (tricky[c.id] && round === 1) { const t = { ...tricky }; if (t[c.id] <= 1) { delete t[c.id]; setFreed((f) => f + 1) } else t[c.id] -= 1; setTricky(t) }
    } else {
      setAgain((a) => [...a, c]); setStreak(0); play('negative')
      const k = { ...known }; delete k[c.id]; setKnown(k)
      if (!tricky[c.id] || tricky[c.id] < TRICKY_PASSES) { if (!tricky[c.id]) setAdded((n) => n + 1); setTricky({ ...tricky, [c.id]: TRICKY_PASSES }) }
    }
    setFlip(false)
    setI((n) => n + 1)
  }
  const undo = () => {
    const last = hist[hist.length - 1]
    if (!last || last.i !== i - 1) return
    setHist((h) => h.slice(0, -1))
    if (last.ok) setGot((g) => g - 1); else setAgain((a) => a.slice(0, -1))
    const k = { ...known }; if (last.k) k[last.c.id] = last.k; else delete k[last.c.id]; setKnown(k)
    const t = { ...tricky }; if (last.t) t[last.c.id] = last.t; else delete t[last.c.id]; setTricky(t)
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
          <span className="cr-deck__round">{mode === 'tricky' ? 'Tricky · ' : ''}Round {round}</span>
          <div className="cr-deck__bar" aria-label={`${got} of ${total} learned`}><i style={{ width: `${pct}%` }} /></div>
          <span className="cr-deck__pills">
            <span className="is-again">↺ {again.length}</span>
            <span className="is-got">✓ {got}</span>
          </span>
        </header>
        <div className="cr-deck__stage">
          {doneRound ? (
            <RoundEnd round={round} got={got} total={total} again={again.length} mode={mode} added={added} freed={freed} left={Object.keys(tricky).length} onNext={nextRound} onClose={onClose} />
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
        {streak >= 3 && !doneRound && <motion.p key={streak} className="cr-deck__streak" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}><Art name="fire" className="cr-art cr-art--xs" /> {streak} in a row</motion.p>}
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

function RoundEnd({ round, got, total, again, mode, added, freed, left, onNext, onClose }) {
  const all = again === 0
  const stars = all ? 3 : got / total >= 0.6 ? 2 : 1
  useEffect(() => { play(all ? 'applause' : 'phase') }, [all])
  return (
    <motion.div className="cr-deck__end" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
      <motion.span className="cr-deck__mascot" animate={{ y: [0, -14, 0], rotate: [-4, 4, -4] }} transition={{ duration: 1.2, repeat: Infinity }}><Art name="prep" className="cr-art" /></motion.span>
      <p className="cr-deck__stars" aria-label={`${stars} of 3 stars`}>{[1, 2, 3].map((s) => <motion.span key={s} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.15 * s, type: 'spring' }} className={s <= stars ? 'is-on' : ''}>★</motion.span>)}</p>
      <h3>{all ? (round === 1 ? 'You knew them all!' : 'All done – well practised!') : `Round ${round} done`}</h3>
      <p>{all ? `${total} cards learned.` : `${got} of ${total} learned · ${again} to practise again`}</p>
      {(mode === 'tricky' ? all && <p className="cr-deck__tnote">{freed ? `${freed} left Tricky cards for good · ` : ''}{left ? `${left} still tricky – a card leaves after you know it first time on two different goes` : 'No tricky cards left!'}</p> : added > 0 && <p className="cr-deck__tnote">{added} new in Tricky cards – practise them later, mixed with the others</p>)}
      <div className="cr-deck__endbtns">
        {!all && <button type="button" className="cr-pc__start" onClick={onNext}>Practise the {again} again</button>}
        <button type="button" className={all ? 'cr-pc__start' : 'cr-pc__soft'} onClick={onClose}>Finish</button>
      </div>
    </motion.div>
  )
}
