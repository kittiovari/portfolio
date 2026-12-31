import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useKept } from './gamesave.jsx'
import { createPortal } from 'react-dom'
import Avatar from './Avatar.jsx'
import { Art } from './art.jsx'
import { FullScreen, Sheet, play } from './ui.jsx'
import { getPlan, isAbsent, newItem, projName, sortStudents } from './model.js'
import { fixEvent, trackFor, trackOf, trackOpts } from './track.js'
import { usePrep } from './prep.jsx'
import { MIN_ITEMS, QUIZ_WEIGHT, TYPES, bandsFor, mixQuiz, poolOf } from './quiz.js'
import { WORD_SRC, srcWords } from './wordsource.js'
import './quizbuilder.css'

// Quiz builder – röpdolgozat a kivetítőre: téma → Vocabulary quiz / Grammar quick test → 10 / 15 / 20 tétel → Project.
// A diákok papírra írnak; a kivetítésen opcionális visszaszámláló, „Show answers” a közös javításhoz,
// A/B két oszlopban (padtársak más sort írnak), a végén „Wings used”: ki váltott be egy szárnyat (+1 pont a lapra).
// Pontot, százalékot, jegyet az oldal nem vezet.
const KINDS = [
  { id: 'Vocabulary', label: 'Vocabulary quiz', art: 'vocabulary', note: 'Translation, definitions, gaps' },
  { id: 'Grammar', label: 'Grammar quick test', art: 'grammar', note: 'Correct it, choose the form, irregular verbs' },
]
const TIMERS = [0, 5, 10, 15]

export function QuizBuilder({ doc, update, lessonKey, unitNow = null, onClose }) {
  const [units, , irregular] = usePrep()
  const [sel, setSel] = useKept('sel', { units: unitNow != null ? [unitNow] : [], off: [], offPts: [], booster: false, irr: false })
  const [kind, setKind] = useKept('kind', 'Vocabulary')
  const [n, setN] = useKept('n', 10)
  const [ab, setAb] = useKept('ab', false)
  const [mins, setMins] = useKept('mins', 0)
  const [hu, setHu] = useKept('hu', false) // a rendhagyó igék magyar jelentése – csak kérésre
  const [offTypes, setOffTypes] = useKept('offTypes', []) // kikapcsolt feladattípusok (pl. Definition → word)
  const [quiz, setQuiz] = useKept('quiz', null) // { id, name, A, B? } – kivetítve
  const [printing, setPrinting] = useState(false)

  const mine = (units || []).filter((u) => sel.units.includes(u.n))
  const lessons = [...new Set(mine.flatMap((u) => (kind === 'Grammar' ? u.grammar.map((g) => g.l) : srcWords(u.words, u.ext, sel.src || 'book').map((w) => w.l))))].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
  const sets = [...new Set(mine.flatMap((u) => srcWords(u.words, u.ext, sel.src || 'book').map((w) => w.set).filter(Boolean)))]
  const points = [...new Set(mine.flatMap((u) => u.grammar.filter((g) => !sel.off.includes(g.l)).map((g) => g.pt)))]
  const pool = useMemo(() => (units ? poolOf(units, sel, irregular) : null), [units, sel, irregular])
  const usable = TYPES.filter((t) => t.group === kind && (pool?.[t.id] || []).length >= MIN_ITEMS)
  const chosen = usable.filter((t) => !offTypes.includes(t.id))
  const have = chosen.reduce((a, t) => a + pool[t.id].length, 0)
  const name = `${kind === 'Grammar' ? 'Grammar quick test' : 'Vocabulary quiz'} · Unit ${sel.units.map((x) => x || 'Intro').join(', ')}`
  const go = () => {
    const q = mixQuiz({ ...pool, ...Object.fromEntries(offTypes.map((id) => [id, []])) }, kind, n, ab)
    if (q) { setQuiz({ ...q, id: `qz-${Date.now().toString(36)}`, name }); play('pick') }
  }
  // egy tétel cseréje (a számra kattintva): ugyanabból a feladattípusból egy még nem szereplő tétel
  const swap = (v, typeId, idx) => {
    if (!quiz || !pool) return
    const used = new Set(['A', 'B'].flatMap((x) => Object.values(quiz[x] || {}).flat().map((it) => it.k)))
    const cand = (pool[typeId] || []).filter((it) => !used.has(it.k))
    if (!cand.length) return false
    const pick = cand[Math.floor(Math.random() * cand.length)]
    setQuiz((q) => ({ ...q, [v]: { ...q[v], [typeId]: q[v][typeId].map((it, i) => (i === idx ? pick : it)) } }))
    play('pick')
    return true
  }
  const snap = () => ({ sel, kind, n, ab, mins, hu, offTypes, quiz })
  const toggle = (list, x) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x])

  if (quiz && printing) return <PrintView quiz={quiz} hu={hu} name={quiz.name} onClose={() => setPrinting(false)} />
  if (quiz) return <ProjectView doc={doc} update={update} lessonKey={lessonKey} quiz={quiz} mins={mins} onSwap={swap} snap={snap} hu={hu} setHu={setHu} onPrint={() => setPrinting(true)} onNew={go} onClose={() => setQuiz(null)} />

  return (
    <Sheet title="Quiz builder" color="#3B4A7A" icon={<span className="cr-herotile"><Art name="quiz" className="cr-art" /></span>} wide onClose={onClose} className="cr-qb">
      {!units && <p className="cr-muted">Loading the book data…</p>}
      {units && (
        <div className="cr-qb__flow">
          <section className="cr-qb__step">
            <h4><i>1</i>Topic</h4>
            <div className="cr-qb__units">
              {units.map((u) => (
                <button key={u.n} className={sel.units.includes(u.n) ? 'is-on' : ''} onClick={() => setSel((s) => ({ ...s, units: toggle(s.units, u.n).sort() }))}>
                  <b>{u.n || '★'}</b><small>{u.title}</small>
                </button>
              ))}
            </div>
            {lessons.length > 0 && (
              <div className="cr-qb__chips">
                <span>Lessons</span>
                {lessons.map((l) => <button key={l} className={sel.off.includes(l) ? '' : 'is-on'} onClick={() => setSel((s) => ({ ...s, off: toggle(s.off, l) }))}>{l}</button>)}
                {kind === 'Vocabulary' && <button className={sel.booster ? 'is-on' : ''} onClick={() => setSel((s) => ({ ...s, booster: !s.booster }))}>+ booster</button>}
              </div>
            )}
            {kind === 'Vocabulary' && sel.units.length > 0 && (
              <div className="cr-qb__chips">
                <span>Words</span>
                {WORD_SRC.map(([v, t]) => <button key={v} className={(sel.src || 'book') === v ? 'is-on' : ''} onClick={() => setSel((s) => ({ ...s, src: v }))}>{t}</button>)}
                {sets.map((x) => <button key={x} className={sel.set === x ? 'is-on' : ''} onClick={() => setSel((s) => ({ ...s, set: s.set === x ? null : x }))} title="Only the words of this set">★ {x}</button>)}
              </div>
            )}
            {kind === 'Grammar' && sel.units.length > 0 && (
              <div className="cr-qb__chips">
                <span>Grammar</span>
                {points.map((p) => <button key={p} className={sel.offPts.includes(p) ? '' : 'is-on'} onClick={() => setSel((s) => ({ ...s, offPts: toggle(s.offPts, p) }))}>{p}</button>)}
                <button className={sel.irr ? 'is-on' : ''} onClick={() => setSel((s) => ({ ...s, irr: !s.irr }))}>Irregular verbs</button>
              </div>
            )}
          </section>

          <section className="cr-qb__step">
            <h4><i>2</i>Quiz</h4>
            <div className="cr-qb__kinds">
              {KINDS.map((k) => (
                <button key={k.id} className={kind === k.id ? 'is-on' : ''} onClick={() => setKind(k.id)}>
                  <Art name={k.art} className="cr-art" />
                  <span><b>{k.label}</b><small>{k.note}</small></span>
                </button>
              ))}
            </div>
          </section>

          <section className="cr-qb__step">
            <h4><i>3</i>How many?</h4>
            <div className="cr-qb__row">
              <span className="cr-qb__seg">{[10, 15, 20].map((x) => <button key={x} className={n === x ? 'is-on' : ''} onClick={() => setN(x)}>{x}</button>)}</span>
              <span className="cr-qb__seg is-small">{TIMERS.map((m) => <button key={m} className={mins === m ? 'is-on' : ''} onClick={() => setMins(m)}>{m ? `${m} min` : 'No timer'}</button>)}</span>
              <button className={`cr-qb__toggle${ab ? ' is-on' : ''}`} onClick={() => setAb((x) => !x)} title="Two columns: row 1 writes A, row 2 writes B">{ab ? '✓ ' : ''}A / B rows</button>
            </div>
            <p className="cr-qb__mix">
              {usable.length
                ? <>
                  <span className="cr-qb__mixlbl">Task types</span>
                  {usable.map((t) => (
                    <button key={t.id} className={offTypes.includes(t.id) ? '' : 'is-on'} aria-pressed={!offTypes.includes(t.id)}
                      onClick={() => setOffTypes((o) => (o.includes(t.id) ? o.filter((x) => x !== t.id) : chosen.length > 1 ? [...o, t.id] : o))}>
                      {offTypes.includes(t.id) ? '' : '✓ '}{t.label}
                    </button>
                  ))}
                  {have < n && <em>only {have} items here</em>}
                </>
                : sel.units.length ? 'Not enough items here – switch on more lessons or another unit.' : 'Pick a unit.'}
            </p>
          </section>

          <button className="cr-qb__project" disabled={!chosen.length} onClick={go}>{mins ? `Project · the ${mins}-min timer starts` : 'Project'}</button>
        </div>
      )}
    </Sheet>
  )
}

// a tartalom mindig görgetés nélkül férjen ki: a --fit szorzót addig csökkentjük, amíg el nem fér
function useFit(ref, deps, min = 0.4, wide = true) {
  useLayoutEffect(() => {
    const fit = () => {
      const els = ref.current ? (ref.current.matches('[data-fit]') ? [ref.current] : [...ref.current.querySelectorAll('[data-fit]')]) : []
      for (const el of els) {
        let k = 1
        el.style.setProperty('--fit', k)
        while (k > min && (el.scrollHeight > el.clientHeight + 1 || (wide && el.scrollWidth > el.clientWidth + 1))) { k = Math.round((k - 0.03) * 100) / 100; el.style.setProperty('--fit', k) }
      }
    }
    fit()
    document.fonts?.ready?.then(fit)
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

// kivetítés: nagy betűs, számozott feladatlap; A/B két oszlopban; visszaszámláló; megoldások; „Wings used”
function ProjectView({ doc, update, lessonKey, quiz, mins, onPrint, onNew, onClose, onSwap, snap, hu, setHu }) {
  const [key, setKey] = useState(false)
  const [wings, setWings] = useState(false)
  const [peer, setPeer] = useState(0) // padtárs-javítás lépése (0: nincs)
  const [none, setNone] = useState(false)
  const cols = quiz.B ? ['A', 'B'] : ['A']
  const box = useRef(null)
  useFit(box, [quiz, key, hu])
  const swap = (v, t, i) => { if (onSwap(v, t, i) === false) { setNone(true); setTimeout(() => setNone(false), 1800) } }
  return (
    <FullScreen color="#2B2F4A" onClose={onClose} className="cr-qpj">
      <div ref={box} data-fit className={`cr-qpj__wrap${quiz.B ? ' is-ab' : ''}`}>
        <div className="cr-qpj__top">
          <b>{quiz.name}</b>
          {mins > 0 && <Countdown mins={mins} />}
        </div>
        <div className="cr-qpj__cols">
          {cols.map((v) => <Sheetlet key={v} items={quiz[v]} label={quiz.B ? `Row ${v === 'A' ? 1 : 2} · ${v}` : null} showKey={key} hu={hu} onSwap={(t, i) => swap(v, t, i)} />)}
        </div>
      </div>
      <div className="cr-qpj__bar">
        <button className={`is-key${key ? ' is-on' : ''}`} onClick={() => setKey((k) => !k)}>{key ? 'Hide answers' : 'Show answers'}</button>
        <button onClick={() => { setKey(false); setPeer(1) }}>Peer marking</button>
        <button onClick={() => setWings(true)}>Wings used</button>
        {TYPES.some((t) => t.id === 'irr' && quiz.A?.irr?.length) && <button className={hu ? 'is-on' : ''} onClick={() => setHu((x) => !x)} title="Show the Hungarian meaning next to the verbs">{hu ? '✓ ' : ''}Hungarian</button>}
        <button onClick={() => { setKey(false); onNew() }}>↻ New items</button>
        <button className="is-link" onClick={onPrint}>Print</button>
      </div>
      {none && <p className="cr-qpj__none" role="status">No more items of this kind</p>}
      {peer > 0 && <PeerMark doc={doc} lessonKey={lessonKey} quiz={quiz} step={peer} setStep={(k) => { setPeer(k); setKey(k === 2) }} />}
      {wings && <WingsUsed doc={doc} update={update} lessonKey={lessonKey} quiz={quiz} snap={snap} onClose={() => setWings(false)} />}
    </FullScreen>
  )
}

function Sheetlet({ items, label, showKey, hu, onSwap }) {
  let no = 0
  return (
    <div className="cr-qpj__col">
      {label && <p className="cr-qpj__row">{label}</p>}
      {TYPES.filter((t) => items?.[t.id]?.length).map((t) => {
        const start = no + 1
        no += items[t.id].length
        return (
          <section key={t.id} className="cr-qpj__task">
            <h3>{t.title}</h3>
            {t.id === 'gap' && <p className="cr-qpj__box">{[...items[t.id]].map((x) => x.box).sort().join(' · ')}</p>}
            <ol>
              {items[t.id].map((x, k) => (
                <li key={k}>
                  <button type="button" className="cr-qpj__no" onClick={() => onSwap(t.id, k)} title="Swap this item for another one">{start + k}.</button>
                  <span>{t.id === 'choose' ? <>{x.before} <em>( {x.opts.join(' / ')} )</em> {x.after}</> : t.id === 'irr' ? <>{x.q}{hu && <small> ({x.hu})</small>}</> : x.q}</span>
                  {showKey && <b className="cr-qpj__a">{x.a}</b>}
                </li>
              ))}
            </ol>
          </section>
        )
      })}
    </div>
  )
}

// a dolgozat ideje: kivetítéskor magától indul; nagy gyűrűs óra + csík a képernyő tetején; koppintás: szünet / folytatás;
// „+1 min” bármikor; lejáratkor csengő és „Pens down!”
function Countdown({ mins }) {
  const total = mins * 60
  const [left, setLeft] = useState(total)
  const [run, setRun] = useState(true)
  const [up, setUp] = useState(false)
  const [max, setMax] = useState(total)
  const end = useRef(0)
  useEffect(() => {
    if (!run) return
    end.current = Date.now() + left * 1000
    const id = setInterval(() => {
      const s = Math.max(0, Math.ceil((end.current - Date.now()) / 1000))
      setLeft(s)
      if (!s) { setRun(false); play('alarm'); setUp(true); setTimeout(() => setUp(false), 2600) }
    }, 250)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run])
  const more = () => {
    if (!left) { setLeft(60); setMax(60); setRun(true); return }
    if (run) end.current += 60000
    setLeft((l) => l + 60); setMax((m) => Math.max(m, left + 60))
  }
  const r = 46, c = 2 * Math.PI * r, frac = max ? left / max : 0
  const low = left > 0 && left <= Math.min(60, total * 0.2)
  return (
    <>
      <div className={`cr-qpj__strip${low ? ' is-low' : ''}`} aria-hidden><i style={{ width: `${frac * 100}%` }} /></div>
      <div className="cr-qpj__timer">
        <button className={`cr-qpj__clock${low ? ' is-low' : ''}${!left ? ' is-done' : ''}${!run && left ? ' is-paused' : ''}`} onClick={() => left && setRun((x) => !x)} title={run ? 'Pause' : 'Go on'} aria-label={run ? 'Pause the timer' : 'Start the timer'}>
          <svg viewBox="0 0 100 100" aria-hidden><circle cx="50" cy="50" r={r} className="bg" /><circle cx="50" cy="50" r={r} className="fg" style={{ strokeDasharray: c, strokeDashoffset: c * (1 - frac) }} /></svg>
          <b>{left ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'Time’s up'}</b>
          {left > 0 && <small>{run ? '❚❚' : '▶'}</small>}
        </button>
        <button className="cr-qpj__more" onClick={more}>+1 min</button>
      </div>
      {up && createPortal(<div className="cr-qpj__up" role="status"><span>Pens down! ✏️</span></div>, document.body)}
    </>
  )
}

// Padtárs-javítás: 1 csere · 2 javítás (megoldások a lapon) · 3 ponthatárok · 4 jegy · 5 ki szedi össze
const PEER_STEPS = ['Swap', 'Mark', 'Count', 'Grade', 'Collect']
function PeerMark({ doc, lessonKey, quiz, step, setStep }) {
  const max = TYPES.reduce((n, t) => n + (quiz.A?.[t.id]?.length || 0), 0)
  const bands = bandsFor(max)
  const day = String(lessonKey || '').slice(0, 10)
  const present = useMemo(() => sortStudents(doc.students || []).filter((s) => !s.left && !isAbsent(doc, s.id, day || undefined)), [doc, day])
  const dots = (
    <ol className="cr-pm__dots" aria-label="Steps">
      {PEER_STEPS.map((l, k) => <li key={l} className={k + 1 === step ? 'is-on' : k + 1 < step ? 'is-done' : ''}><button type="button" onClick={() => setStep(k + 1)}>{k + 1}. {l}</button></li>)}
    </ol>
  )
  const nav = (
    <div className="cr-pm__nav">
      {step > 1 && <button type="button" className="cr-pm__ghost" onClick={() => setStep(step - 1)}>← Back</button>}
      {step < 5 ? <button type="button" className="cr-pm__go" onClick={() => setStep(step + 1)}>Next · {PEER_STEPS[step]}</button>
        : <button type="button" className="cr-pm__go" onClick={() => setStep(0)}>Done</button>}
      <button type="button" className="cr-pm__x" onClick={() => setStep(0)} aria-label="Close peer marking">×</button>
    </div>
  )
  // 2. lépés: a megoldások a lapon látszanak, a panel csak egy sáv alul
  if (step === 2) {
    return (
      <div className="cr-pm is-strip" role="region" aria-label="Peer marking">
        <p><b>Mark your partner’s test</b> ✓ right · ✗ wrong · 1 point each · pencil only!</p>
        {nav}
      </div>
    )
  }
  return (
    <div className="cr-pm" role="dialog" aria-label="Peer marking">
      <div className="cr-pm__box">
        {dots}
        {step === 1 && (
          <div className="cr-pm__scene">
            <div className="cr-pm__swap" aria-hidden><span className="is-a">A</span><i>⇄</i><span className="is-b">B</span></div>
            <h2>Swap tests with your desk partner</h2>
            <p>Put your pens away – mark in pencil. Don’t change any answers!</p>
          </div>
        )}
        {(step === 3 || step === 4) && (
          <div className="cr-pm__scene">
            <h2>{step === 3 ? 'Count the points' : 'Write the grade at the top'}</h2>
            <p>{step === 3 ? <>Total: <b>{max} points</b> · write the score at the top: <b>__ / {max}</b></> : <>Find the score on the scale · write the grade and sign it: <b>“Marked by …”</b></>}</p>
            <div className="cr-pm__scale">
              {bands.map((b) => (
                <div key={b.grade} className="cr-pm__band" style={{ '--c': b.color, color: b.ink || '#fff' }}>
                  <b>{b.grade}</b>
                  <span>{b.from === b.to ? b.from : `${b.from}–${b.to}`} <small>{b.from === b.to && b.from === 1 ? 'point' : 'points'}</small></span>
                </div>
              ))}
            </div>
            <p className="cr-pm__weight">Weight: {QUIZ_WEIGHT}%</p>
          </div>
        )}
        {step === 5 && <Collector present={present} students={doc.students} />}
        {nav}
      </div>
    </div>
  )
}

// ki szedi össze a lapokat: a jelen lévők avatarjai pörögnek, egy diáknál megáll
function Collector({ present, students }) {
  const [i, setI] = useState(-1)
  const [done, setDone] = useState(false)
  const [round, setRound] = useState(0)
  useEffect(() => {
    if (!present.length) return
    let k = Math.floor(Math.random() * present.length), wait = 60, t
    const end = Math.floor(Math.random() * present.length)
    const total = 14 + Math.floor(Math.random() * 6)
    let n = 0
    setDone(false)
    const tick = () => {
      n += 1; k = n >= total ? end : (k + 1) % present.length; setI(k); if (n < total) play('tick')
      if (n >= total) { setDone(true); play('positive'); return }
      wait *= 1.17; t = setTimeout(tick, wait)
    }
    t = setTimeout(tick, wait)
    return () => clearTimeout(t)
  }, [present, round])
  const s = present[i]
  if (!present.length) return <div className="cr-pm__scene"><h2>Collect the tests</h2><p>Nobody is marked present.</p></div>
  return (
    <div className="cr-pm__scene">
      <h2>{done ? 'Please collect the tests' : 'Who collects the tests?'}</h2>
      <div className={`cr-pm__who${done ? ' is-done' : ''}`}>
        {s && <><Avatar a={s.avatar} /><b>{projName(s, students)}</b></>}
      </div>
      <p>{done ? 'Collect all the tests and bring them to me. Thank you! 🙌' : '…'}</p>
      {done && <button type="button" className="cr-pm__ghost is-dark" onClick={() => setRound((r) => r + 1)}>↻ Someone else</button>}
    </div>
  )
}

// a jelen lévő diákok: ki váltott be egy szárnyat erre a dolgozatra (track-esemény 'wu'; a +1 pontot a tanár írja a lapra)
function WingsUsed({ doc, update, lessonKey, quiz, snap, onClose }) {
  const day = String(lessonKey || '').slice(0, 10)
  const tracks = useMemo(() => trackOf(doc.events, trackOpts(doc)), [doc])
  const usedHere = (sid) => {
    let last = null
    for (const e of doc.events || []) if (e?.tr === 'fix' && e.slot === 'wu' && e.s === sid && e.ref === quiz.id && (!last || last.t <= e.t)) last = e
    return last?.val === 'used'
  }
  const present = sortStudents(doc.students || []).filter((s) => !isAbsent(doc, s.id, day))
  // a beváltás az óra feladatkártyáján is megmarad (game.wings), hogy később visszakereshető legyen;
  // ha a dolgozat még nincs az óratervben, saját lépésként bekerül
  const mark = (sid, on) => update((d) => {
    const events = [...d.events, fixEvent({ s: sid, slot: 'wu', ref: quiz.id, l: lessonKey, val: on ? 'used' : 0, note: quiz.name })]
    if (!lessonKey) return { ...d, events }
    const st = d.students.find((x) => x.id === sid)
    const cur = getPlan(d, lessonKey)
    const has = cur.items.find((it) => it.game?.tool === 'quiz' && it.game.state?.quiz?.id === quiz.id)
    const names = (w) => { const set = new Set(w || []); if (on) set.add(st?.id); else set.delete(st?.id); return [...set].filter(Boolean) }
    const items = has
      ? cur.items.map((it) => (it === has ? { ...it, game: { ...it.game, state: { ...it.game.state, quiz }, wings: names(it.game.wings) } } : it))
      : [...cur.items, { ...newItem(), aim: quiz.name, minutes: 15, game: { tool: 'quiz', mode: null, label: quiz.name, state: snap ? snap() : { quiz }, at: Date.now(), wings: names([]) } }]
    return { ...d, events, plans: { ...(d.plans || {}), [lessonKey]: { ...cur, items } } }
  })
  return (
    <div className="cr-qpj__wings" role="dialog" aria-label="Wings used">
      <div className="cr-qpj__wingsbox">
        <p className="cr-qpj__wingstitle">Wings used <small>one wing = +1 point on this quiz · max. 1</small></p>
        <ul>
          {present.map((s) => {
            const on = usedHere(s.id)
            const left = trackFor(tracks, s.id).wings || 0
            return (
              <li key={s.id}>
                <button className={on ? 'is-on' : ''} disabled={!on && left < 1} onClick={() => mark(s.id, !on)} title={on ? 'Click to undo' : left ? `${left} wing${left === 1 ? '' : 's'}` : 'No wings'}>
                  <Avatar a={s.avatar} /><b>{projName(s, doc.students)}</b><small>{on ? '+1 ✓' : `${left} ${left === 1 ? 'wing' : 'wings'}`}</small>
                </button>
              </li>
            )
          })}
        </ul>
        <button className="cr-qpj__done" onClick={onClose}>Done</button>
      </div>
    </div>
  )
}

// nyomtatás: mindig két A5-ös lap egy fekvő A4-esen (A/B-nél A és B egymás mellett, különben ugyanaz kétszer),
// a végén a megoldókulcs; minden fél lap tartalma a lapra méretezve
function PrintView({ quiz, hu, name, onClose }) {
  const vs = ['A', 'B'].filter((v) => quiz[v])
  const pair = vs.length > 1 ? vs : [vs[0], vs[0]]
  const box = useRef(null)
  useFit(box, [quiz, hu], 0.5, false)
  // fekvő A4 csak erre a nyomtatásra (amíg ez a nézet nyitva van)
  useEffect(() => {
    const st = document.createElement('style'); st.textContent = '@page { size: A4 landscape; margin: 0; }'
    document.head.appendChild(st); return () => st.remove()
  }, [])
  return createPortal(
    <div className="cr-qprint" ref={box}>
      <div className="cr-qprint__bar">
        <button className="is-go" onClick={() => window.print()}>Print</button>
        <button onClick={onClose}>Back</button>
        <span>A4 landscape · two A5 copies on one sheet</span>
      </div>
      <div className="cr-qprint__pages">
        <div className="cr-qsheet">{pair.map((v, i) => <div key={i} className="cr-qsheet__half" data-fit><Paper quiz={quiz} v={v} name={name} hu={hu} /></div>)}</div>
        <div className="cr-qsheet">{vs.map((v) => <div key={v} className="cr-qsheet__half" data-fit><Paper quiz={quiz} v={v} name={name} keyOnly /></div>)}</div>
      </div>
    </div>,
    document.body,
  )
}

function Paper({ quiz, v, name, hu = false, keyOnly = false }) {
  const items = quiz[v] || {}
  let no = 0
  return (
    <section className="cr-qp">
      <header>
        <div><b>{name}</b><span>{keyOnly ? `Answer key${quiz.B ? ` · ${v}` : ''}` : quiz.B ? `Version ${v}` : ''}</span></div>
        {!keyOnly && <div className="cr-qp__who"><span>Name: ______________________</span><span>Class: ______</span><span>Date: __________</span></div>}
      </header>
      {TYPES.filter((t) => items[t.id]?.length).map((t) => {
        const start = no + 1
        no += items[t.id].length
        return (
          <div key={t.id} className="cr-qp__task">
            <h5>{t.title}</h5>
            {t.id === 'gap' && !keyOnly && <p className="cr-qp__box">{[...items[t.id]].map((x) => x.box).sort().join(' · ')}</p>}
            <ol start={start}>
              {items[t.id].map((x, k) => (
                <li key={k}>
                  {keyOnly ? <><span className="cr-qp__q">{t.id === 'choose' ? `${x.before} … ${x.after}` : x.q}</span> <b>{x.a}</b></>
                    : t.id === 'choose' ? <>{x.before} <b className="cr-qp__opts">( {x.opts.join(' / ')} )</b> {x.after}</>
                      : t.id === 'irr' ? <>{x.q}{hu && <small> ({x.hu})</small>}<span className="cr-qp__line" /><span className="cr-qp__line" /></>
                        : t.id === 'fix' ? <>{x.q}<span className="cr-qp__line is-long" /></>
                          : t.id === 'gap' ? <>{x.q}</> : <>{x.q}<span className="cr-qp__line" /></>}
                </li>
              ))}
            </ol>
          </div>
        )
      })}
    </section>
  )
}
