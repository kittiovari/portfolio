import { useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { FullScreen, Sheet } from './ui.jsx'
import { shortName, sortStudents, uid } from './model.js'
import { trackFor, trackOf, trackOpts } from './track.js'
import { usePrep } from './prep.jsx'
import { SCALES, TYPES, buildVersions, gradeOf, maxOf, poolOf } from './quiz.js'
import './quizbuilder.css'

// Quiz builder: szódolgozat / nyelvtani röpdolgozat kattintásra – A és B változat, nyomtatás + megoldókulcs,
// kivetíthető teljes képernyős nézet (feladatok, majd a megoldások), pontbevitel fél pontokkal, százalék → jegy a beállítható ponthatárral (KRÉTA-súly 50%).
// Szárny: dolgozatonként egy kiválóság-szárny beváltható +1 bónuszpontra (a megszerzett szárnyakból, amíg van).
const WEIGHT = 50
const RULES = [
  'Half points are allowed.',
  'Missing apostrophe (dont, theyre): no deduction.',
  'Spelling mistake, but the right tense / form: ½ point.',
  'Irregular verbs: ½ point for each form.',
  'Wing bonus: +1 point (max. 1 per quiz, not above 100%).',
]
const DEFAULT_COUNTS = { hu2en: 6, en2hu: 4, def2w: 0, gap: 0, fix: 4, choose: 4, irr: 0 }

export function QuizBuilder({ doc, update, unitNow = null, onClose }) {
  const [units, , irregular] = usePrep()
  const [tab, setTab] = useState('new')
  const [sel, setSel] = useState({ units: unitNow ? [unitNow] : [], off: [], booster: false })
  const [counts, setCounts] = useState(DEFAULT_COUNTS)
  const [name, setName] = useState('')
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [draft, setDraft] = useState(null) // { A, B } a nyomtatási előnézethez
  const [printing, setPrinting] = useState(null) // { quiz, name, date }
  const [projecting, setProjecting] = useState(null) // { quiz, name }
  const [withB, setWithB] = useState(false) // B változat csak kérésre
  const [scoring, setScoring] = useState(null) // test id

  const pool = useMemo(() => (units ? poolOf(units, sel, irregular) : null), [units, sel, irregular])
  const lessons = (units || []).filter((u) => sel.units.includes(u.n)).flatMap((u) => [...new Set([...u.words.map((w) => w.l.replace(/ .*/, '')), ...u.grammar.map((g) => g.l)])].sort((a, b) => a.localeCompare(b, 'en', { numeric: true })))
  const autoName = `${counts.fix + counts.choose + counts.irr && !(counts.hu2en + counts.en2hu + counts.def2w + counts.gap) ? 'Grammar' : counts.fix + counts.choose + counts.irr ? 'Vocabulary & grammar' : 'Vocabulary'} quiz · Unit ${sel.units.join(', ') || '–'}`
  const total = TYPES.reduce((a, t) => a + Math.min(counts[t.id] || 0, pool?.[t.id]?.length || 0), 0)
  const quizzes = (doc.results?.tests || []).filter((t) => t.kind === 'quiz').sort((a, b) => String(b.date).localeCompare(String(a.date)))

  const make = () => {
    const c = Object.fromEntries(TYPES.map((t) => [t.id, Math.min(counts[t.id] || 0, pool[t.id].length)]))
    setDraft(buildVersions(pool, c, withB))
  }
  const save = () => {
    const id = uid()
    const m = maxOf(draft.A)
    const parts = [m.v && { id: 'v', skill: 'vocabulary', label: 'Vocabulary', max: m.v }, m.g && { id: 'g', skill: 'grammar', label: 'Grammar', max: m.g }].filter(Boolean)
    const test = { id, name: name.trim() || autoName, date, kind: 'quiz', weight: WEIGHT, parts, quiz: draft }
    update((d) => ({ ...d, results: { ...(d.results || {}), tests: [...(d.results?.tests || []), test], scores: d.results?.scores || {} } }))
    setDraft(null); setTab('saved'); setScoring(id)
  }

  if (printing) return <PrintView {...printing} onClose={() => setPrinting(null)} />
  if (projecting) return <ProjectView {...projecting} onClose={() => setProjecting(null)} />

  return (
    <Sheet title="Quiz builder" color="#3B4A7A" wide onClose={onClose} className="cr-qb">
      <div className="cr-qb__tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'new'} className={tab === 'new' ? 'is-on' : ''} onClick={() => setTab('new')}>New quiz</button>
        <button role="tab" aria-selected={tab === 'saved'} className={tab === 'saved' ? 'is-on' : ''} onClick={() => setTab('saved')}>Quizzes & scores {quizzes.length > 0 && <small>{quizzes.length}</small>}</button>
      </div>

      {tab === 'new' && !units && <p className="cr-muted">Loading the book data…</p>}
      {tab === 'new' && units && !draft && (
        <div className="cr-qb__form">
          <div className="cr-qb__row">
            <span className="cr-qb__lbl">Units</span>
            {units.map((u) => (
              <button key={u.n} className={`cr-qb__chip${sel.units.includes(u.n) ? ' is-on' : ''}`} title={u.title}
                onClick={() => setSel((s) => ({ ...s, units: s.units.includes(u.n) ? s.units.filter((x) => x !== u.n) : [...s.units, u.n].sort() }))}>{u.n || 'Intro'}</button>
            ))}
          </div>
          {lessons.length > 0 && (
            <div className="cr-qb__row">
              <span className="cr-qb__lbl">Lessons</span>
              {[...new Set(lessons)].map((l) => (
                <button key={l} className={`cr-qb__chip is-small${sel.off.includes(l) ? '' : ' is-on'}`}
                  onClick={() => setSel((s) => ({ ...s, off: s.off.includes(l) ? s.off.filter((x) => x !== l) : [...s.off, l] }))}>{l}</button>
              ))}
              <button className={`cr-qb__chip is-small${sel.booster ? ' is-on' : ''}`} onClick={() => setSel((s) => ({ ...s, booster: !s.booster }))}>+ booster</button>
            </div>
          )}
          {['Vocabulary', 'Grammar'].map((g) => (
            <div key={g} className="cr-qb__types">
              <h4>{g} <small>{g === 'Vocabulary' ? 'from the word list' : 'from the sentence bank and the irregular verbs list'}</small></h4>
              {TYPES.filter((t) => t.group === g).map((t) => {
                const have = pool?.[t.id]?.length || 0
                const n = counts[t.id] || 0
                return (
                  <div key={t.id} className={`cr-qb__type${have ? '' : ' is-off'}`}>
                    <span>{t.label}</span>
                    <small>{have ? `${have} available` : t.id === 'def2w' ? 'needs the English definition column' : sel.units.length ? 'none in these lessons' : 'pick a unit'}</small>
                    <span className="cr-qb__step">
                      <button onClick={() => setCounts((c) => ({ ...c, [t.id]: Math.max(0, n - 1) }))} disabled={!n} aria-label={`Fewer: ${t.label}`}>−</button>
                      <b>{Math.min(n, have)}</b>
                      <button onClick={() => setCounts((c) => ({ ...c, [t.id]: n + 1 }))} disabled={n >= have} aria-label={`More: ${t.label}`}>+</button>
                    </span>
                  </div>
                )
              })}
            </div>
          ))}
          <div className="cr-qb__row">
            <input className="cr-qb__name" value={name} onChange={(e) => setName(e.target.value)} placeholder={autoName} aria-label="Quiz title" />
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Date" />
          </div>
          <div className="cr-qb__row">
            <button className={`cr-qb__chip${withB ? ' is-on' : ''}`} onClick={() => setWithB((b) => !b)}>{withB ? '✓ ' : '+ '}Version B</button>
            <button className="cr-btn cr-btn--primary" disabled={!total} onClick={make}>{withB ? 'Make versions A and B' : 'Make the quiz'} · {total} points</button>
            <span className="cr-muted">KRÉTA weight: {WEIGHT}%</span>
          </div>
        </div>
      )}

      {tab === 'new' && draft && (
        <div className="cr-qb__form">
          <p className="cr-qb__ready"><b>{name.trim() || autoName}</b> · {date} · {maxOf(draft.A).v + maxOf(draft.A).g} points{draft.B ? ' · versions A and B' : ''}</p>
          <div className="cr-qb__preview">
            {['A', 'B'].filter((v) => draft[v]).map((v) => <QuizPaper key={v} quiz={draft} v={v} name={name.trim() || autoName} small />)}
          </div>
          <div className="cr-qb__row">
            <button className="cr-btn cr-btn--primary" onClick={save}>Save to results</button>
            <button className="cr-btn" onClick={() => setProjecting({ quiz: draft, name: name.trim() || autoName })}>Project</button>
            <button className="cr-btn" onClick={() => setPrinting({ quiz: draft, name: name.trim() || autoName, date })}>Print view</button>
            <button className="cr-btn" onClick={make}>↻ Other items</button>
            <button className="cr-btn" onClick={() => setDraft(null)}>Back</button>
          </div>
        </div>
      )}

      {tab === 'saved' && (scoring
        ? <Scores doc={doc} update={update} testId={scoring} onBack={() => setScoring(null)} onPrint={(t) => setPrinting({ quiz: t.quiz, name: t.name, date: t.date })} onProject={(t) => setProjecting({ quiz: t.quiz, name: t.name })} />
        : (
          <ul className="cr-qb__list">
            {!quizzes.length && <li className="cr-muted">No quizzes yet.</li>}
            {quizzes.map((t) => {
              const n = Object.values(doc.results?.scores || {}).filter((s) => s[t.id] && (s[t.id].v != null || s[t.id].g != null)).length
              return (
                <li key={t.id}>
                  <div><b>{t.name}</b><small>{t.date} · {t.parts.reduce((a, p) => a + p.max, 0)} points · {n} scored</small></div>
                  <button className="cr-btn" onClick={() => setProjecting({ quiz: t.quiz, name: t.name })}>Project</button>
                  <button className="cr-btn" onClick={() => setPrinting({ quiz: t.quiz, name: t.name, date: t.date })}>Print</button>
                  <button className="cr-btn cr-btn--primary" onClick={() => setScoring(t.id)}>Scores</button>
                </li>
              )
            })}
          </ul>
        ))}
    </Sheet>
  )
}

// pontbevitel: változat, részpontok fél pontokkal, szárny, százalék, jegy
function Scores({ doc, update, testId, onBack, onPrint, onProject }) {
  const t = (doc.results?.tests || []).find((x) => x.id === testId)
  const scale = doc.gradeScale?.cut || SCALES[0].cut
  const tracks = useMemo(() => trackOf(doc.events, trackOpts(doc)), [doc])
  // felhasznált szárnyak az összes dolgozatban
  const used = (sid) => Object.values(doc.results?.scores?.[sid] || {}).filter((x) => x?.wing).length
  if (!t) return <p className="cr-muted">This quiz was removed. <button className="cr-linkbtn" onClick={onBack}>Back</button></p>
  const max = t.parts.reduce((a, p) => a + p.max, 0)
  const set = (sid, patch) => update((d) => {
    const all = d.results?.scores || {}
    const mine = { ...(all[sid] || {}) }
    mine[testId] = { ...(mine[testId] || {}), ...patch }
    return { ...d, results: { ...d.results, scores: { ...all, [sid]: mine } } }
  })
  const setScale = (cut) => update((d) => ({ ...d, gradeScale: { cut } }))
  const num = (v) => (v === '' ? null : Math.max(0, Math.round(Number(String(v).replace(',', '.')) * 2) / 2))
  const remove = () => {
    if (!window.confirm(`Remove “${t.name}” and its scores?`)) return
    update((d) => ({ ...d, results: { ...d.results, tests: d.results.tests.filter((x) => x.id !== testId), scores: Object.fromEntries(Object.entries(d.results.scores || {}).map(([k, v]) => { const c = { ...v }; delete c[testId]; return [k, c] })) } }))
    onBack()
  }
  return (
    <div className="cr-qb__scores">
      <div className="cr-qb__row">
        <button className="cr-btn" onClick={onBack}>← Quizzes</button>
        <b className="cr-qb__title">{t.name}</b><span className="cr-muted">{t.date} · {max} points · KRÉTA weight {t.weight || WEIGHT}%</span>
        <button className="cr-btn" onClick={() => onProject(t)}>Project</button>
        <button className="cr-btn" onClick={() => onPrint(t)}>Print</button>
      </div>
      <div className="cr-qb__row cr-qb__scale">
        <span className="cr-qb__lbl">Grades</span>
        {SCALES.map((s) => <button key={s.id} className={`cr-qb__chip is-small${String(s.cut) === String(scale) ? ' is-on' : ''}`} onClick={() => setScale(s.cut)}>{s.label}</button>)}
        {[2, 3, 4, 5].map((g, i) => (
          <label key={g}>{g}: from <input type="number" min="0" max="100" value={scale[i]} onChange={(e) => setScale(scale.map((x, j) => (j === i ? Number(e.target.value) || 0 : x)))} />%</label>
        ))}
      </div>
      <table className="cr-qb__table">
        <thead><tr><th>Student</th><th>Version</th>{t.parts.map((p) => <th key={p.id}>{p.label} <small>/{p.max}</small></th>)}<th title="Redeem one wing for +1 point">Wing</th><th>Total</th><th>%</th><th>Grade</th></tr></thead>
        <tbody>
          {sortStudents(doc.students || []).map((s) => {
            const sc = doc.results?.scores?.[s.id]?.[testId] || {}
            const filled = t.parts.some((p) => sc[p.id] != null)
            const raw = t.parts.reduce((a, p) => a + (Number(sc[p.id]) || 0), 0)
            const sum = Math.min(max, raw + (sc.wing ? 1 : 0))
            const pct = max ? Math.round((sum / max) * 100) : 0
            const wings = (trackFor(tracks, s.id).excels || 0) - used(s.id)
            return (
              <tr key={s.id}>
                <td>{shortName(s)}</td>
                <td><span className="cr-qb__ab">{['A', 'B'].filter((v) => t.quiz?.[v]).map((v) => <button key={v} className={(sc.var || 'A') === v ? 'is-on' : ''} onClick={() => set(s.id, { var: v })}>{v}</button>)}</span></td>
                {t.parts.map((p) => (
                  <td key={p.id}><input type="number" step="0.5" min="0" max={p.max} value={sc[p.id] ?? ''} aria-label={`${shortName(s)} ${p.label}`} onChange={(e) => set(s.id, { [p.id]: num(e.target.value) })} /></td>
                ))}
                <td>
                  {sc.wing
                    ? <button className="cr-qb__wing is-on" onClick={() => set(s.id, { wing: 0 })} title="Wing redeemed – click to undo">🪽 +1</button>
                    : <button className="cr-qb__wing" disabled={wings < 1} onClick={() => set(s.id, { wing: 1 })} title={wings < 1 ? 'No wing to redeem' : `${wings} wing${wings === 1 ? '' : 's'} – redeem one for +1 point`}>🪽 {Math.max(0, wings)}</button>}
                </td>
                <td>{filled ? <b>{sum}</b> : ''}</td>
                <td>{filled ? `${pct}%` : ''}</td>
                <td>{filled ? <b className={`cr-qb__grade is-${gradeOf(pct, scale)}`}>{gradeOf(pct, scale)}</b> : ''}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <ul className="cr-qb__rules">{RULES.map((r) => <li key={r}>{r}</li>)}</ul>
      <button className="cr-linkbtn" onClick={remove}>Remove this quiz</button>
    </div>
  )
}

// egy dolgozat papíron (A vagy B), vagy a megoldókulcs
function QuizPaper({ quiz, v, name, date, keyOnly = false, small = false }) {
  const items = quiz[v] || {}
  let no = 0
  return (
    <section className={`cr-qp${small ? ' is-small' : ''}`}>
      <header>
        <div><b>{name}</b><span>{keyOnly ? `Answer key · Version ${v}` : `Version ${v}`}</span></div>
        {!keyOnly && <div className="cr-qp__who"><span>Name: ______________________</span><span>Class: ______</span><span>Date: {date || '__________'}</span></div>}
      </header>
      {TYPES.filter((t) => items[t.id]?.length).map((t) => {
        no += 1
        const list = items[t.id]
        return (
          <div key={t.id} className="cr-qp__task">
            <h5><span>{no}</span>{t.title}<em>/{list.length}</em></h5>
            {t.id === 'gap' && !keyOnly && <p className="cr-qp__box">{[...list].map((x) => x.box).sort().join(' · ')}</p>}
            <ol>
              {list.map((x, k) => (
                <li key={k}>
                  {keyOnly ? <><span className="cr-qp__q">{t.id === 'choose' ? `${x.before} … ${x.after}` : x.q}</span> <b>{x.a}</b></>
                    : t.id === 'choose' ? <>{x.before} <b className="cr-qp__opts">( {x.opts.join(' / ')} )</b> {x.after}</>
                      : t.id === 'irr' ? <>{x.q} <small>({x.hu})</small><span className="cr-qp__line" /><span className="cr-qp__line" /></>
                        : t.id === 'fix' ? <>{x.q}<span className="cr-qp__line is-long" /></>
                          : t.id === 'gap' ? <>{x.q}</>
                            : <>{x.q}<span className="cr-qp__line" /></>}
                </li>
              ))}
            </ol>
          </div>
        )
      })}
      {keyOnly && <ul className="cr-qp__rules">{RULES.map((r) => <li key={r}>{r}</li>)}</ul>}
    </section>
  )
}

// nyomtatási nézet: A, B és a kulcs – a böngésző nyomtatásával (csak ez a nézet kerül papírra)
function PrintView({ quiz, name, date, onClose }) {
  const [what, setWhat] = useState(quiz.B ? ['A', 'B', 'key'] : ['A', 'key'])
  const toggle = (k) => setWhat((w) => (w.includes(k) ? w.filter((x) => x !== k) : [...w, k]))
  return createPortal(
    <div className="cr-qprint">
      <div className="cr-qprint__bar">
        {[['A', 'Version A'], ['B', 'Version B'], ['key', 'Answer key']].filter(([k]) => k !== 'B' || quiz.B).map(([k, l]) => <button key={k} className={what.includes(k) ? 'is-on' : ''} onClick={() => toggle(k)}>{l}</button>)}
        <button className="is-go" onClick={() => window.print()}>Print</button>
        <button onClick={onClose}>Close</button>
      </div>
      <div className="cr-qprint__pages">
        {what.includes('A') && <QuizPaper quiz={quiz} v="A" name={name} date={date} />}
        {what.includes('B') && <QuizPaper quiz={quiz} v="B" name={name} date={date} />}
        {what.includes('key') && <><QuizPaper quiz={quiz} v="A" name={name} keyOnly />{quiz.B && <QuizPaper quiz={quiz} v="B" name={name} keyOnly />}</>}
      </div>
    </div>,
    document.body,
  )
}


// kivetítés: nagy betűs feladatlap, a megoldások egy gombnyomásra (a javításhoz)
function ProjectView({ quiz, name, onClose }) {
  const [v, setV] = useState('A')
  const [key, setKey] = useState(false)
  const items = quiz[v] || {}
  let no = 0
  return (
    <FullScreen color="#2B2F4A" onClose={onClose} className="cr-qpj">
      <div className="cr-qpj__wrap">
        <div className="cr-qpj__top">
          <b>{name}</b>
          {quiz.B && <span className="cr-qpj__seg">{['A', 'B'].map((x) => <button key={x} className={v === x ? 'is-on' : ''} onClick={() => setV(x)}>Version {x}</button>)}</span>}
          <button className={`cr-qpj__key${key ? ' is-on' : ''}`} onClick={() => setKey((k) => !k)}>{key ? 'Hide answers' : 'Show answers'}</button>
        </div>
        {TYPES.filter((t) => items[t.id]?.length).map((t) => {
          no += 1
          return (
            <section key={t.id} className="cr-qpj__task">
              <h3><span>{no}</span>{t.title}</h3>
              {t.id === 'gap' && <p className="cr-qpj__box">{[...items[t.id]].map((x) => x.box).sort().join(' · ')}</p>}
              <ol>
                {items[t.id].map((x, k) => (
                  <li key={k}>
                    <span>{t.id === 'choose' ? <>{x.before} <em>( {x.opts.join(' / ')} )</em> {x.after}</> : t.id === 'irr' ? <>{x.q} <small>({x.hu})</small></> : x.q}</span>
                    {key && <b className="cr-qpj__a">{x.a}</b>}
                  </li>
                ))}
              </ol>
            </section>
          )
        })}
        {key && <ul className="cr-qpj__rules">{RULES.slice(0, 4).map((r) => <li key={r}>{r}</li>)}</ul>}
      </div>
    </FullScreen>
  )
}
