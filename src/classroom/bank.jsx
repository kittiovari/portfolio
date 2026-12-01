import { useState } from 'react'
import { Sheet, Icon } from './ui.jsx'
import { Art, stepArt } from './art.jsx'
import { addFromBank, lessonLabel, removeFromBank, tagOf } from './model.js'

/*
  Feladatgyűjtemény: az órán el nem végzett (vagy félretett) feladatok.
  Innen időről időre bármelyik óra tervébe visszatehető (másolatként: „Add”),
  vagy a gyűjteményben marad („Add a copy”).
*/
// Feladatgyűjtemény ikon: banképület (saját SVG, a többi ikonnal azonos vonalstílus)
export function BankIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 9.5L12 4l9 5.5" /><path d="M6.5 11v6M12 11v6M17.5 11v6" /><path d="M3.5 20h17" /><path d="M4.5 17.5h15" />
    </svg>
  )
}

// „Alszik” ikon: holdsarló és z betűk – a nem aktuális (archívba tett) feladathoz
export function SleepIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z" /><path d="M15 3.5h3l-3 3.5h3" />
    </svg>
  )
}
// beadott munkák (érkezett tálca) ikon
export function TrayIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.5 13.5l2.4-7.2a2 2 0 0 1 1.9-1.3h8.4a2 2 0 0 1 1.9 1.3l2.4 7.2" /><path d="M3.5 13.5V18a1.5 1.5 0 0 0 1.5 1.5h14a1.5 1.5 0 0 0 1.5-1.5v-4.5h-5l-1 2h-5l-1-2z" />
    </svg>
  )
}

// Extra work archive ikon: archiváló doboz
export function ArchiveIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="5" rx="1.5" /><path d="M5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9" /><path d="M10 13h4" />
    </svg>
  )
}

export function BankList({ doc, update, lessonKey, onAdded, empty = null }) {
  const bank = doc.bank || []
  if (!bank.length) {
    return empty || <p className="cr-hint cr-hint--center">The task bank is empty. Tasks you did not manage to do in a lesson can be parked here (“→ Task bank” on the lesson timeline).</p>
  }
  return (
    <ul className="cr-bank">
      {bank.map((b) => {
        const it = b.item || {}
        const tags = (it.tags || []).map(tagOf).filter(Boolean)
        const hasText = Boolean((it.activity || '').trim())
        return (
          <li key={b.id} className="cr-bank__item" style={{ '--tg': tags[0]?.color || '#B9A9B6' }}>
            <span className="cr-bank__icon" aria-hidden="true"><Art name={stepArt(it)} className="cr-art" /></span>
            <div className="cr-bank__main">
              <b>{it.aim || 'Untitled task'}</b>
              <small>
                {it.minutes} min
                {tags.length > 0 && <> · {tags.map((t) => t.label).join(', ')}</>}
                {it.resources?.length > 0 && <> · {it.resources.length} file{it.resources.length === 1 ? '' : 's'}</>}
                {hasText && <> · has description</>}
                {b.from && <> · from {lessonLabel(b.from, { weekday: 'short', day: 'numeric', month: 'short' }, doc)}</>}
              </small>
            </div>
            <div className="cr-bank__actions">
              {lessonKey && (
                <button className="cr-btn cr-btn--sm cr-btn--primary" title="Move this task into the lesson" onClick={() => { update((d) => addFromBank(d, b.id, lessonKey)); onAdded?.(b) }}>
                  <Icon.plus />Add
                </button>
              )}
              {lessonKey && (
                <button className="cr-btn cr-btn--sm" title="Add a copy – the task stays in the bank" onClick={() => { update((d) => addFromBank(d, b.id, lessonKey, { keep: true })); onAdded?.(b) }}>Copy</button>
              )}
              <button className="cr-iconbtn cr-iconbtn--sm" aria-label={`Remove ${it.aim || 'task'} from the bank`} title="Delete from the bank"
                onClick={() => { if (window.confirm(`Delete “${it.aim || 'this task'}” from the task bank?${it.resources?.length ? ' (Its files stay in Class settings → Files.)' : ''}`)) update((d) => removeFromBank(d, b.id)) }}>
                <Icon.trash />
              </button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

// Önálló ablak az idővonalról
export function BankSheet({ doc, update, lessonKey, onClose }) {
  return (
    <Sheet title="Task bank" color="#8FB6A0" icon={<BankIcon />} onClose={onClose} wide className="cr-sheet--darktext cr-bank-sheet">
      <p className="cr-hint">Tasks that did not fit into a lesson wait here. Add one to {lessonKey ? <b>{lessonLabel(lessonKey, { weekday: 'long', day: 'numeric', month: 'long' }, doc)}</b> : 'a lesson'} whenever there is time.</p>
      <BankList doc={doc} update={update} lessonKey={lessonKey} onAdded={onClose} />
    </Sheet>
  )
}

// A tervezőben: lenyíló szekció a „Add task” gombok alatt
export function BankPicker({ doc, update, lessonKey, onAdded }) {
  const [open, setOpen] = useState(false)
  const n = (doc.bank || []).length
  if (!n) return null
  return (
    <div className="cr-bankpick">
      <button type="button" className="cr-btn" aria-expanded={open} onClick={() => setOpen(!open)}>
        <BankIcon className="cr-bankicon" />From task bank <small>({n})</small>
      </button>
      {open && <BankList doc={doc} update={update} lessonKey={lessonKey} onAdded={(b) => { onAdded?.(b); if ((doc.bank || []).length <= 1) setOpen(false) }} />}
    </div>
  )
}
