import { useBackClose } from '../backstack.js'
import { useEffect, useMemo, useRef, useState } from 'react'
import { lessonTimeline, lessonLabel, splitKey, dayKey, getPlan } from './model.js'

/*
  Naptár kinézetű óraválasztó (a tanári óratábla naptár ikonjából):
  havi rács, kiemelve az órás napok; pötty, ha arra a napra már könyveltünk (új rendszer: jelölés)
  vagy van óraterv. Egy napra kattintva: egy óránál rögtön kiválasztja, többnél az órák közül lehet választani.
*/

const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const monthOf = (k) => String(k).slice(0, 7)
const addMonth = (m, n) => { const [y, mo] = m.split('-').map(Number); const d = new Date(y, mo - 1 + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` }

export default function LessonCalendar({ doc, value, onPick, onClose }) {
  const ref = useRef(null)
  const today = dayKey()
  const [month, setMonth] = useState(monthOf(value || today))
  const [day, setDay] = useState(null) // több órás nap: a választható órák
  const byDay = useMemo(() => {
    const m = new Map()
    for (const k of lessonTimeline(doc)) { const d = splitKey(k).date; m.set(d, [...(m.get(d) || []), k]) }
    return m
  }, [doc])
  // könyvelt napok (az új rendszer jelölései) és a megtervezett órák
  const marked = useMemo(() => new Set(doc.events.filter((e) => e.tr === 'fix' && e.l).map((e) => String(e.l).slice(0, 10))), [doc.events])
  const planned = (k) => (getPlan(doc, k)?.items || []).length > 0
  useBackClose(onClose)

  useEffect(() => {
    const close = (e) => { if (!ref.current?.contains(e.target)) onClose() }
    const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', esc, true)
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc, true) }
  }, [onClose])

  const [y, mo] = month.split('-').map(Number)
  const first = new Date(y, mo - 1, 1)
  const lead = (first.getDay() + 6) % 7
  const days = new Date(y, mo, 0).getDate()
  const cells = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`)]
  const pick = (d) => {
    const list = byDay.get(d) || []
    if (!list.length) return
    if (list.length === 1) { onPick(list[0]); onClose() } else setDay(d)
  }
  const cur = value ? splitKey(value).date : null

  return (
    <div className="cr-lcal" data-swipe ref={ref} role="dialog" aria-label="Pick a lesson">
      <div className="cr-lcal__head">
        <button type="button" className="cr-iconbtn cr-iconbtn--sm" data-swipe-prev onClick={() => { setMonth((m) => addMonth(m, -1)); setDay(null) }} aria-label="Previous month">‹</button>
        <b>{first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</b>
        <button type="button" className="cr-iconbtn cr-iconbtn--sm" data-swipe-next onClick={() => { setMonth((m) => addMonth(m, 1)); setDay(null) }} aria-label="Next month">›</button>
      </div>
      <div className="cr-lcal__grid">
        {WEEK.map((w) => <span key={w} className="cr-lcal__wd">{w}</span>)}
        {cells.map((d, i) => {
          if (!d) return <span key={`e${i}`} />
          const list = byDay.get(d) || []
          const has = list.length > 0
          return (
            <button key={d} type="button" disabled={!has}
              className={`cr-lcal__day ${has ? 'has-lesson' : ''} ${d === today ? 'is-today' : ''} ${d === cur ? 'is-on' : ''} ${d === day ? 'is-open' : ''} ${d < today ? 'is-past' : ''}`}
              onClick={() => pick(d)} title={has ? `${list.length} lesson${list.length === 1 ? '' : 's'}${marked.has(d) ? ' · marked' : ''}` : undefined}>
              <span>{Number(d.slice(8))}</span>
              {has && <i className="cr-lcal__dots">{list.map((k) => <b key={k} className={`${marked.has(d) ? 'is-marked' : planned(k) ? 'is-planned' : ''}`} />)}</i>}
            </button>
          )
        })}
      </div>
      {day && (
        <div className="cr-lcal__pick">
          <small>{lessonLabel(day, { weekday: 'long', day: 'numeric', month: 'long' })}</small>
          {(byDay.get(day) || []).map((k) => (
            <button key={k} type="button" className={`cr-btn cr-btn--sm ${k === value ? 'cr-btn--primary' : ''}`} onClick={() => { onPick(k); onClose() }}>
              {lessonLabel(k, { weekday: 'short' }, doc).replace(/^\w+\s·\s/, '')}
            </button>
          ))}
        </div>
      )}
      <div className="cr-lcal__foot">
        <span><i className="cr-lcal__key is-marked" />marked</span>
        <span><i className="cr-lcal__key is-planned" />planned</span>
        <span className="cr-spacer" />
        <button type="button" className="cr-link" onClick={() => { const list = byDay.get(today); if (list?.length) pick(today); else setMonth(monthOf(today)) }}>Today</button>
      </div>
    </div>
  )
}
