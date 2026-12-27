import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Sheet, Icon } from './ui.jsx'
import { uid } from './model.js'

/*
  Gyors jegyzetek óra közben (amit óra után meg kell keresni / el kell intézni).
  doc.notes = [{ id, text, at, done }] – csak a tanári dokumentumban, a diákoldalra nem megy ki.
*/
export const openNotes = (doc) => (doc?.notes || []).filter((n) => !n.done).length

export function QuickNotes({ doc, update, onClose, context = '' }) {
  const [text, setText] = useState('')
  const [showDone, setShowDone] = useState(false)
  const notes = [...(doc.notes || [])].sort((a, b) => b.at - a.at)
  const open = notes.filter((n) => !n.done)
  const done = notes.filter((n) => n.done)
  const add = (e) => {
    e.preventDefault()
    const t = text.trim()
    if (!t) return
    update((d) => ({ ...d, notes: [...(d.notes || []), { id: uid(), text: t.slice(0, 500), at: Date.now(), done: false, ...(context ? { ctx: context } : {}) }] }))
    setText('')
  }
  const set = (id, patch) => update((d) => ({ ...d, notes: (d.notes || []).map((n) => (n.id === id ? { ...n, ...patch } : n)) }))
  const remove = (id) => update((d) => ({ ...d, notes: (d.notes || []).filter((n) => n.id !== id) }))
  const when = (at) => new Date(at).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
  const item = (n) => (
    <li key={n.id} className={n.done ? 'is-done' : ''}>
      <button type="button" className={`cr-note__tick ${n.done ? 'is-on' : ''}`} onClick={() => set(n.id, { done: !n.done })} aria-pressed={n.done} aria-label={n.done ? 'Mark as to do' : 'Mark as done'}>{n.done && <Icon.check />}</button>
      <span className="cr-note__text">{n.text}<small>{when(n.at)}{n.ctx ? ` · ${n.ctx}` : ''}</small></span>
      <button type="button" className="cr-iconbtn cr-iconbtn--sm" onClick={() => remove(n.id)} aria-label="Delete note"><Icon.trash /></button>
    </li>
  )
  return (
    <Sheet title="Notes" color="#E0B33A" icon={<Icon.pencil />} onClose={onClose} className="cr-sheet--darktext cr-notes">
      <form className="cr-notes__add" onSubmit={add}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Quick note – e.g. find the audio for Unit 4" autoFocus maxLength={500} aria-label="New note" />
        <button type="submit" className="cr-btn cr-btn--primary" disabled={!text.trim()}><Icon.plus />Add</button>
      </form>
      <p className="cr-muted cr-notes__hint">Only you see these – for things to look up or do after the lesson.</p>
      {open.length ? <ul className="cr-notes__list">{open.map(item)}</ul> : <p className="cr-muted">Nothing to do – all clear.</p>}
      {done.length > 0 && (
        <>
          <button type="button" className="cr-link cr-notes__toggle" onClick={() => setShowDone((x) => !x)}>{showDone ? 'Hide' : 'Show'} done ({done.length})</button>
          {showDone && <ul className="cr-notes__list">{done.map(item)}</ul>}
        </>
      )}
    </Sheet>
  )
}

/*
  Az óratervbe épített jegyzet: az idővonal jobb szélén egy kis cetli (opcionális elem).
  Kattintásra a képernyő jobb alsó sarkából felgördülő panel – nem modális, a háttér görgethető, használható.
  Az órához kötve (n.l = óra kulcsa); a régi, órához nem kötött nyitott jegyzetek is látszanak a panelen.
  Csak a tanári dokumentumban – a diákok felé menő válaszokban (classview / studentview) nincs benne.
*/
function NotesPanel({ doc, update, lessonKey, label, onClose }) {
  const all = doc.notes || []
  const mine = all.filter((n) => n.l === lessonKey).sort((a, b) => a.at - b.at)
  const loose = all.filter((n) => !n.l && !n.done).sort((a, b) => a.at - b.at)
  const [text, setText] = useState('')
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
  const item = (n) => (
    <li key={n.id} className={n.done ? 'is-done' : ''}>
      <button type="button" className={`cr-note__tick ${n.done ? 'is-on' : ''}`} onClick={() => set(n.id, { done: !n.done })} aria-pressed={n.done} aria-label={n.done ? 'Mark as to do' : 'Mark as done'}>{n.done && <Icon.check />}</button>
      <span className="cr-note__text">{n.text}</span>
      <button type="button" className="cr-iconbtn cr-iconbtn--sm" onClick={() => remove(n.id)} aria-label="Delete note" title="Delete"><Icon.trash /></button>
    </li>
  )
  return createPortal(
    <motion.aside className="cr-npanel" role="complementary" aria-label="Lesson notes"
      initial={{ y: '110%' }} animate={{ y: 0 }} exit={{ y: '110%' }} transition={{ type: 'spring', stiffness: 380, damping: 34 }}>
      <div className="cr-npanel__head">
        <Icon.pencil /><b>Notes</b>
        <small>{label}</small>
        <button type="button" className="cr-iconbtn cr-iconbtn--sm" onClick={onClose} aria-label="Close notes" title="Close (Esc)"><Icon.close /></button>
      </div>
      <p className="cr-npanel__hint">Only you see these – never shown to students.</p>
      <div className="cr-npanel__body">
        {mine.length > 0 ? <ul className="cr-notes__list">{mine.map(item)}</ul> : <p className="cr-muted cr-npanel__empty">No notes for this lesson yet.</p>}
        {loose.length > 0 && (
          <>
            <small className="cr-lnotes__sub">Earlier notes (not tied to a lesson)</small>
            <ul className="cr-notes__list">{loose.map(item)}</ul>
          </>
        )}
      </div>
      <form className="cr-lnotes__add" onSubmit={add}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. find the audio for Unit 4" maxLength={500} aria-label="New note" autoFocus />
        <button type="submit" className="cr-btn cr-btn--sm cr-btn--primary" disabled={!text.trim()}><Icon.plus />Add</button>
      </form>
    </motion.aside>,
    document.body,
  )
}

export function LessonNotes({ doc, update, lessonKey, label = '', as: Tag = 'li', className = '' }) {
  const [open, setOpen] = useState(false)
  const all = doc.notes || []
  const mine = all.filter((n) => n.l === lessonKey)
  const todo = mine.filter((n) => !n.done)
  const loose = all.filter((n) => !n.l && !n.done).length
  const first = todo[0] || mine[0]
  return (
    <Tag className={`cr-lnotes ${mine.length ? 'has-notes' : ''} ${className}`}>
      <button type="button" className={`cr-lnotes__tile ${open ? 'is-open' : ''}`} onClick={() => setOpen((o) => !o)} aria-expanded={open}
        title="Notes for this lesson – only you see them">
        <span className="cr-lnotes__top">{mine.length ? <Icon.pencil /> : <Icon.plus />}<b>Notes</b>{todo.length > 0 && <i>{todo.length}</i>}</span>
        {first ? <span className="cr-lnotes__peek">{first.text}</span> : <small>{loose ? `${loose} earlier` : 'only you'}</small>}
      </button>
      <AnimatePresence>
        {open && <NotesPanel key="np" doc={doc} update={update} lessonKey={lessonKey} label={label} onClose={() => setOpen(false)} />}
      </AnimatePresence>
    </Tag>
  )
}
