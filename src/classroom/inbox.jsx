import { useEffect, useRef, useState } from 'react'
import Avatar from './Avatar.jsx'
import { Sheet, Icon } from './ui.jsx'
import { fullName, nameOf } from './model.js'

/*
  Privát üzenetek: a diák a saját lapjáról (személyes kóddal) ír a tanárnak, a tanár a postafiókból
  válaszol. A szálat csak a diák és a tanár látja (szerveren a diák blobjában, titkosítva).
*/
export const MAX_MSG = 1000
const when = (t) => {
  const d = new Date(t)
  const today = new Date()
  const same = d.toDateString() === today.toDateString()
  return same ? d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

export function MailIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="3" /><path d="M4 7.5l8 6 8-6" />
    </svg>
  )
}

// tanári jelvény: a még el nem olvasott diák-üzenetek száma
export const unreadFromStudents = (work) => Object.values(work || {}).reduce((n, w) => n + (w.msgs || []).filter((m) => m.from === 's' && !m.read).length, 0)
// diák: a még el nem olvasott tanári válaszok
export const unreadFromTeacher = (msgs) => (msgs || []).filter((m) => m.from === 't' && !m.read).length

function Bubbles({ msgs, mine, theirName, onDelete }) {
  const end = useRef(null)
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }) }, [msgs.length])
  return (
    <ol className="cr-thread" aria-live="polite">
      {msgs.map((m) => (
        <li key={m.id} className={`cr-thread__msg ${m.from === mine ? 'is-mine' : 'is-theirs'}`}>
          <p>{m.text}</p>
          <small>{m.from === mine ? 'You' : theirName} · {when(m.at)}
            {onDelete && <button type="button" className="cr-link" onClick={() => onDelete(m)} aria-label="Delete message">Delete</button>}
          </small>
        </li>
      ))}
      <li ref={end} aria-hidden="true" />
    </ol>
  )
}

function Composer({ onSend, placeholder, busy, error }) {
  const [text, setText] = useState('')
  const send = async () => {
    const t = text.trim()
    if (!t || busy) return
    if (await onSend(t)) setText('')
  }
  return (
    <div className="cr-compose-msg">
      <textarea rows={3} maxLength={MAX_MSG} value={text} placeholder={placeholder} spellCheck lang="en-GB" aria-label="Message"
        onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); send() } }} />
      <div className="cr-compose-msg__bar">
        <small className="cr-muted">{text.length} / {MAX_MSG}</small>
        {error && <small className="cr-codeform__err" role="alert">{error}</small>}
        <span className="cr-spacer" />
        <button type="button" className="cr-btn cr-btn--primary cr-btn--sm" onClick={send} disabled={!text.trim() || busy}>Send</button>
      </div>
    </div>
  )
}

// ── Diák: a saját lapján (Messages fül) ──
async function studentPost(cls, body) {
  const res = await fetch(`/api/studentwork/${cls}`, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  const b = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(b.error || res.status), { status: res.status })
  return b
}
export function StudentMessages({ cls, code, me, onChange }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const msgs = me.msgs || []
  // a fül megnyitásakor a tanári válaszok olvasottra
  useEffect(() => {
    if (!unreadFromTeacher(msgs)) return
    studentPost(cls, { code, id: me.id, action: 'msgread' }).then((r) => onChange({ msgs: r.msgs })).catch(() => {})
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const send = async (text) => {
    setBusy(true); setError('')
    try {
      const r = await studentPost(cls, { code, id: me.id, action: 'msg', text })
      onChange({ msgs: r.msgs })
      return true
    } catch (e) {
      setError(e.status === 429 ? 'Too many messages – try again later.' : 'Could not send – try again.')
      return false
    } finally { setBusy(false) }
  }
  return (
    <section className="cr-msgs">
      <p className="cr-msgs__note"><MailIcon className="cr-msgs__icon" /><span>Write to your teacher. <b>Only you and your teacher</b> can see this conversation.</span></p>
      {msgs.length > 0
        ? <Bubbles msgs={msgs} mine="s" theirName="Teacher" />
        : <p className="cr-hint cr-hint--center">No messages yet – ask a question, share something, or say hello.</p>}
      <Composer onSend={send} busy={busy} error={error} placeholder="Write your message…" />
    </section>
  )
}

// ── Tanár: postafiók ──
export function InboxSheet({ doc, work, post, initialSid = null, onClose }) {
  const [sid, setSid] = useState(initialSid)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const threads = doc.students
    .map((s) => ({ s, msgs: work?.[s.id]?.msgs || [] }))
    .filter((t) => t.msgs.length)
    .sort((a, b) => b.msgs[b.msgs.length - 1].at - a.msgs[a.msgs.length - 1].at)
  const cur = threads.find((t) => t.s.id === sid) || null
  const unread = (msgs) => msgs.filter((m) => m.from === 's' && !m.read).length
  // a megnyitott szál olvasottra
  const curUnread = cur ? unread(cur.msgs) : 0
  useEffect(() => {
    if (sid && curUnread) post({ action: 'tread', sid }).catch(() => {})
  }, [sid, curUnread]) // eslint-disable-line react-hooks/exhaustive-deps
  const reply = async (text) => {
    setBusy(true); setError('')
    try { await post({ action: 'reply', sid, text }); return true } catch { setError('Could not send – try again.'); return false } finally { setBusy(false) }
  }
  const del = (m) => { if (window.confirm('Delete this message for both of you?')) post({ action: 'mdel', sid, mid: m.id }).catch(() => setError('Could not delete.')) }
  return (
    <Sheet title="Inbox" color="#8FB6C9" icon={<MailIcon />} onClose={onClose} wide className="cr-sheet--darktext cr-inbox">
      {!threads.length ? (
        <p className="cr-hint cr-hint--center">No messages yet. Students write to you from their own page (Messages tab, after entering their personal code).</p>
      ) : (
        <div className={`cr-inbox__grid ${cur ? 'has-thread' : ''}`}>
          <ul className="cr-inbox__list" aria-label="Conversations">
            {threads.map(({ s, msgs }) => {
              const last = msgs[msgs.length - 1]
              const n = unread(msgs)
              return (
                <li key={s.id}>
                  <button type="button" className={`cr-inbox__row ${sid === s.id ? 'is-active' : ''} ${n ? 'is-unread' : ''}`} onClick={() => { setSid(s.id); setError('') }}>
                    <span className="cr-inbox__av"><Avatar a={s.avatar} /></span>
                    <span className="cr-inbox__who"><b>{fullName(s)}</b><small>{last.from === 't' ? 'You: ' : ''}{last.text}</small></span>
                    <span className="cr-inbox__meta"><small>{when(last.at)}</small>{n > 0 && <i>{n}</i>}</span>
                  </button>
                </li>
              )
            })}
          </ul>
          <div className="cr-inbox__thread">
            {cur ? (
              <>
                <div className="cr-inbox__head">
                  <button type="button" className="cr-iconbtn cr-iconbtn--sm cr-inbox__back" onClick={() => setSid(null)} aria-label="Back to the list"><Icon.back /></button>
                  <span className="cr-inbox__av"><Avatar a={cur.s.avatar} /></span>
                  <b>{fullName(cur.s)}</b>
                </div>
                <Bubbles msgs={cur.msgs} mine="t" theirName={nameOf(cur.s)} onDelete={del} />
                <Composer onSend={reply} busy={busy} error={error} placeholder={`Reply to ${nameOf(cur.s)}…`} />
              </>
            ) : <p className="cr-hint cr-hint--center">Choose a conversation.</p>}
          </div>
        </div>
      )}
    </Sheet>
  )
}
