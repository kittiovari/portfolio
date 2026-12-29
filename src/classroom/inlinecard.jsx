import { useEffect, useRef, useState } from 'react'
import { TASK_TAGS, uid } from './model.js'
import { RichText } from './richtext.jsx'
import './inlinecard.css'

/*
  Szerkesztés közvetlenül a feladatkártyán (külön szerkesztőablak nélkül):
    InlineText  – kattintásra szerkeszthető szöveg (cím vagy leírás); kilépéskor / Enterre ment
    InlineMinutes – percek a kártyán
    TagPicker   – készségcímkék be/ki
    AddRes      – fájl feltöltése vagy link a kártyához
*/

// value: a mentett szöveg; onSave(text); multiline: leírás (Enter = új sor), egyébként cím (Enter = mentés)
export function InlineText({ value = '', onSave, placeholder, className = '', multiline = false, display = null, label, autoEdit = false }) {
  const [edit, setEdit] = useState(autoEdit)
  const [text, setText] = useState(value)
  const ref = useRef(null)
  useEffect(() => { if (!edit) setText(value) }, [value, edit])
  useEffect(() => { if (edit && ref.current) { ref.current.focus(); const n = ref.current.value.length; ref.current.setSelectionRange(n, n) } }, [edit])
  const save = () => { setEdit(false); if (text.trim() !== (value || '').trim()) onSave(text.trim()) }
  if (!edit) {
    return (
      <div role="button" tabIndex={0} className={`cr-inl ${className} ${value ? '' : 'is-empty'}`} aria-label={label}
        onClick={(e) => { if (e.target.closest('a')) return; e.stopPropagation(); setEdit(true) }}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); setEdit(true) } }}>
        {value ? (display || value) : <span className="cr-inl__ph">{placeholder}</span>}
      </div>
    )
  }
  return (
    <textarea ref={ref} className={`cr-inl cr-inl--edit ${className}`} value={text} rows={multiline ? 3 : 1} placeholder={placeholder} aria-label={label}
      onChange={(e) => setText(e.target.value)} onBlur={save} onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        if (e.key === 'Escape') { setText(value); setEdit(false) }
        if (e.key === 'Enter' && (!multiline || e.metaKey || e.ctrlKey)) { e.preventDefault(); save() }
      }} />
  )
}

export function InlineNote({ value, onSave }) {
  return <InlineText value={value} onSave={onSave} multiline placeholder="+ Add text" label="Task text" className="cr-inl--note" display={<RichText text={value} className="cr-tcard__note" />} />
}

export function InlineMinutes({ value, onSave }) {
  const [v, setV] = useState(value ?? '')
  useEffect(() => setV(value ?? ''), [value])
  return (
    <label className="cr-inlmin" title="Minutes" onClick={(e) => e.stopPropagation()}>
      <input type="number" min="0" max="90" inputMode="numeric" value={v} placeholder="–" aria-label="Minutes"
        onChange={(e) => setV(e.target.value)} onBlur={() => { if (String(v) !== String(value ?? '')) onSave(v === '' ? '' : Math.max(0, Math.min(90, Number(v) || 0))) }}
        onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }} />
      <small>min</small>
    </label>
  )
}

// a kártya készségcímkéi: rákattintva a választható címkék sora nyílik ki
export function TagPicker({ tags = [], onChange }) {
  const [open, setOpen] = useState(false)
  const on = new Set(tags)
  return (
    <div className={`cr-tagpick ${open ? 'is-open' : ''}`} onClick={(e) => e.stopPropagation()}>
      {(open ? TASK_TAGS : TASK_TAGS.filter((t) => on.has(t.id))).map((t) => (
        <button key={t.id} type="button" className={`cr-tag ${on.has(t.id) ? 'is-on' : ''}`} style={{ '--tg': t.color }} aria-pressed={on.has(t.id)}
          onClick={() => (open ? onChange(on.has(t.id) ? tags.filter((x) => x !== t.id) : [...tags, t.id]) : setOpen(true))}>
          {t.label.replace(/ practice$/, '')}
        </button>
      ))}
      <button type="button" className="cr-tagpick__toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open} title={open ? 'Done' : 'Skills'}>{open ? '✓' : (on.size ? '+' : '+ skill')}</button>
    </div>
  )
}

const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, '') } catch { return u } }

// fájl vagy link a kártyához
export function AddRes({ onFile, onLink }) {
  const file = useRef(null)
  const [link, setLink] = useState(null)
  return (
    <span className="cr-addres" onClick={(e) => e.stopPropagation()}>
      <button type="button" className="cr-iconbtn cr-iconbtn--sm" aria-label="Attach a file" title="Attach a file" onClick={() => file.current?.click()}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5l-7.8 7.8a5 5 0 0 1-7-7L13 4.5a3.3 3.3 0 0 1 4.7 4.7l-7.7 7.7a1.7 1.7 0 0 1-2.4-2.4l7-7" /></svg>
      </button>
      <input ref={file} type="file" multiple hidden onChange={(e) => { const f = [...e.target.files]; e.target.value = ''; if (f.length) onFile(f) }} />
      <button type="button" className="cr-iconbtn cr-iconbtn--sm" aria-label="Add a link" title="Add a link" onClick={() => setLink('')}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg>
      </button>
      {link !== null && (
        <input className="cr-addres__link" autoFocus value={link} placeholder="Paste a link, then Enter" onChange={(e) => setLink(e.target.value)}
          onBlur={() => setLink(null)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setLink(null)
            if (e.key === 'Enter') { const u = link.trim(); if (/^https?:\/\//i.test(u)) onLink({ id: uid(), type: 'link', url: u, name: hostOf(u) }); setLink(null) }
          }} />
      )}
    </span>
  )
}
