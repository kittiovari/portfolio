import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Sheet } from './ui.jsx'
import { Art } from './art.jsx'
import './dossier.css'

// Tanári dosszié unitonként (27_teacher_dossier_U<n>.md) – CSAK tanári nézet: a szerver tanári belépés nélkül nem adja ki.
// Olvasónézet: a markdown saját, kis feldolgozóval (fejlécek, listák, táblázatok, linkek), oldalsó tartalomjegyzék a ## fejlécekből.
// A tartalmat itt nem szerkesztjük – a forrás a Claude-projektben lévő dokumentum.

// A szöveg nem a (nyilvános) repóban van: a tanár tölti fel .md-ként, a szerver titkosítva tárolja (/api/dossier).
const cache = new Map()
const subs = new Set()
export function useDossier(unit) {
  const [md, setMd] = useState(() => (cache.has(unit) ? cache.get(unit) : undefined))
  const [tick, setTick] = useState(0)
  useEffect(() => { const f = () => setTick((t) => t + 1); subs.add(f); return () => subs.delete(f) }, [])
  useEffect(() => {
    if (unit == null) return
    if (cache.has(unit)) { setMd(cache.get(unit)); return }
    let off = false
    fetch(`/api/dossier?unit=${unit}`, { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j) => { cache.set(unit, j.md || null); if (!off) setMd(j.md || null) })
      .catch(() => { if (!off) setMd(null) })
    return () => { off = true }
  }, [unit, tick])
  return md
}

// feltöltés: a fájlnévből (27_teacher_dossier_U3.md) veszi a unitot, különben az épp nyitott unitot
export async function uploadDossier(file, fallbackUnit) {
  const n = Number(file.name.match(/_U(\d+)\.md$/i)?.[1] ?? fallbackUnit)
  const text = await file.text()
  const r = await fetch(`/api/dossier?unit=${n}`, { method: 'PUT', credentials: 'same-origin', headers: { 'content-type': 'text/markdown; charset=utf-8' }, body: text })
  if (!r.ok) throw new Error(r.status === 400 ? 'Ez nem markdown dosszié.' : r.status === 413 ? 'Túl nagy fájl.' : 'Nem sikerült feltölteni.')
  cache.set(n, text); subs.forEach((f) => f())
  return n
}

function UploadButton({ unit, label, className = '' }) {
  const ref = useRef(null)
  const [msg, setMsg] = useState('')
  const pick = async (e) => {
    const f = e.target.files?.[0]; e.target.value = ''
    if (!f) return
    try { const n = await uploadDossier(f, unit); setMsg(n === unit ? 'Feltöltve ✓' : `Feltöltve a Unit ${n}-hoz ✓`) } catch (err) { setMsg(err.message) }
    setTimeout(() => setMsg(''), 3000)
  }
  return (
    <>
      <button type="button" className={className} onClick={() => ref.current?.click()} title="A Claude-projektből exportált 27_teacher_dossier_U<n>.md – a régit lecseréli">{msg || label}</button>
      <input ref={ref} type="file" accept=".md,text/markdown,text/plain" hidden onChange={pick} />
    </>
  )
}

// ── markdown → blokkok ──
const slug = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
export function parseMd(md) {
  const lines = String(md || '').replace(/\r/g, '').split('\n')
  const blocks = []
  let i = 0
  while (i < lines.length) {
    const l = lines[i]
    if (!l.trim()) { i++; continue }
    const h = l.match(/^(#{1,4})\s+(.*)$/)
    if (h) { blocks.push({ t: 'h', lv: h[1].length, text: h[2], id: slug(h[2]) }); i++; continue }
    if (/^\s*\|/.test(l)) {
      const rows = []
      while (i < lines.length && /^\s*\|/.test(lines[i])) { rows.push(lines[i]); i++ }
      const body = rows.filter((r) => !/^\s*\|?\s*:?-{2,}/.test(r)).map(cells)
      blocks.push({ t: 'table', head: body[0], rows: body.slice(1) })
      continue
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(l)) {
      const items = []
      const ordered = /^\s*\d+\./.test(l)
      while (i < lines.length && (/^\s*([-*]|\d+\.)\s+/.test(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && items.length))) {
        const m = lines[i].match(/^(\s*)([-*]|\d+\.)\s+(.*)$/)
        if (m) {
          const depth = Math.floor(m[1].length / 2)
          if (depth > 0 && items.length) items[items.length - 1].sub.push(m[3])
          else items.push({ text: m[3], sub: [] })
        } else items[items.length - 1].text += ` ${lines[i].trim()}`
        i++
      }
      blocks.push({ t: 'list', ordered, items })
      continue
    }
    const para = []
    while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|\s*\||\s*([-*]|\d+\.)\s+)/.test(lines[i])) { para.push(lines[i].trim()); i++ }
    blocks.push({ t: 'p', text: para.join(' ') })
  }
  // minden blokk tudja, melyik ## és ### alatt van
  let h2 = null; let h3 = null
  for (const b of blocks) {
    if (b.t === 'h' && b.lv === 2) { h2 = b; h3 = null } else if (b.t === 'h' && b.lv >= 3) h3 = b
    else { b.h2 = h2?.text || ''; b.h3 = h3?.text || '' }
  }
  return blocks
}

// soron belüli: **félkövér**, *dőlt*, [szöveg](link), `kód`, \. escape
function Inline({ text }) {
  const out = []
  const re = /\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\(([^)\s]+)\)|`([^`]+)`/g
  const src = String(text).replace(/\\([.\\*_[\]()#-])/g, '$1')
  let last = 0; let m; let k = 0
  while ((m = re.exec(src))) {
    if (m.index > last) out.push(src.slice(last, m.index))
    if (m[1] != null) out.push(<strong key={k++}><Inline text={m[1]} /></strong>)
    else if (m[2] != null) out.push(<em key={k++}><Inline text={m[2]} /></em>)
    else if (m[3] != null) out.push(/^https?:\/\//.test(m[4]) ? <a key={k++} href={m[4]} target="_blank" rel="noreferrer noopener">{m[3]} ↗</a> : <Fragment key={k++}>{m[3]}</Fragment>)
    else out.push(<code key={k++}>{m[5]}</code>)
    last = m.index + m[0].length
  }
  if (last < src.length) out.push(src.slice(last))
  return out
}

function Block({ b }) {
  if (b.t === 'h') { const H = `h${Math.min(b.lv + 1, 5)}`; return <H id={`dos-${b.id}`} className={`cr-dos__h${b.lv}`}><Inline text={b.text} /></H> }
  if (b.t === 'p') return <p><Inline text={b.text} /></p>
  if (b.t === 'list') {
    const L = b.ordered ? 'ol' : 'ul'
    return <L>{b.items.map((it, i) => <li key={i}><Inline text={it.text} />{it.sub.length > 0 && <ul>{it.sub.map((x, k) => <li key={k}><Inline text={x} /></li>)}</ul>}</li>)}</L>
  }
  if (b.t === 'table') {
    return (
      <div className="cr-dos__tablewrap">
        <table className="cr-dos__table">
          {b.head && <thead><tr>{b.head.map((c, i) => <th key={i}><Inline text={c} /></th>)}</tr></thead>}
          <tbody>{b.rows.map((r, i) => <tr key={i}>{r.map((c, k) => <td key={k}><Inline text={c} /></td>)}</tr>)}</tbody>
        </table>
      </div>
    )
  }
  return null
}

// ── olvasónézet ──
export function DossierReader({ unit, md, start = null, onClose }) {
  const blocks = useMemo(() => parseMd(md), [md])
  const toc = blocks.filter((b) => b.t === 'h' && b.lv === 2)
  const title = blocks.find((b) => b.t === 'h' && b.lv === 1)?.text || `Unit ${unit} – Tanári dosszié`
  const body = useRef(null)
  const [on, setOn] = useState(toc[0]?.id || null)
  useEffect(() => {
    const el = body.current?.closest('.cr-sheet__body') || body.current?.parentElement
    if (!el) return
    const spy = () => {
      let cur = toc[0]?.id
      const top = el.getBoundingClientRect().top
      for (const h of toc) { const t = document.getElementById(`dos-${h.id}`); if (t && t.getBoundingClientRect().top - top < 90) cur = h.id }
      setOn(cur)
    }
    el.addEventListener('scroll', spy, { passive: true })
    return () => el.removeEventListener('scroll', spy)
  }, [toc])
  useEffect(() => { if (start) setTimeout(() => document.getElementById(`dos-${start}`)?.scrollIntoView({ block: 'start' }), 350) }, [start])
  const jump = (id) => { setOn(id); document.getElementById(`dos-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  return (
    <Sheet title="Tanári dosszié" color="#5B4B8A" icon={<span className="cr-herotile"><Art name="file" className="cr-art" /></span>} wide onClose={onClose} className="cr-dos">
      <div className="cr-dos__layout">
        <nav className="cr-dos__toc" aria-label="Tartalom">
          <b>Unit {unit}</b>
          {toc.map((h) => <button key={h.id} type="button" className={on === h.id ? 'is-on' : ''} onClick={() => jump(h.id)}>{h.text}</button>)}
          <small>Csak te látod · a forrás a Claude-projekt dokumentuma</small>
          <UploadButton unit={unit} label="Új verzió feltöltése (.md)" className="cr-dos__upload" />
        </nav>
        <article ref={body} className="cr-dos__doc">
          <h2 className="cr-dos__title"><Inline text={title} /></h2>
          {blocks.filter((b) => !(b.t === 'h' && b.lv === 1)).map((b, i) => <Block key={i} b={b} />)}
        </article>
      </div>
    </Sheet>
  )
}

export function DossierButton({ unit, className = '' }) {
  const md = useDossier(unit)
  const [open, setOpen] = useState(false)
  if (md === undefined) return null
  if (!md) return <UploadButton unit={unit} label="Tanári dosszié feltöltése" className={`cr-slbtn cr-dosbtn is-empty ${className}`} />
  return (
    <>
      <button type="button" className={`cr-slbtn cr-dosbtn ${className}`} onClick={() => setOpen(true)} title="Csak te látod">
        <Art name="file" className="cr-art" />Tanári dosszié
      </button>
      <AnimatePresence>{open && <DossierReader unit={unit} md={md} onClose={() => setOpen(false)} />}</AnimatePresence>
    </>
  )
}

// ── „Dossziéból”: a lecke számát (pl. 3.6) tartalmazó sorok / bekezdések ──
const hasCode = (text, code) => new RegExp(`(^|[^\\d.])${code.replace('.', '\\.')}(?![\\d])`).test(text)
export function dossierFor(blocks, code) {
  const hits = []
  for (const b of blocks) {
    if (b.t === 'h') continue
    const ctx = [b.h2, b.h3].filter(Boolean).join(' › ')
    if (b.t === 'p' && hasCode(b.text, code)) hits.push({ ctx, b })
    if (b.t === 'list') {
      const items = b.items.filter((it) => hasCode(it.text, code) || it.sub.some((x) => hasCode(x, code)))
      if (items.length) hits.push({ ctx, b: { ...b, items } })
    }
    if (b.t === 'table') {
      const rows = b.rows.filter((r) => r.some((c) => hasCode(c, code)))
      if (rows.length) hits.push({ ctx, b: { ...b, rows } })
    }
  }
  return hits
}

export function DossierSnips({ unit, codes }) {
  const md = useDossier(unit)
  const blocks = useMemo(() => (md ? parseMd(md) : []), [md])
  const [open, setOpen] = useState(null)
  const hits = useMemo(() => codes.flatMap((c) => dossierFor(blocks, c)), [blocks, codes])
  // fejezetek, amelyeknek a címében szerepel a lecke száma – egy kattintással odaugrik a teljes dossziéban
  const parts = useMemo(() => blocks.filter((b) => b.t === 'h' && b.lv >= 2 && codes.some((c) => hasCode(b.text, c))), [blocks, codes])
  if (!md || (!hits.length && !parts.length)) return null
  // egymás után, a fejezet szerint csoportosítva
  const groups = []
  for (const h of hits) { const g = groups[groups.length - 1]; if (g && g.ctx === h.ctx) g.items.push(h.b); else groups.push({ ctx: h.ctx, items: [h.b] }) }
  return (
    <section className="cr-dossnip">
      <header>
        <span className="cr-dossnip__tile"><Art name="file" className="cr-art" /></span>
        <h4>Dossziéból <small>{codes.join(', ')} · csak te látod</small></h4>
        <button type="button" onClick={() => setOpen({})}>Teljes dosszié</button>
      </header>
      {parts.length > 0 && (
        <p className="cr-dossnip__parts"><span>Fejezetek:</span>{parts.map((h) => <button key={h.id} type="button" onClick={() => setOpen({ start: h.id })}>{h.text.replace(/\s*\([^)]*\)\s*$/, '')}</button>)}</p>
      )}
      <div className="cr-dossnip__body cr-dos__doc">
        {groups.map((g, i) => (
          <div key={i} className="cr-dossnip__group">
            {g.ctx && <p className="cr-dossnip__ctx">{g.ctx}</p>}
            {g.items.map((b, k) => <Block key={k} b={b} />)}
          </div>
        ))}
      </div>
      <AnimatePresence>{open && <DossierReader unit={unit} md={md} start={open.start} onClose={() => setOpen(null)} />}</AnimatePresence>
    </section>
  )
}
