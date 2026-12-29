// Óracsomag (Lesson pack) – a tanmenettervezőben választható saját óra: cél, állomások, feladatok, házi,
// és a csatolt PDF-ek (állomáskártyák, megoldókulcsok, válaszlap). A csatolmányok listája minden osztálynak közös.
import { useEffect, useRef, useState } from 'react'
import { Sheet } from './ui.jsx'
import { Art } from './art.jsx'
import { Resource, uploadFile } from './plan.jsx'
import './lessonpack.css'

let filesCache = null
export function usePackFiles() {
  const [files, setFiles] = useState(filesCache)
  useEffect(() => {
    let alive = true
    fetch('/api/packfiles', { credentials: 'same-origin', cache: 'no-store' }).then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d && alive) { filesCache = d.files || {}; setFiles(filesCache) } }).catch(() => {})
    return () => { alive = false }
  }, [])
  const save = async (code, list) => {
    const r = await fetch('/api/packfiles', { method: 'PUT', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, files: list }) })
    if (!r.ok) throw new Error('Could not save the list of files.')
    const d = await r.json()
    filesCache = { ...(filesCache || {}), [code]: d.files }
    setFiles(filesCache)
  }
  return [files, save]
}

const parts = (s) => String(s || '').split('|').map((x) => x.trim()).filter(Boolean)
const ROWS = [
  ['aim', 'Aim', 'reflection'],
  ['stations', 'Stations', 'directions'],
  ['tasks', 'Tasks', 'perfect_task'],
  ['focus', 'Grammar & vocabulary', 'grammar'],
  ['homework', 'Homework', 'homework'],
]

export function PackSheet({ pack, cls, onClose }) {
  const [files, save] = usePackFiles()
  const list = files?.[pack.code] || []
  const [busy, setBusy] = useState(0)
  const [err, setErr] = useState('')
  const input = useRef(null)
  const add = async (picked) => {
    setErr('')
    let next = [...list]
    for (const f of picked) {
      setBusy((n) => n + 1)
      try { const r = await uploadFile(cls, f); next = [...next, { ...r, cls }]; await save(pack.code, next) } catch (e) { setErr(e.message || 'Upload failed') } finally { setBusy((n) => n - 1) }
    }
  }
  const remove = async (id) => { try { await save(pack.code, list.filter((x) => x.id !== id)) } catch (e) { setErr(e.message) } }
  return (
    <Sheet title={pack.title} color="#4E6E9A" wide onClose={onClose} className="cr-pack"
      icon={<span className="cr-herotile"><Art name="pack" className="cr-art" /></span>}>
      <p className="cr-pack__meta"><span>Unit {pack.unit}</span><span>Lesson pack {pack.code}</span><span>Fits after {pack.afterText}</span></p>
      <div className="cr-pack__grid">
        {ROWS.filter(([k]) => pack[k]).map(([k, label, art]) => (
          <section key={k} className={`cr-pack__card is-${k}`}>
            <h4><span className="cr-pack__ic"><Art name={art} className="cr-art" /></span>{label}</h4>
            {parts(pack[k]).length > 1 ? <ol>{parts(pack[k]).map((x, i) => <li key={i}>{x}</li>)}</ol> : <p>{pack[k]}</p>}
          </section>
        ))}
      </div>
      <section className="cr-pack__files">
        <h4><span className="cr-pack__ic"><Art name="copy" className="cr-art" /></span>Materials <small>{pack.materials}</small></h4>
        {files === null ? <p className="cr-muted">Loading…</p> : list.length ? (
          <ul className="cr-pack__list">
            {list.map((r) => (
              <li key={r.id}><Resource r={r} cls={cls} /><button type="button" className="cr-pack__del" aria-label={`Remove ${r.name || 'file'}`} title="Remove from the pack" onClick={() => remove(r.id)}>×</button></li>
            ))}
          </ul>
        ) : <p className="cr-pack__empty">No files yet – add the station cards, the answer keys and the answer sheet.</p>}
        <input ref={input} type="file" accept="application/pdf,image/*,.doc,.docx" multiple hidden onChange={(e) => { const f = [...e.target.files]; e.target.value = ''; if (f.length) add(f) }} />
        <div className="cr-pack__btns">
          <button type="button" className="cr-pack__up" disabled={busy > 0} onClick={() => input.current?.click()}>{busy ? `Uploading… (${busy})` : '+ Upload PDFs'}</button>
          <small className="cr-muted">The files are shared: you see them in every class that uses this pack.</small>
        </div>
        {err && <p className="cr-hint is-neg">{err}</p>}
      </section>
      {pack.notes && <p className="cr-pack__notes"><b>Notes</b> {pack.notes}</p>}
    </Sheet>
  )
}
