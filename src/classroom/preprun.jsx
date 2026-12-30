import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Sheet } from './ui.jsx'
import { Art } from './art.jsx'

// Tanári gyakorló kör (CELTA-alapú) – CSAK tanári nézet, a Prep lapon leckénként.
// aim / ccq / error / icq: feleletválasztós (helyes + disztraktorok, keverve) · explain: szabad válasz, utána a minta. Visszajelzés magyarul.
let cache = null
function usePrepRun() {
  const [list, setList] = useState(cache)
  useEffect(() => {
    if (cache) return
    let off = false
    fetch('/api/curriculum?preprun=1', { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j) { cache = j.items; if (!off) setList(j.items) } }).catch(() => {})
    return () => { off = true }
  }, [])
  return list
}
const GAME = { aim: 'Lesson aim', ccq: 'Concept-checking question', error: 'Learner error', icq: 'Instruction-checking question', explain: 'Explain it simply' }
const shuffle = (a) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]] } return x }

function Run({ items, title, onClose }) {
  const deck = useMemo(() => items.map((x) => ({ ...x, opts: x.game === 'explain' ? null : shuffle([x.ok, ...x.bad]) })), [items])
  const [i, setI] = useState(0)
  // válaszok kérdésenként – vissza lehet lapozni, és a megoldás ott marad
  const [ans, setAns] = useState({})
  const cur = ans[i] || {}
  const pick = cur.pick || null
  const text = cur.text || ''
  const shown = !!cur.shown
  const setCur = (patch) => setAns((a) => ({ ...a, [i]: { ...(a[i] || {}), ...patch } }))
  const score = deck.reduce((n, d, k) => n + (d.opts && ans[k]?.pick === d.ok ? 1 : 0), 0)
  const x = deck[i]
  const done = i >= deck.length
  const answered = (k) => !!(ans[k]?.pick || ans[k]?.shown)
  const next = () => setI((n) => Math.min(deck.length, n + 1))
  const prev = () => setI((n) => Math.max(0, n - 1))
  const choose = (o) => { if (pick) return; setCur({ pick: o }) }
  return (
    <Sheet title="Prep run" color="#5B4B8A" icon={<span className="cr-herotile"><Art name="prep" className="cr-art" /></span>} wide onClose={onClose}>
      <div className="cr-pr">
        <p className="cr-pr__top">
          <b>{title}</b>
          <span className="cr-pr__nav">
            <button type="button" data-swipe-prev onClick={prev} disabled={i === 0} aria-label="Previous task">‹</button>
            <span>{done ? 'Done' : `${i + 1} / ${deck.length}`}</span>
            <button type="button" data-swipe-next onClick={next} disabled={done || !answered(i)} aria-label="Next task">›</button>
          </span>
          <span>Score {score}</span>
        </p>
        {done ? (
          <div className="cr-pr__end">
            <p className="cr-pr__big">{score} / {deck.filter((d) => d.opts).length}</p>
            <p className="cr-muted">The explain tasks are not scored – compare them with the model.</p>
            <button type="button" className="cr-pr__go" onClick={() => { setI(0); setAns({}) }}>Again</button>
          </div>
        ) : (
          <div className="cr-pr__card">
            <span className="cr-pr__kind">{GAME[x.game] || x.game} · {x.l}</span>
            <h3>{x.q}</h3>
            {x.opts ? (
              <div className="cr-pr__opts">
                {x.opts.map((o, k) => <button key={k} type="button" disabled={!!pick} className={pick ? (o === x.ok ? 'is-ok' : o === pick ? 'is-bad' : 'is-off') : ''} onClick={() => choose(o)}><i>{String.fromCharCode(65 + k)}</i>{o}</button>)}
              </div>
            ) : (
              <>
                <textarea className="cr-pr__text" rows={4} value={text} onChange={(e) => setCur({ text: e.target.value })} placeholder="Say it or type it – as you would explain it to a 15-year-old…" />
                {!shown && <button type="button" className="cr-pr__go" onClick={() => setCur({ shown: true })}>Show the model</button>}
                {shown && <div className="cr-pr__model"><b>Model</b><p>{x.ok}</p></div>}
              </>
            )}
            {(pick || shown) && (
              <div className={`cr-pr__fb${pick && pick !== x.ok ? ' is-bad' : ''}`}>
                {pick && <b>{pick === x.ok ? 'Igen, ez a legjobb.' : 'Nem egészen.'}</b>}
                <p>{x.fb}</p>
                <button type="button" className="cr-pr__go" onClick={next}>{i === deck.length - 1 ? 'Finish' : 'Next'}</button>
              </div>
            )}
          </div>
        )}
      </div>
    </Sheet>
  )
}

export function PrepRun({ codes }) {
  const list = usePrepRun()
  const [open, setOpen] = useState(false)
  const items = (list || []).filter((x) => codes.includes(x.l))
  if (!items.length) return null
  const kinds = [...new Set(items.map((x) => GAME[x.game] || x.game))]
  return (
    <section className="cr-prrun">
      <span className="cr-prrun__tile"><Art name="prep" className="cr-art" /></span>
      <div><h4>Prep run <small>{items.length} quick tasks · only you</small></h4><p>{kinds.join(' · ')}</p></div>
      <button type="button" className="cr-prrun__go" onClick={() => setOpen(true)}>Start</button>
      <AnimatePresence>{open && <Run items={items} title={`Prep run · ${codes.join(', ')}`} onClose={() => setOpen(false)} />}</AnimatePresence>
    </section>
  )
}
