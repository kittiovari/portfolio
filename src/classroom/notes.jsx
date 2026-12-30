import { useBackClose } from '../backstack.js'
import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Icon } from './ui.jsx'
import { uid, pickName, lessonLabel } from './model.js'
import { fmtSteps, QUIZ_STEPS, MISS_PER_ONE, CARD_PER_ONE, PRAISE_AT, PRAISE_LABEL } from './track.js'
import { useTrack } from './trackboard.jsx'
import { PraiseIcon } from './trackicons.jsx'



/*
  Teendők (To-do) – az óratervbe épített cetli (az idővonal jobb szélén) és a jobb alsó sarokból felgördülő panel.
  Két forrás egy helyen:
   • e-KRÉTA: a pályarendszer automatikusan összegyűjti a naplóba írandó jegyeket
     (célba érés = 5, minden 10. kiválóság = dicséret, minden 10. sárga lap = 1).
     Kipipálva: doc.kreta[kulcs] = időpont. Ha a jelölést visszavonod, a tétel magától eltűnik.
   • saját teendők: doc.notes – az órához kötve (n.l), a régiek órához kötés nélkül is látszanak.
  Nem modális, a háttér görgethető. Csak a tanári dokumentumban – a diáknézetek nem kapják meg.
*/
const GRADE_WHAT = {
  finish: (g) => `Reached the finish (no. ${g.n})`,
  praise: (g) => `${g.n * PRAISE_AT}th excellence – ${PRAISE_LABEL.toLowerCase()}`,
  hw1: (g) => `${g.n * MISS_PER_ONE}th missing homework`,
  card1: (g) => `${g.n * CARD_PER_ONE}th yellow card`,
}

// az összes naplóba írandó jegy (nyitott és beírt), a legújabb elöl
export function kretaItems(doc, map) {
  if (!doc || !map) return []
  const out = []
  for (const s of doc.students || []) {
    const st = map.get(s.id)
    if (!st?.grades?.length && !st?.checks?.length) continue
    for (const g of st.grades) {
      const key = `${s.id}|${g.key}`
      out.push({ key, sid: s.id, name: pickName(s, doc.students), avatar: s.avatar, grade: g.grade, praise: g.type === 'praise', what: GRADE_WHAT[g.type]?.(g) || g.type, t: g.t, l: g.l, done: doc.kreta?.[key] || 0 })
    }
    // ellenőrizendő: egy utólagos javítás miatt a mini teszt kihagyás beváltásakor már nem volt 10 lépés a futamban
    for (const c of st.checks || []) {
      const key = `${s.id}|${c.key}`
      out.push({ key, sid: s.id, name: pickName(s, doc.students), avatar: s.avatar, grade: '!', check: true,
        what: `Mini test retake swap – after a later correction only ${fmtSteps(c.take)} of ${QUIZ_STEPS} steps were on the track. Keep it, or give the retake back with 🎟`, t: c.t, l: c.l, done: doc.kreta?.[key] || 0 })
    }
  }
  // a pályarendszer bekapcsolása előtti, régi jegyek nem kellenek a listára
  const from = Number.isFinite(doc.trackFrom) ? doc.trackFrom : 0
  return out.filter((x) => x.t >= from).sort((a, b) => b.t - a.t)
}

const fmtDay = (t) => new Date(t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

function KretaList({ items, onTick }) {
  const [showDone, setShowDone] = useState(false)
  const open = items.filter((x) => !x.done)
  const done = items.filter((x) => x.done)
  const row = (x) => (
    <li key={x.key} className={`cr-kreta__row ${x.done ? 'is-done' : ''}`}>
      <button type="button" className={`cr-note__tick ${x.done ? 'is-on' : ''}`} onClick={() => onTick(x.key, !x.done)} aria-pressed={!!x.done}
        aria-label={x.check ? (x.done ? 'Mark as not checked' : 'Mark as checked') : x.done ? 'Mark as not entered' : 'Mark as entered in e-KRÉTA'} title={x.check ? (x.done ? 'Checked – click to undo' : 'Checked') : x.done ? 'Entered – click to undo' : 'Entered in e-KRÉTA'}>{x.done ? <Icon.check /> : null}</button>
      <b className={`cr-kreta__grade is-${x.check ? 'check' : x.praise ? 'praise' : x.grade}`} aria-label={x.check ? 'Check' : x.praise ? PRAISE_LABEL : `Grade ${x.grade}`}>{x.praise ? <PraiseIcon /> : x.grade}</b>
      <span className="cr-kreta__txt"><b>{x.name}</b><small>{x.what} · {fmtDay(x.t)}</small></span>
    </li>
  )
  return (
    <div className="cr-kreta" role="group" aria-label="Grades to enter in e-KRÉTA">
      <small className="cr-lnotes__sub cr-kreta__h"><i className="cr-kreta__logo">e</i>e-KRÉTA – to enter{open.length ? <em>{open.length}</em> : null}</small>
      {open.length ? <ul className="cr-notes__list">{open.map(row)}</ul> : <p className="cr-muted cr-npanel__empty">All grades entered.</p>}
      {done.length > 0 && (
        <>
          <button type="button" className="cr-link cr-notes__toggle" onClick={() => setShowDone((v) => !v)}>{showDone ? 'Hide' : 'Show'} entered ({done.length})</button>
          {showDone && <ul className="cr-notes__list">{done.slice(0, 30).map(row)}</ul>}
        </>
      )}
    </div>
  )
}

function NotesPanel({ doc, update, lessonKey, label, kreta, onClose }) {
  const all = doc.notes || []
  const mine = all.filter((n) => n.l === lessonKey).sort((a, b) => a.at - b.at)
  // a más órákhoz írt, még nyitott teendők is látszanak – egy helyen minden, ami nincs kész
  const others = all.filter((n) => n.l !== lessonKey && !n.done).sort((a, b) => a.at - b.at)
  const [text, setText] = useState('')
  useBackClose(onClose)
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  const add = (e) => {
    e.preventDefault()
    const t = text.trim()
    if (!t) return
    update((d) => ({ ...d, notes: [...(d.notes || []), { id: uid(), text: t.slice(0, 500), at: Date.now(), done: false, l: lessonKey }] }))
    setText('')
  }
  const set = (id, patch) => update((d) => ({ ...d, notes: (d.notes || []).map((n) => (n.id === id ? { ...n, ...patch } : n)) }))
  const remove = (id) => update((d) => ({ ...d, notes: (d.notes || []).filter((n) => n.id !== id) }))
  const tick = (key, on) => update((d) => {
    const k = { ...(d.kreta || {}) }
    if (on) k[key] = Date.now(); else delete k[key]
    return { ...d, kreta: k }
  })
  const item = (n, showWhen) => (
    <li key={n.id} className={n.done ? 'is-done' : ''}>
      <button type="button" className={`cr-note__tick ${n.done ? 'is-on' : ''}`} onClick={() => set(n.id, { done: !n.done })} aria-pressed={n.done} aria-label={n.done ? 'Mark as to do' : 'Mark as done'}>{n.done && <Icon.check />}</button>
      <span className="cr-note__text">{n.text}{showWhen && <small>{n.l ? lessonLabel(n.l, undefined, doc) : fmtDay(n.at)}</small>}</span>
      <button type="button" className="cr-iconbtn cr-iconbtn--sm" onClick={() => remove(n.id)} aria-label="Delete" title="Delete"><Icon.trash /></button>
    </li>
  )
  return createPortal(
    <motion.aside className="cr-npanel" role="complementary" aria-label="To-do"
      initial={{ y: '110%' }} animate={{ y: 0 }} exit={{ y: '110%' }} transition={{ type: 'spring', stiffness: 380, damping: 34 }}>
      <div className="cr-npanel__head">
        <Icon.checkbox /><b>To-do</b>
        <small>{label}</small>
        <button type="button" className="cr-iconbtn cr-iconbtn--sm" onClick={onClose} aria-label="Close to-do" title="Close (Esc)"><Icon.close /></button>
      </div>
      <div className="cr-npanel__body">
        {kreta.length > 0 && <KretaList items={kreta} onTick={tick} />}
        <small className="cr-lnotes__sub">My to-do · this lesson</small>
        {mine.length > 0 ? <ul className="cr-notes__list">{mine.map((n) => item(n, false))}</ul> : <p className="cr-muted cr-npanel__empty">Nothing added for this lesson.</p>}
        {others.length > 0 && (
          <>
            <small className="cr-lnotes__sub">Still open from other lessons</small>
            <ul className="cr-notes__list">{others.map((n) => item(n, true))}</ul>
          </>
        )}
      </div>
      <form className="cr-lnotes__add" onSubmit={add}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a to-do – e.g. find the audio for Unit 4" maxLength={500} aria-label="New to-do" autoFocus />
        <button type="submit" className="cr-btn cr-btn--sm cr-btn--primary" disabled={!text.trim()}><Icon.plus />Add</button>
      </form>
    </motion.aside>,
    document.body,
  )
}

export function LessonNotes({ doc, update, lessonKey, label = '', as: Tag = 'li', className = '' }) {
  const [open, setOpen] = useState(false)
  const map = useTrack(doc)
  const kreta = useMemo(() => kretaItems(doc, map), [doc, map])
  const kOpen = kreta.filter((x) => !x.done).length
  const all = doc.notes || []
  const mine = all.filter((n) => n.l === lessonKey)
  const todo = mine.filter((n) => !n.done)
  const others = all.filter((n) => n.l !== lessonKey && !n.done).length
  const first = todo[0] || mine[0]
  const count = todo.length + others + kOpen
  return (
    <Tag className={`cr-lnotes ${mine.length || kOpen ? 'has-notes' : ''} ${className}`}>
      <button type="button" className={`cr-lnotes__tile ${open ? 'is-open' : ''}`} onClick={() => setOpen((o) => !o)} aria-expanded={open}
        title="To-do: e-KRÉTA grades and your own notes – only you see them">
        <span className="cr-lnotes__top">{count ? <Icon.checkbox /> : <Icon.plus />}<b>To-do</b>{count > 0 && <i>{count}</i>}</span>
        {kOpen > 0 ? <span className="cr-lnotes__peek cr-lnotes__kreta">{kOpen} for <span className="cr-nowrap">e-KRÉTA</span></span>
          : first ? <span className="cr-lnotes__peek">{first.text}</span> : <small>{others ? `${others} open` : 'only you'}</small>}
      </button>
      <AnimatePresence>
        {open && <NotesPanel key="np" doc={doc} update={update} lessonKey={lessonKey} label={label} kreta={kreta} onClose={() => setOpen(false)} />}
      </AnimatePresence>
    </Tag>
  )
}
