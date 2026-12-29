import { useEffect, useMemo, useRef, useState } from 'react'
import { useKept } from './gamesave.jsx'
import { createPortal } from 'react-dom'
import Avatar from './Avatar.jsx'
import { Art } from './art.jsx'
import { FullScreen, Sheet, play } from './ui.jsx'
import { isAbsent, projName, sortStudents } from './model.js'
import { fixEvent, trackFor, trackOf, trackOpts } from './track.js'
import { usePrep } from './prep.jsx'
import { MIN_ITEMS, TYPES, mixQuiz, poolOf } from './quiz.js'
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
  const toggle = (list, x) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x])

  if (quiz && printing) return <PrintView quiz={quiz} name={quiz.name} onClose={() => setPrinting(false)} />
  if (quiz) return <ProjectView doc={doc} update={update} lessonKey={lessonKey} quiz={quiz} mins={mins} onPrint={() => setPrinting(true)} onNew={go} onClose={() => setQuiz(null)} />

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

          <button className="cr-qb__project" disabled={!chosen.length} onClick={go}>Project</button>
        </div>
      )}
    </Sheet>
  )
}

// kivetítés: nagy betűs, számozott feladatlap; A/B két oszlopban; visszaszámláló; megoldások; „Wings used”
function ProjectView({ doc, update, lessonKey, quiz, mins, onPrint, onNew, onClose }) {
  const [key, setKey] = useState(false)
  const [wings, setWings] = useState(false)
  const cols = quiz.B ? ['A', 'B'] : ['A']
  return (
    <FullScreen color="#2B2F4A" onClose={onClose} className="cr-qpj">
      <div className={`cr-qpj__wrap${quiz.B ? ' is-ab' : ''}`}>
        <div className="cr-qpj__top">
          <b>{quiz.name}</b>
          {mins > 0 && <Countdown mins={mins} />}
        </div>
        <div className="cr-qpj__cols">
          {cols.map((v) => <Sheetlet key={v} items={quiz[v]} label={quiz.B ? `Row ${v === 'A' ? 1 : 2} · ${v}` : null} showKey={key} />)}
        </div>
      </div>
      <div className="cr-qpj__bar">
        <button className={`is-key${key ? ' is-on' : ''}`} onClick={() => setKey((k) => !k)}>{key ? 'Hide answers' : 'Show answers'}</button>
        <button onClick={() => setWings(true)}>Wings used</button>
        <button onClick={() => { setKey(false); onNew() }}>↻ New items</button>
        <button className="is-link" onClick={onPrint}>Print</button>
      </div>
      {wings && <WingsUsed doc={doc} update={update} lessonKey={lessonKey} quiz={quiz} onClose={() => setWings(false)} />}
    </FullScreen>
  )
}

function Sheetlet({ items, label, showKey }) {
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
            <ol start={start}>
              {items[t.id].map((x, k) => (
                <li key={k}>
                  <span>{t.id === 'choose' ? <>{x.before} <em>( {x.opts.join(' / ')} )</em> {x.after}</> : t.id === 'irr' ? <>{x.q} <small>({x.hu})</small></> : x.q}</span>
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

function Countdown({ mins }) {
  const [left, setLeft] = useState(mins * 60)
  const [run, setRun] = useState(false)
  const end = useRef(0)
  useEffect(() => {
    if (!run) return
    end.current = Date.now() + left * 1000
    const id = setInterval(() => {
      const s = Math.max(0, Math.ceil((end.current - Date.now()) / 1000))
      setLeft(s)
      if (!s) { setRun(false); play('alarm') }
    }, 250)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run])
  return (
    <button className={`cr-qpj__clock${left <= 30 && run ? ' is-low' : ''}${!left ? ' is-done' : ''}`} onClick={() => (left ? setRun((r) => !r) : (setLeft(mins * 60), setRun(false)))} title={run ? 'Pause' : left ? 'Start' : 'Reset'}>
      {left ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'Time’s up'}
      {!run && left > 0 && <small>{left === mins * 60 ? 'start' : 'paused'}</small>}
    </button>
  )
}

// a jelen lévő diákok: ki váltott be egy szárnyat erre a dolgozatra (track-esemény 'wu'; a +1 pontot a tanár írja a lapra)
function WingsUsed({ doc, update, lessonKey, quiz, onClose }) {
  const day = String(lessonKey || '').slice(0, 10)
  const tracks = useMemo(() => trackOf(doc.events, trackOpts(doc)), [doc])
  const usedHere = (sid) => {
    let last = null
    for (const e of doc.events || []) if (e?.tr === 'fix' && e.slot === 'wu' && e.s === sid && e.ref === quiz.id && (!last || last.t <= e.t)) last = e
    return last?.val === 'used'
  }
  const present = sortStudents(doc.students || []).filter((s) => !isAbsent(doc, s.id, day))
  const mark = (sid, on) => update((d) => ({ ...d, events: [...d.events, fixEvent({ s: sid, slot: 'wu', ref: quiz.id, l: lessonKey, val: on ? 'used' : 0, note: quiz.name })] }))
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

// nyomtatás (mellékes): a feladatlap(ok) és a megoldókulcs
function PrintView({ quiz, name, onClose }) {
  return createPortal(
    <div className="cr-qprint">
      <div className="cr-qprint__bar">
        <button className="is-go" onClick={() => window.print()}>Print</button>
        <button onClick={onClose}>Back</button>
      </div>
      <div className="cr-qprint__pages">
        {['A', 'B'].filter((v) => quiz[v]).map((v) => <Paper key={v} quiz={quiz} v={v} name={name} />)}
        {['A', 'B'].filter((v) => quiz[v]).map((v) => <Paper key={`k${v}`} quiz={quiz} v={v} name={name} keyOnly />)}
      </div>
    </div>,
    document.body,
  )
}

function Paper({ quiz, v, name, keyOnly = false }) {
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
                      : t.id === 'irr' ? <>{x.q} <small>({x.hu})</small><span className="cr-qp__line" /><span className="cr-qp__line" /></>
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
