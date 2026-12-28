import { useEffect, useMemo, useState } from 'react'
import { Icon } from './ui.jsx'
import { Art } from './art.jsx'
import { lessonTimeline, splitKey, periodOfKey, periodLabel, breakOn, isSchoolDay, uid } from './model.js'
import { unitsSorted, unitOn } from './quizlet.js'
import { InlineText } from './inlinecard.jsx'
import './syllabus.css'

/*
  Tanmenettervező (Class settings → Syllabus):
  - a tanév órái (órarend + naptár + szünetek) hónaponként
  - unit kezdete egy órához köthető (a unit a következő unit kezdetéig tart – ugyanaz a doc.units, mint a Units fülön)
  - óránként a tananyag (pl. „4.2 Comparatives”) és megjegyzés: doc.syllabus = { [óra kulcsa]: { t, note } }
  - „Fill from the book”: a könyv leckéi sorban az adott unit óráira (csak az üres sorokba)
  - export: táblázatként másolás (Excel / Google Táblázat) vagy CSV; import: bemásolt táblázat (dátum vagy óraszám, unit, tananyag)
*/

const UNIT_COLORS = ['#5B8DB8', '#B5527A', '#4E9A6A', '#D9774F', '#8A6BBE', '#C2953A', '#3F8F8F', '#A0568F', '#6F8FAF', '#8F5A9E']
const unitNo = (name) => Number(String(name || '').match(/(\d{1,2})/)?.[1]) || null
const fmt = (date, o) => new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', o)

// a teljes tanmenet-vázlat (unitok, leckék) a szerverről – csak tanárnak
let bookCache = null
function useBook() {
  const [book, setBook] = useState(bookCache)
  useEffect(() => {
    if (bookCache) return
    let alive = true
    fetch('/api/curriculum', { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : null)).then((d) => { if (d) { bookCache = d; if (alive) setBook(d) } }).catch(() => {})
    return () => { alive = false }
  }, [])
  return book
}

// a tanév órái (kulcsok), a tanéven belül
export function yearLessons(doc) {
  return lessonTimeline(doc).filter((k) => isSchoolDay(doc, splitKey(k).date))
}

// ── Import: bemásolt táblázat sorai → { key, unit, t, note } ──
const MONTHS = { jan: 1, feb: 2, febr: 2, mar: 3, márc: 3, apr: 4, ápr: 4, may: 5, máj: 5, jun: 6, jún: 6, jul: 7, júl: 7, aug: 8, sep: 9, sept: 9, szept: 9, oct: 10, okt: 10, nov: 11, dec: 12 }
const z2 = (n) => String(n).padStart(2, '0')
function parseDateCell(v, years) {
  const s = String(v).trim().toLowerCase()
  let m = s.match(/^(\d{4})[-./ ]+(\d{1,2})[-./ ]+(\d{1,2})\.?$/)
  if (m) return `${m[1]}-${z2(m[2])}-${z2(m[3])}`
  const yearFor = (mo) => (mo >= 8 ? years[0] : years[1])
  m = s.match(/^(\d{1,2})[./](\d{1,2})[./](\d{2,4})\.?$/) // 04/01/2027 vagy 4.1.2027 (nap, hónap, év)
  if (m) return `${m[3].length === 2 ? `20${m[3]}` : m[3]}-${z2(m[2])}-${z2(m[1])}`
  m = s.match(/^(\d{1,2})\.\s*(\d{1,2})\.?$/) // 01. 04. (magyar: hónap. nap.)
  if (m && Number(m[1]) <= 12) return `${yearFor(Number(m[1]))}-${z2(m[1])}-${z2(m[2])}`
  m = s.match(/^(?:[a-z]+,?\s+)?(\d{1,2})\.?\s+([a-zá-ű]+)\.?$/) || s.match(/^([a-zá-ű]+)\.?\s+(\d{1,2})\.?$/) // 4 Jan / szept. 4.
  if (m) {
    const [d, mon] = /^\d/.test(m[1]) ? [m[1], m[2]] : [m[2], m[1]]
    const mo = MONTHS[mon.slice(0, 5)] || MONTHS[mon.slice(0, 4)] || MONTHS[mon.slice(0, 3)]
    if (mo) return `${yearFor(mo)}-${z2(mo)}-${z2(d)}`
  }
  return null
}
const WEEKDAY_RE = /^(mon|tue|wed|thu|fri|sat|sun|hétfő|kedd|szerda|csütörtök|péntek|h|k|sze|cs|p)[a-z]*\.?$/i
export function parseTable(text, lessons, years) {
  const lines = String(text || '').split(/\r?\n/).map((l) => l.trimEnd()).filter((l) => l.trim())
  const sep = lines.some((l) => l.includes('\t')) ? '\t' : lines.some((l) => l.includes(';')) ? ';' : ','
  const rows = lines.map((l) => l.split(sep).map((c) => c.trim().replace(/^"(.*)"$/, '$1')))
  const out = []
  const used = new Set()
  let last = -1
  for (const cells of rows) {
    let date = null, no = null, unit = null
    const rest = []
    cells.forEach((c, i) => {
      if (!c) return
      const d = !date && parseDateCell(c, years)
      if (d) { date = d; return }
      if (no == null && i === 0 && /^\d{1,3}\.?$/.test(c)) { no = Number(c.replace('.', '')); return }
      const u = c.match(/^(?:unit|u\.?|modul|lecke)?\s*(\d{1,2})\.?$/i)
      if (!unit && u && /unit|^u/i.test(c)) { unit = Number(u[1]); return }
      const u2 = c.match(/^unit\s*(\d{1,2})\b[\s:–-]*(.*)$/i)
      if (!unit && u2) { unit = Number(u2[1]); if (u2[2]) rest.push(u2[2]); return }
      if (WEEKDAY_RE.test(c) || /^\d{1,2}:\d{2}$/.test(c) || /^\d+\.?\s*(óra|lesson|th|st|nd|rd)/i.test(c)) return
      rest.push(c)
    })
    const t = rest.join(' · ')
    // fejléc-sor (nincs benne dátum / szám / unit, csak címkék)
    if (!date && no == null && !unit && /^(no|nr|date|dátum|óra|unit|topic|téma|tananyag|lesson|content)/i.test(rest[0] || '')) continue
    let idx = -1
    if (date) idx = lessons.findIndex((k, j) => splitKey(k).date === date && !used.has(j))
    else if (no != null) idx = no - 1 < lessons.length ? no - 1 : -1
    else idx = last + 1 < lessons.length ? last + 1 : -1
    if (idx >= 0) { used.add(idx); last = idx }
    out.push({ key: idx >= 0 ? lessons[idx] : null, date, no, unit, t, raw: cells.join(' | ') })
  }
  return out
}

export function SyllabusPlanner({ doc, update }) {
  const book = useBook()
  const lessons = useMemo(() => yearLessons(doc), [doc])
  const units = unitsSorted(doc)
  const syl = doc.syllabus || {}
  const [importing, setImporting] = useState(false)
  const [copied, setCopied] = useState('')
  const today = new Date().toISOString().slice(0, 10)
  const color = (u) => UNIT_COLORS[Math.max(0, units.findIndex((x) => x.id === u?.id)) % UNIT_COLORS.length]
  const setRow = (key, patch) => update((d) => {
    const cur = { ...((d.syllabus || {})[key] || {}), ...patch }
    const next = { ...(d.syllabus || {}) }
    if (!cur.t && !cur.note) delete next[key]; else next[key] = cur
    return { ...d, syllabus: next }
  })
  // unit kezdete ezen az órán (a Units fülön is ez látszik)
  const startUnitHere = (date, val) => update((d) => {
    let list = [...(d.units || [])]
    if (val === 'new') {
      const n = Math.max(0, ...list.map((u) => unitNo(u.name) || 0)) + 1
      list.push({ id: uid(), name: `Unit ${n}`, from: date })
    } else if (val === 'none') {
      list = list.map((u) => (u.from === date ? { ...u, from: '' } : u)).filter((u) => u.from || u.name)
    } else {
      list = list.map((u) => (u.id === val ? { ...u, from: date, ...(u.to && u.to < date ? { to: undefined } : {}) } : u))
    }
    return { ...d, units: list }
  })
  const bookUnit = (u) => book?.units?.find((b) => b.n === unitNo(u?.name))
  // a könyv leckéi sorban a unit óráira – csak az üres sorokba
  const fillFromBook = () => update((d) => {
    const next = { ...(d.syllabus || {}) }
    for (const u of unitsSorted(d)) {
      const b = book?.units?.find((x) => x.n === unitNo(u.name))
      if (!b) continue
      const keys = lessons.filter((k) => unitOn(d, splitKey(k).date)?.id === u.id)
      let i = 0
      for (const k of keys) {
        if (i >= b.sections.length) break
        if (next[k]?.t) { const c = next[k].t.match(/\b(\d{1,2}\.\d{1,2})\b/)?.[1]; const j = b.sections.findIndex((s) => s.code === c); if (j >= 0) i = j + 1; continue }
        const s = b.sections[i++]
        next[k] = { ...(next[k] || {}), t: `${s.code} ${s.title}` }
      }
    }
    return { ...d, syllabus: next }
  })
  const rowsData = lessons.map((k, i) => {
    const { date } = splitKey(k)
    const u = unitOn(doc, date)
    return { k, i, date, u, startsHere: u && u.from === date && lessons.findIndex((x) => splitKey(x).date === date) === i }
  })
  const table = () => [['No.', 'Date', 'Day', 'Lesson', 'Unit', 'Content', 'Note'],
    ...rowsData.map((r) => [r.i + 1, r.date, fmt(r.date, { weekday: 'short' }), periodOfKey(r.k) >= 0 ? periodLabel(periodOfKey(r.k)) : (splitKey(r.k).time || ''), r.u?.name || '', syl[r.k]?.t || '', syl[r.k]?.note || ''])]
  const copyTable = async () => {
    const tsv = table().map((r) => r.map((c) => String(c).replace(/[\t\n]/g, ' ')).join('\t')).join('\n')
    try { await navigator.clipboard.writeText(tsv); setCopied('Copied – paste it into Excel or Google Sheets') } catch { setCopied('Could not copy – use Download CSV') }
    setTimeout(() => setCopied(''), 3000)
  }
  const downloadCsv = () => {
    const csv = '\ufeff' + table().map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\r\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    a.download = 'syllabus.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000)
  }

  if (!lessons.length) return <p className="cr-hint">Add your weekly timetable and the school year (Calendar tab) first – the planner lists every lesson of the year.</p>

  // hónapok + a szünetek a hónapok között
  const blocks = []
  let month = ''
  let prevDate = null
  for (const r of rowsData) {
    const m = r.date.slice(0, 7)
    if (prevDate) {
      // szünet a két óra között?
      const d = new Date(`${prevDate}T12:00:00`); d.setDate(d.getDate() + 1)
      const seen = new Set()
      while (d.toISOString().slice(0, 10) < r.date) { const b = breakOn(doc, d.toISOString().slice(0, 10)); if (b && !seen.has(b.from)) { seen.add(b.from); blocks.push({ kind: 'break', b }) } d.setDate(d.getDate() + 1) }
    }
    if (m !== month) { month = m; blocks.push({ kind: 'month', m, n: rowsData.filter((x) => x.date.startsWith(m)).length }) }
    blocks.push({ kind: 'row', r })
    prevDate = r.date
  }
  const filled = rowsData.filter((r) => syl[r.k]?.t).length

  return (
    <div className="cr-syl">
      <div className="cr-syl__bar">
        <p className="cr-muted">{lessons.length} lessons · {units.length} unit{units.length === 1 ? '' : 's'} · {filled} planned</p>
        <span className="cr-spacer" />
        {book && units.some((u) => bookUnit(u)) && <button type="button" className="cr-btn cr-btn--sm" onClick={fillFromBook} title={`Fill the empty lessons with the ${book.book} lessons of each unit, in order`}><Art name="reading" className="cr-art cr-art--xs" />Fill from the book</button>}
        <button type="button" className="cr-btn cr-btn--sm" onClick={() => setImporting(true)}><Icon.plus />Import a table</button>
        <button type="button" className="cr-btn cr-btn--sm" onClick={copyTable}><Art name="copy" className="cr-art cr-art--xs" />Copy as table</button>
        <button type="button" className="cr-btn cr-btn--sm" onClick={downloadCsv}><Icon.download />CSV</button>
      </div>
      {copied && <p className="cr-syl__ok" role="status">{copied}</p>}
      {importing && <SyllabusImport doc={doc} update={update} lessons={lessons} onClose={() => setImporting(false)} />}
      <div className="cr-syl__table" role="table" aria-label="Syllabus">
        {blocks.map((b) => {
          if (b.kind === 'month') return <div key={b.m} className="cr-syl__month" role="rowgroup"><b>{fmt(`${b.m}-15`, { month: 'long', year: 'numeric' })}</b><small>{b.n} lessons</small></div>
          if (b.kind === 'break') return <div key={`br-${b.b.from}`} className="cr-syl__break"><Art name="holiday" className="cr-art cr-art--xs" />{b.b.name || 'Break'} <small>{fmt(b.b.from, { day: 'numeric', month: 'short' })} – {fmt(b.b.to, { day: 'numeric', month: 'short' })}</small></div>
          const { r } = b
          const c = color(r.u)
          return (
            <div key={r.k} role="row" className={`cr-syl__row ${r.date < today ? 'is-past' : ''} ${r.startsHere ? 'is-start' : ''}`} style={{ '--uc': r.u ? c : 'transparent' }}>
              <span className="cr-syl__no">{r.i + 1}</span>
              <span className="cr-syl__date">{fmt(r.date, { weekday: 'short', day: 'numeric', month: 'short' })}<small>{periodOfKey(r.k) >= 0 ? periodLabel(periodOfKey(r.k)) : splitKey(r.k).time}</small></span>
              <label className="cr-syl__unit" title="Start a unit at this lesson">
                {r.startsHere ? <b style={{ '--uc': c }}>{r.u.name}</b> : <span>{r.u ? r.u.name : '–'}</span>}
                <select value={r.startsHere ? r.u.id : ''} aria-label={`Unit starting on ${r.date}`} onChange={(e) => startUnitHere(r.date, e.target.value)}>
                  <option value="">{r.startsHere ? '' : 'Start a unit here…'}</option>
                  {units.map((u) => <option key={u.id} value={u.id}>{u.name || 'Unit'} starts here</option>)}
                  <option value="new">+ New unit starts here</option>
                  {r.startsHere && <option value="none">No unit starts here</option>}
                </select>
              </label>
              <InlineText className="cr-syl__t" value={syl[r.k]?.t || ''} placeholder="+ What we do" label="Lesson content" onSave={(v) => setRow(r.k, { t: v })} />
              <InlineText className="cr-syl__note" value={syl[r.k]?.note || ''} placeholder="+ Note" label="Note" onSave={(v) => setRow(r.k, { note: v })} />
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── Táblázat importálása: bemásolás → előnézet → alkalmazás ──
function SyllabusImport({ doc, update, lessons, onClose }) {
  const [text, setText] = useState('')
  const first = splitKey(lessons[0] || '').date || new Date().toISOString().slice(0, 10)
  const y0 = Number(first.slice(0, 4)) - (Number(first.slice(5, 7)) < 8 ? 1 : 0)
  const rows = useMemo(() => parseTable(text, lessons, [y0, y0 + 1]), [text, lessons, y0])
  const ok = rows.filter((r) => r.key && (r.t || r.unit))
  const apply = () => {
    update((d) => {
      const syllabus = { ...(d.syllabus || {}) }
      let units = [...(d.units || [])]
      const firstDate = {}
      for (const r of ok) {
        if (r.t) syllabus[r.key] = { ...(syllabus[r.key] || {}), t: r.t }
        const date = splitKey(r.key).date
        if (r.unit && (!firstDate[r.unit] || date < firstDate[r.unit])) firstDate[r.unit] = date
      }
      for (const [n, date] of Object.entries(firstDate)) {
        const ex = units.find((u) => unitNo(u.name) === Number(n))
        units = ex ? units.map((u) => (u === ex ? { ...u, from: date, ...(u.to && u.to < date ? { to: undefined } : {}) } : u)) : [...units, { id: uid(), name: `Unit ${n}`, from: date }]
      }
      return { ...d, syllabus, units }
    })
    onClose()
  }
  return (
    <div className="cr-syl__import">
      <div className="cr-syl__importhead"><b>Import a syllabus from a table</b><button type="button" className="cr-iconbtn cr-iconbtn--sm" onClick={onClose} aria-label="Close"><Icon.close /></button></div>
      <p className="cr-muted">Copy the rows from Excel, Google Sheets or a Word table and paste them here. Each row needs a date <i>or</i> a lesson number (1, 2, 3 …) – or neither: then the rows follow each other from the first lesson. A “Unit 4” cell sets where the unit starts; the other cells become the lesson content.</p>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={6} autoFocus placeholder={'2026-09-02\tUnit 1\t1.1 Vocabulary – Free time\n2026-09-04\tUnit 1\t1.2 Grammar – Present simple'} />
      {rows.length > 0 && (
        <>
          <ol className="cr-syl__preview">
            {rows.slice(0, 200).map((r, i) => (
              <li key={i} className={r.key ? '' : 'is-miss'}>
                <span>{r.key ? `${lessons.indexOf(r.key) + 1}. ${fmt(splitKey(r.key).date, { weekday: 'short', day: 'numeric', month: 'short' })}` : 'No lesson found'}</span>
                <span>{r.unit ? `Unit ${r.unit}` : ''}</span>
                <span>{r.t || <i className="cr-muted">{r.raw}</i>}</span>
              </li>
            ))}
          </ol>
          <div className="cr-form__actions">
            <span className="cr-muted">{ok.length} of {rows.length} rows match a lesson{rows.length > ok.length ? ' – the others are skipped' : ''}. Lessons already filled in are overwritten.</span>
            <span className="cr-spacer" />
            <button type="button" className="cr-btn" onClick={onClose}>Cancel</button>
            <button type="button" className="cr-btn cr-btn--primary" disabled={!ok.length} onClick={apply}>Import {ok.length} lesson{ok.length === 1 ? '' : 's'}</button>
          </div>
        </>
      )}
    </div>
  )
}
