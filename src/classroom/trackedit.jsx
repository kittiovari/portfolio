import { useMemo, useState } from 'react'
import { lessonTimeline, lessonLabel, splitKey, dayKey } from './model.js'
import { trackOf, trackFor, trackOpts, fixEvent, fmtSteps, JOKER_CAP } from './track.js'
import { StarMark } from './trackicons.jsx'

/*
  Utólagos javítás (csak tanár): óránként a lecke-pont és a házi állapota, a jokerek értéke,
  új joker hozzáadása. Semmit nem írunk át: minden javítás egy új { tr: 'fix' } bejegyzés,
  a pálya ebből számol újra. Ha ettől változik az 5-ösök vagy az 1-esek száma, szólunk (e-KRÉTA).
*/

const PAGE = 12
const LP = [['none', '–', 'No lesson point'], ['point', 'Point', 'Lesson point +1'], ['card', 'Card', 'Yellow card – no lesson point']]
const HW = [['done', 'Done', 'Homework done +½'], ['perfect', 'Flawless', 'Flawless homework +1'], ['missing', 'Missing', 'Missing homework'], ['excused', 'None', 'No homework / excused']]

function Seg({ value, options, onPick, label }) {
  return (
    <span className="cr-ted__seg" role="radiogroup" aria-label={label}>
      {options.map(([id, text, title]) => (
        <button key={id} type="button" role="radio" aria-checked={value === id} title={title}
          className={`${value === id ? 'is-on' : ''} is-${id}`} onClick={() => value !== id && onPick(id)}>
          {id === 'point' ? <StarMark on className="cr-ted__ic" /> : id === 'card' ? <i className="cr-ted__card" /> : null}{text}
        </button>
      ))}
    </span>
  )
}

export default function TrackEditor({ doc, sid, metro, update, onDone }) {
  const [more, setMore] = useState(1)
  const [msg, setMsg] = useState('')
  const [add, setAdd] = useState({ note: '', v: 1, date: dayKey() })
  const st = useMemo(() => trackFor(trackOf(doc.events, trackOpts(doc)), sid), [doc, sid])

  // az órák: a tanév eddigi órái + ahol a diáknak bejegyzése van (a régi, nap szerinti csoportok is)
  const rows = useMemo(() => {
    const today = dayKey()
    const byL = new Map()
    for (const x of st.history) if (x.l) {
      const r = byL.get(x.l) || {}
      if (x.kind === 'lesson' || x.kind === 'card') r.lp = x.kind === 'lesson' ? 'point' : 'card'
      if (x.kind === 'hw' || x.kind === 'nohw') r.hw = x.kind === 'hw' ? (x.perfect ? 'perfect' : 'done') : 'missing'
      if (x.edited) r.edited = true
      byL.set(x.l, r)
    }
    const keys = new Set(lessonTimeline(doc).filter((k) => splitKey(k).date <= today))
    for (const l of byL.keys()) keys.add(l)
    return [...keys].sort().reverse().map((l) => ({ l, ...(byL.get(l) || {}), absent: doc.attendance?.[splitKey(l).date]?.[sid] === 'absent' }))
  }, [doc, sid, st])

  const jokers = st.history.filter((x) => x.kind === 'joker' || x.kind === 'bonus' || x.kind === 'game').slice().reverse()

  const apply = (fix) => {
    const next = [...doc.events, fix]
    const after = trackFor(trackOf(next, trackOpts(doc)), sid)
    const notes = []
    if (after.finishes !== st.finishes) notes.push(`grade 5s: ${st.finishes} → ${after.finishes}`)
    if (after.cardOnes !== st.cardOnes) notes.push(`grade 1s: ${st.cardOnes} → ${after.cardOnes}`)
    if (notes.length && !window.confirm(`This changes the ${notes.join(' and ')}.\n\nRemember to update e-KRÉTA too. Save the change?`)) return
    update((d) => ({ ...d, events: [...d.events, fix] }))
    setMsg(notes.length ? `Saved · ${notes.join(' · ')} – update e-KRÉTA` : `Saved · now at ${fmtSteps(after.pos)} ${metro ? 'stops' : 'km'}`)
  }

  // mindent nulláz: minden bejegyzéshez egy „törlő” javítás (az eredetiek a történetben maradnak)
  const clearLesson = (lk) => {
    if (!window.confirm(`Clear everything ${label(lk)}? Points, homework, jokers, excellences and yellow card of this lesson.`)) return
    const seen = new Set()
    const fixes = []
    for (const x of st.history.filter((y) => y.l === lk)) {
      const f = x.kind === 'lesson' || x.kind === 'card' ? (x.l && { slot: 'lp', l: x.l, val: 'none' })
        : x.kind === 'hw' || x.kind === 'nohw' ? (x.l && { slot: 'hw', l: x.l, val: 'excused' })
          : x.kind === 'bonus' ? (x.ref && { slot: 'bx', ref: x.ref, l: x.l, val: 0 })
            : x.kind === 'joker' ? (x.ref && { slot: 'jk', ref: x.ref, l: x.l, val: 0 })
              : x.kind === 'game' ? (x.ref && { slot: 'gw', ref: x.ref, l: x.l, val: 0 })
              : x.kind === 'spend' ? (x.ref && { slot: 'qs', ref: x.ref, l: x.l, val: 'none' }) : null
      if (!f) continue
      const k = `${f.slot}|${f.ref || f.l}`
      if (seen.has(k)) continue
      seen.add(k)
      fixes.push(fixEvent({ ed: true, s: sid, ...f }))
    }
    if (!fixes.length) { setMsg('Nothing to reset'); return }
    const after = trackFor(trackOf([...doc.events, ...fixes], trackOpts(doc)), sid)
    update((d) => ({ ...d, events: [...d.events, ...fixes] }))
    setMsg(`Lesson cleared · now at ${fmtSteps(after.pos)} ${metro ? 'stops' : 'km'} · level ${after.run}`)
  }

  const label = (l) => (l.includes('@') ? lessonLabel(l, undefined, doc) : `${lessonLabel(l)} · old entries`)

  return (
    <div className="cr-ted">
      <header className="cr-ted__head">
        <div>
          <h4>Edit points</h4>
          <p className="cr-muted">Change any earlier lesson – the {metro ? 'line' : 'race'} is recalculated straight away. Nothing is deleted: the original entries stay in the history.</p>
        </div>
        <span className="cr-ted__headbtns">
          <button type="button" className="cr-btn" onClick={onDone}>Done</button>
        </span>
      </header>
      {msg && <p className="cr-ted__msg" role="status">{msg}</p>}

      <div className="cr-ted__block">
        <h5>Lessons</h5>
        <ul className="cr-ted__rows">
          {rows.slice(0, more * PAGE).map((r) => (
            <li key={r.l} className={r.edited ? 'is-edited' : ''}>
              <span className="cr-ted__when"><b>{label(r.l)}</b>{r.absent ? <small className="cr-ted__abs">Absent</small> : r.edited ? <small>edited</small> : null}
                {st.history.some((y) => y.l === r.l && (y.v || y.kind === 'card' || y.kind === 'nohw')) && <button type="button" className="cr-link cr-ted__clear" onClick={() => clearLesson(r.l)}>Clear this lesson</button>}</span>
              <Seg label="Lesson point" value={r.lp || 'none'} options={LP} onPick={(val) => apply(fixEvent({ ed: true, s: sid, slot: 'lp', l: r.l, val }))} />
              <Seg label="Homework" value={r.hw || 'excused'} options={HW} onPick={(val) => apply(fixEvent({ ed: true, s: sid, slot: 'hw', l: r.l, val }))} />
            </li>
          ))}
        </ul>
        {rows.length > more * PAGE && <button type="button" className="cr-btn cr-ted__more" onClick={() => setMore((m) => m + 1)}>Show earlier lessons</button>}
      </div>

      <div className="cr-ted__block">
        <h5>Extra work & excellence <small className="cr-muted">jokers: at most {JOKER_CAP} steps per {'level'}</small></h5>
        {jokers.length ? (
          <ul className="cr-ted__rows">
            {jokers.map((x) => (
              <li key={x.ref || x.t}>
                <span className="cr-ted__when"><b>{new Date(x.t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</b><small>{x.kind === 'bonus' ? `Excellence${x.why ? ` · ${x.why}` : ''}` : x.kind === 'game' ? `Game win${x.why && x.why !== 'Class game win' ? ` · ${x.why}` : ''}` : x.why}{x.gain < x.v ? (x.gain ? ` · counts ${fmtSteps(x.gain)} (limit)` : ' · over the limit') : ''}</small></span>
                <Seg label="Value" value={String(x.v)} options={x.kind === 'game' ? [['0.5', '+½', 'Half a step'], ['0', 'Remove', 'Remove this game win']] : x.kind === 'bonus' ? [['0.5', '+½', 'Half a step'], ['1', '+1', 'One step'], ['0', 'Remove', 'Remove this excellence point']] : [['0.5', '+½', 'Half a step'], ['1', '+1', 'One step'], ['0', 'Remove', 'Remove this joker']]}
                  onPick={(val) => x.ref && apply(fixEvent({ ed: true, s: sid, slot: x.kind === 'bonus' ? 'bx' : x.kind === 'game' ? 'gw' : 'jk', ref: x.ref, l: x.l, val: Number(val), note: x.why }))} />
              </li>
            ))}
          </ul>
        ) : <p className="cr-muted">No extra work yet.</p>}
        <form className="cr-ted__add" onSubmit={(e) => {
          e.preventDefault()
          const at = new Date(`${add.date}T12:00:00`).getTime()
          if (!Number.isFinite(at)) return
          apply(fixEvent({ ed: true, s: sid, slot: 'jk', val: add.v, note: add.note.trim() || 'Extra work', at }))
          setAdd((a) => ({ ...a, note: '' }))
        }}>
          <input className="cr-input" placeholder="Extra work (optional note)" value={add.note} maxLength={120} onChange={(e) => setAdd((a) => ({ ...a, note: e.target.value }))} />
          <input className="cr-input cr-ted__date" type="date" value={add.date} max={dayKey()} onChange={(e) => setAdd((a) => ({ ...a, date: e.target.value }))} aria-label="Date" />
          <Seg label="Joker value" value={String(add.v)} options={[['0.5', '+½', 'Half a step'], ['1', '+1', 'One step']]} onPick={(v) => setAdd((a) => ({ ...a, v: Number(v) }))} />
          <button type="submit" className="cr-btn cr-btn--primary">Add joker</button>
        </form>
      </div>
    </div>
  )
}
