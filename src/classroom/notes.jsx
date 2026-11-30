import { useState } from 'react'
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
