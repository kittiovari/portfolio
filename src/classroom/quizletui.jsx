import { useState } from 'react'
import Avatar from './Avatar.jsx'
import { Icon } from './ui.jsx'
import { Art } from './art.jsx'
import { dayKey, nameOf, sortStudents, uid, lessonLabel, periodLabel } from './model.js'
import {
  unitsSorted, unitOn, unitEnd, helpersOf, unitEntry, suggestHelpers, turnCounts, TEST_KINDS, testKindLabel, WEEKDAY_NAMES, lessonsOnDay, testLesson, upcomingTests, nextVocabQuiz,
} from './quizlet.js'

/*
  Quizlet-felelősök és dolgozatok – tanári beállítás (Class settings → Quizlet & tests)
  és a diákoldal kártyái. A logika a quizlet.js-ben (a szerver is azt használja).
*/

const fmtDay = (k, opts = { weekday: 'short', day: 'numeric', month: 'short' }) => new Date(`${k.slice(0, 10)}T12:00`).toLocaleDateString('en-GB', opts)

// ── Egy unit Quizlet-felelőse(i): választás az avatarokból, „igazságos” javaslat, a szókészlet linkje ──
function UnitPicker({ doc, unit, per, exclude, isNow, onSet, onUrl }) {
  const e = unitEntry(doc, unit.id)
  const chosen = helpersOf(doc, unit.id)
  const [open, setOpen] = useState(isNow && !chosen.length)
  const counts = turnCounts(doc)
  const toggle = (id) => onSet(chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id])
  const name = unit.name?.trim() || 'Unnamed unit'
  return (
    <div className={`cr-qturn ${isNow ? 'is-now' : ''}`}>
      <div className="cr-qturn__head">
        <b>{name}</b>
        <small>{unit.from ? `${fmtDay(unit.from)} – ${unitEnd(doc, unit) < '9999' ? fmtDay(unitEnd(doc, unit)) : 'open'}` : 'no dates yet'}{isNow ? ' · now' : ''}</small>
        <span className="cr-spacer" />
        <button type="button" className="cr-btn cr-btn--sm" onClick={() => onSet(suggestHelpers(doc, per, exclude))} title="Picks the students who have had the fewest units so far">
          <Icon.shuffle />Suggest
        </button>
        <button type="button" className="cr-btn cr-btn--sm" aria-expanded={open} onClick={() => setOpen((x) => !x)}>{open ? 'Done' : chosen.length ? 'Change' : 'Choose'}</button>
      </div>
      <div className="cr-qturn__chosen">
        {chosen.length ? chosen.map((id) => {
          const s = doc.students.find((x) => x.id === id)
          return s ? <span key={id} className="cr-qchip"><Avatar a={s.avatar} />{nameOf(s)} {s.last}<button type="button" onClick={() => toggle(id)} aria-label={`Remove ${nameOf(s)}`}><Icon.close /></button></span> : null
        }) : <span className="cr-muted">No Quizlet Master yet.</span>}
        {e.at ? <span className="cr-qturn__done">✓ word set uploaded {fmtDay(dayKey(new Date(e.at)))}</span> : null}
      </div>
      {open && (<>
        <div className="cr-qturn__pick" role="group" aria-label={`Pick the Quizlet Master for ${name}`}>
          {sortStudents(doc.students).map((s) => (
            <button key={s.id} type="button" className={`cr-qpick ${chosen.includes(s.id) ? 'is-on' : ''}`} aria-pressed={chosen.includes(s.id)} onClick={() => toggle(s.id)} title={`${counts[s.id] || 0} unit${counts[s.id] === 1 ? '' : 's'} so far`}>
              <Avatar a={s.avatar} /><span>{nameOf(s)}</span>{counts[s.id] ? <small>{counts[s.id]}×</small> : null}
            </button>
          ))}
        </div>
        <label className="cr-field"><span>Link to this unit’s word set <small className="cr-muted">(optional)</small></span>
          <input type="url" value={e.url || ''} placeholder="https://quizlet.com/…" onChange={(ev) => onUrl(ev.target.value.trim())} />
        </label>
      </>)}
    </div>
  )
}

export function QuizletSettings({ doc, update, onOpenUnits }) {
  const [showPast, setShowPast] = useState(false)
  const q = doc.quizlet || {}
  const today = dayKey()
  const per = q.per || 1
  const setQ = (patch) => update((d) => ({ ...d, quizlet: { ...(d.quizlet || {}), ...patch } }))
  const setUnit = (id, patch) => update((d) => {
    const dq = d.quizlet || {}
    const units = dq.units || {}
    return { ...d, quizlet: { ...dq, units: { ...units, [id]: { ...(units[id] || {}), ...patch } } } }
  })
  const units = unitsSorted(doc)
  const now = unitOn(doc, today)
  const isPast = (u) => u.from && unitEnd(doc, u) < today
  const shown = units.filter((u) => showPast || !isPast(u))
  const pastN = units.filter(isPast).length
  return (
    <>
      <h3 className="cr-settings__h"><Art name="quizlet" className="cr-art cr-art--sm" />Quizlet <small className="cr-muted">· vocabulary practice, students see it on the class page</small></h3>
      <div className="cr-qset">
        <div className="cr-qset__row">
          <label className="cr-field"><span>Link to the class on Quizlet</span>
            <input type="url" value={q.url || ''} placeholder="https://quizlet.com/class/…" onChange={(e) => setQ({ url: e.target.value.trim() })} />
          </label>
          <label className="cr-field cr-qset__per"><span>Quizlet Masters per unit</span>
            <select value={per} onChange={(e) => setQ({ per: Number(e.target.value) })}>
              {[1, 2, 3].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
        </div>
        <p className="cr-muted cr-qset__note">
          Each unit gets its own Quizlet Master, who uploads the unit’s word set. Give the <b>Quizlet Master</b> point on the <b>Attendance</b> card of the lesson – this marks the set as uploaded.
        </p>
        {!units.length && (
          <p className="cr-qset__empty">No units yet. {onOpenUnits ? <button type="button" className="cr-link" onClick={onOpenUnits}>Add units</button> : 'Add units above'} to pick a Quizlet Master for each.</p>
        )}
        {shown.map((u) => {
          const prev = units[units.indexOf(u) - 1]
          return (
            <UnitPicker key={u.id} doc={doc} unit={u} per={per} isNow={now?.id === u.id}
              exclude={prev ? helpersOf(doc, prev.id) : []}
              onSet={(ids) => setUnit(u.id, { by: ids })} onUrl={(url) => setUnit(u.id, { url })} />
          )
        })}
        {pastN > 0 && <div className="cr-qset__row"><button type="button" className="cr-link" onClick={() => setShowPast((x) => !x)}>{showPast ? 'Hide' : 'Show'} past units ({pastN})</button></div>}
      </div>
    </>
  )
}

export function TestsSettings({ doc, update }) {
  const [showPast, setShowPast] = useState(false)
  const today = dayKey()
  const rule = doc.vocabQuiz || { mode: 'off', weekday: 1 }
  const setRule = (patch) => update((d) => ({ ...d, vocabQuiz: { ...(d.vocabQuiz || { mode: 'off', weekday: 1 }), ...patch } }))
  const tests = [...(doc.tests || [])].sort((a, b) => (a.date < b.date ? -1 : 1))
  const setTest = (id, patch) => update((d) => ({ ...d, tests: (d.tests || []).map((t) => (t.id === id ? { ...t, ...patch } : t)) }))
  const add = () => {
    const d = new Date(); d.setDate(d.getDate() + 7)
    update((x) => ({ ...x, tests: [...(x.tests || []), { id: uid(), date: dayKey(d), kind: 'test', title: '' }] }))
  }
  const remove = (id) => update((d) => ({ ...d, tests: (d.tests || []).filter((t) => t.id !== id) }))
  const shown = tests.filter((t) => showPast || !t.date || t.date >= today)
  const pastN = tests.length - tests.filter((t) => !t.date || t.date >= today).length
  return (
    <>
      <h3 className="cr-settings__h"><Art name="perfect_task" className="cr-art cr-art--sm" />Tests &amp; quizzes <small className="cr-muted">· shown to students as important dates</small></h3>
      <div className="cr-qset">
        <div className="cr-qset__row">
          <label className="cr-field"><span>Vocabulary quiz</span>
            <select value={rule.mode || 'off'} onChange={(e) => setRule({ mode: e.target.value })}>
              <option value="off">No regular quiz</option>
              <option value="every">At the start of every lesson</option>
              <option value="weekly">Once a week</option>
            </select>
          </label>
          {rule.mode === 'weekly' && (
            <label className="cr-field"><span>On</span>
              <select value={rule.weekday || 1} onChange={(e) => setRule({ weekday: Number(e.target.value) })}>
                {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{WEEKDAY_NAMES[n]} (first lesson of the day)</option>)}
              </select>
            </label>
          )}
        </div>
        <ul className="cr-tests">
          {shown.map((t) => (
            <li key={t.id} className={t.date && t.date < today ? 'is-past' : ''}>
              <input type="date" value={t.date || ''} onChange={(e) => setTest(t.id, { date: e.target.value })} aria-label="Date" />
              <select value={t.kind || 'test'} onChange={(e) => setTest(t.id, { kind: e.target.value })} aria-label="Type">
                {TEST_KINDS.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}
              </select>
              {lessonsOnDay(doc, t.date).length > 1 && (
                <select value={testLesson(doc, t)?.period ?? ''} onChange={(e) => setTest(t.id, { period: Number(e.target.value) })} aria-label="Lesson">
                  {lessonsOnDay(doc, t.date).map((l) => <option key={l.period} value={l.period}>{l.time} · {periodLabel(l.period)}</option>)}
                </select>
              )}
              <input value={t.title || ''} placeholder="Topic, e.g. Unit 3 – Past simple" maxLength={80} onChange={(e) => setTest(t.id, { title: e.target.value })} aria-label="Topic" />
              <button type="button" className="cr-iconbtn cr-iconbtn--sm" onClick={() => remove(t.id)} aria-label="Delete test"><Icon.trash /></button>
            </li>
          ))}
        </ul>
        <div className="cr-qset__row">
          <button type="button" className="cr-btn cr-btn--sm" onClick={add}><Icon.plus />Add test</button>
          {pastN > 0 && <button type="button" className="cr-link" onClick={() => setShowPast((x) => !x)}>{showPast ? 'Hide' : 'Show'} past tests ({pastN})</button>}
        </div>
      </div>
    </>
  )
}

// ── Diákoldal ──
// a Quizlet hivatalos appja (Google Play / App Store)
const QUIZLET_APPS = [
  { id: 'android', label: 'Android', href: 'https://play.google.com/store/apps/details?id=com.quizlet.quizletandroid' },
  { id: 'ios', label: 'iPhone / iPad', href: 'https://apps.apple.com/app/quizlet-ai-powered-flashcards/id546473125' },
]
// saját, egyszerű jelek: Google Play (lejátszás-háromszög) és App Store (alma)
const StoreIcon = ({ id }) => (id === 'android' ? (
  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 3.8v16.4a.8.8 0 0 0 1.2.7l13.4-8.2a.8.8 0 0 0 0-1.4L7.2 3.1A.8.8 0 0 0 6 3.8z" /><path d="M6.3 3.4 15 12l-8.7 8.6" />
  </svg>
) : (
  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M16.2 8.3c-1.4-.9-2.8-.4-4.2.2-1.4-.6-2.8-1.1-4.2-.2-2.4 1.5-2.3 5.6-.6 8.7 1 1.9 2.4 3.6 3.6 3.3.5-.1.8-.4 1.2-.4s.7.3 1.2.4c1.2.3 2.6-1.4 3.6-3.3.6-1 .9-2 1.1-2.9-1.5-.7-2.3-2.4-1.7-4 .1-.6 0-1.3 0-1.8z" /><path d="M12 8.4c0-2 1-3.6 2.8-4.2" />
  </svg>
))
// data: a classview válasza (students, lessons, quizlet, tests, vocabQuiz)
export function StudentQuizletCard({ data }) {
  const q = data.quizlet
  if (!q) return null
  const helpers = (q.helpers || []).map((id) => data.students.find((s) => s.id === id)).filter(Boolean)
  return (
    <div className="cr-board__card cr-qcard">
      <h3><Art name="quizlet" className="cr-art cr-art--lg" />Quizlet
        {/* az app letöltése: kis ikongombok a cím mellett (nem nő tőle a kártya) */}
        <span className="cr-qcard__apps">
          {QUIZLET_APPS.map((a) => <a key={a.id} className="cr-iconbtn cr-iconbtn--sm" href={a.href} target="_blank" rel="noopener noreferrer" aria-label={`Get the Quizlet app – ${a.label}`} title={`Get the Quizlet app – ${a.label}`}><StoreIcon id={a.id} /></a>)}
        </span>
      </h3>
      {helpers.length > 0 && (
        <p className="cr-qcard__who">
          <span className="cr-qcard__avs">{helpers.map((s) => <Avatar key={s.id} a={s.avatar} />)}</span>
          <span>Quizlet Master{helpers.length > 1 ? 's' : ''}: <b>{helpers.map((s) => `${nameOf(s)} ${s.last ? `${s.last[0]}.` : ''}`.trim()).join(', ')}</b>
            {q.unit && <small>{q.unit.name || 'This unit'}{q.unit.from ? ` · ${fmtDay(q.unit.from)}${q.unit.to ? ` – ${fmtDay(q.unit.to)}` : ''}` : ''}</small>}
            {!q.unit && q.from && <small>{fmtDay(q.from)} – {fmtDay(q.to)}</small>}</span>
        </p>
      )}
      {(q.lastSet || q.lastSetTitle) && (
        <p className="cr-qcard__last">Newest word set: {q.lastSetTitle ? (q.lastSetUrl ? <a href={q.lastSetUrl} target="_blank" rel="noopener noreferrer"><b>{q.lastSetTitle}</b></a> : <b>{q.lastSetTitle}</b>) : null}
          {q.lastSet ? <>{q.lastSetTitle ? ' · ' : ''}<b>{new Date(q.lastSet).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</b></> : null}</p>
      )}
      {q.url && <a className="cr-btn cr-btn--primary cr-qcard__go" href={q.url} target="_blank" rel="noopener noreferrer">Open Quizlet<Icon.next /></a>}
    </div>
  )
}

export function StudentTestsCard({ data }) {
  const today = dayKey()
  const keys = (data.lessons || []).map((l) => l.key)
  const vq = nextVocabQuiz(data.vocabQuiz, keys, today)
  const list = upcomingTests({ tests: data.tests }, today, 6)
  if (!list.length && !vq && data.vocabQuiz?.mode !== 'every') return null
  const kindLabel = testKindLabel
  return (
    <div className="cr-board__card cr-testcard">
      <h3><Art name="perfect_task" className="cr-art cr-art--lg" />Tests &amp; quizzes</h3>
      {data.vocabQuiz?.mode === 'every' && <p className="cr-testcard__rule"><b>Vocabulary quiz</b> at the start of every lesson{vq ? ` · next: ${lessonLabel(vq, { weekday: 'long', day: 'numeric', month: 'long' })}` : ''}</p>}
      {data.vocabQuiz?.mode === 'weekly' && vq && <p className="cr-testcard__rule"><b>Weekly vocabulary quiz</b> · next: {lessonLabel(vq, { weekday: 'long', day: 'numeric', month: 'long' })}</p>}
      {list.length > 0 && (
        <ul className="cr-testcard__list">
          {list.map((t) => (
            <li key={t.id} className={`is-${t.kind || 'test'}`}>
              <span className="cr-testcard__date"><b>{new Date(`${t.date}T12:00`).getDate()}</b><small>{new Date(`${t.date}T12:00`).toLocaleDateString('en-GB', { month: 'short' })}</small></span>
              <span><b>{kindLabel(t.kind)}</b>{t.title ? ` – ${t.title}` : ''}<small>{fmtDay(t.date, { weekday: 'long' })}{t.time ? ` · ${t.time} · ${periodLabel(t.period)}` : ''}</small></span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
