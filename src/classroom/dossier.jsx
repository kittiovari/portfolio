import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Sheet, FullScreen } from './ui.jsx'
import { handoffPlan } from './planpaste.js'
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
// a sztoribank (28_teacher_story_bank.md) a 0. „unit” helyére kerül
export const STORY = 0
export async function uploadDossier(file, fallbackUnit, forceStory = false) {
  const n = forceStory || /story_bank/i.test(file.name) ? STORY : Number(file.name.match(/_U(\d+)\.md$/i)?.[1] ?? fallbackUnit)
  const text = await file.text()
  const r = await fetch(`/api/dossier?unit=${n}`, { method: 'PUT', credentials: 'same-origin', headers: { 'content-type': 'text/markdown; charset=utf-8' }, body: text })
  if (!r.ok) throw new Error(r.status === 400 ? 'Ez nem markdown dosszié.' : r.status === 413 ? 'Túl nagy fájl.' : 'Nem sikerült feltölteni.')
  cache.set(n, text); subs.forEach((f) => f())
  return n
}

// story: a kiválasztott fájl mindenképp a (közös) sztoribank lesz
function UploadButton({ unit, label, className = '', story = false }) {
  const ref = useRef(null)
  const [msg, setMsg] = useState('')
  // több fájl egyszerre is: a 8 unit dossziéja és a sztoribank egy mozdulattal
  const pick = async (e) => {
    const fs = [...(e.target.files || [])]; e.target.value = ''
    if (!fs.length) return
    const ok = []; let bad = ''
    for (const f of fs) { try { ok.push(await uploadDossier(f, unit, story && fs.length === 1)) } catch (err) { bad = `${f.name}: ${err.message}` } }
    const names = ok.map((n) => (n === STORY ? 'sztoribank' : `U${n}`))
    setMsg(bad || (ok.length === 1 && ok[0] === unit ? 'Feltöltve ✓' : `Feltöltve: ${names.join(', ')} ✓`))
    setTimeout(() => setMsg(''), 4000)
  }
  return (
    <>
      <button type="button" className={className} onClick={() => ref.current?.click()} title={story ? 'A sztoribank egy közös fájl (28_teacher_story_bank.md) – egyszer kell feltölteni, minden unitnál megjelenik' : '27_teacher_dossier_U1–U8.md és 28_teacher_story_bank.md – egyszerre több is kijelölhető; a régit lecseréli'}>{msg || label}</button>
      <input ref={ref} type="file" accept=".md,text/markdown,text/plain" multiple hidden onChange={pick} />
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
    if (/^\s*```/.test(l)) {
      const code = []; i++
      while (i < lines.length && !/^\s*```/.test(lines[i])) { code.push(lines[i]); i++ }
      i++
      blocks.push({ t: 'code', text: code.join('\n') })
      continue
    }
    if (/^\s*>/.test(l)) {
      const q = []
      while (i < lines.length && /^\s*>/.test(lines[i])) { q.push(lines[i].replace(/^\s*>\s?/, '')); i++ }
      blocks.push({ t: 'quote', lines: q.filter((x) => x.trim()) })
      continue
    }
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
    while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|\s*\||\s*([-*]|\d+\.)\s+|\s*```|\s*>)/.test(lines[i])) { para.push(lines[i].trim()); i++ }
    blocks.push({ t: 'p', text: para.join(' ') })
  }
  // felolvasandó szöveg: idézetblokk sok „…” szünettel; címe és ideje az előtte álló bekezdésből (**4. … – „A walk in the garden” (kb. 4 perc, B1)**)
  blocks.forEach((b, k) => {
    if (b.t !== 'quote' || (b.lines.join(' ').match(/…/g) || []).length < 6) return
    const prev = [blocks[k - 1], blocks[k - 2]].find((x) => x?.t === 'p' && /„[^”]+”/.test(x.text))
    b.read = { title: prev?.text.match(/„([^”]+)”/)?.[1] || 'Read-aloud', min: Number(prev?.text.match(/kb\.\s*(\d+)\s*perc/)?.[1]) || 4 }
  })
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

// óravázlat-kódblokk: „Copy to lesson planner” – az óratervező „Paste from Claude” mezőjébe tölti
function PlanCode({ text }) {
  const [ok, setOk] = useState(false)
  const first = text.split('\n').find((l) => l.trim()) || ''
  return (
    <div className="cr-dos__code">
      <div className="cr-dos__codebar">
        <span>Óravázlat · {first.replace(/\s*·.*$/, '')}</span>
        <button type="button" className="cr-dos__copyplan" onClick={() => { navigator.clipboard?.writeText(text).catch(() => {}); handoffPlan(text); setOk(true) }}>
          {ok ? 'Loaded ✓' : 'Copy to lesson planner'}
        </button>
      </div>
      <pre>{text}</pre>
    </div>
  )
}

// tanári felolvasónézet: nagy betű, a „…” szünetpontként, időzítő
function ReadAloud({ read, lines, onClose }) {
  const [sec, setSec] = useState(0)
  const [run, setRun] = useState(false)
  const [size, setSize] = useState(1)
  useEffect(() => { if (!run) return undefined; const t = setInterval(() => setSec((x) => x + 1), 1000); return () => clearInterval(t) }, [run])
  const target = read.min * 60
  const mm = (x) => `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`
  return (
    <FullScreen color="#2F6B62" onClose={onClose} className="cr-aloud">
      <div className="cr-aloud__bar">
        <span className="cr-aloud__tile"><Art name="relax" className="cr-art" /></span>
        <div><small>Teacher read-aloud · csak te látod</small><b>{read.title}</b></div>
        <span className={`cr-aloud__time${sec > target ? ' is-over' : ''}`}>{mm(sec)} <small>/ ~{read.min}:00</small></span>
        <button type="button" className="is-go" onClick={() => setRun(!run)}>{run ? 'Pause' : sec ? 'Go on' : 'Start'}</button>
        <button type="button" onClick={() => { setRun(false); setSec(0) }}>Reset</button>
        <button type="button" onClick={() => setSize(size >= 1.3 ? 0.85 : size + 0.15)} aria-label="Text size">A<sup>±</sup></button>
      </div>
      <p className="cr-aloud__hint">Lassan, halkan olvasd – a pontsor 3–5 mp szünet.</p>
      <div className="cr-aloud__text" style={{ fontSize: `${size * 1.75}rem` }}>
        {lines.map((l, i) => (
          <p key={i}>{l.replace(/\*/g, '').split('…').map((part, k, arr) => <Fragment key={k}>{part}{k < arr.length - 1 && <span className="cr-aloud__pause" aria-label="pause"><i /><i /><i /></span>}</Fragment>)}</p>
        ))}
      </div>
      <div className="cr-aloud__prog"><i style={{ width: `${Math.min(100, (sec / target) * 100)}%` }} /></div>
    </FullScreen>
  )
}
function Quote({ b }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <blockquote className={`cr-dos__quote${b.read ? ' is-read' : ''}`}>
        {b.read && <button type="button" className="cr-dos__aloudbtn" onClick={() => setOpen(true)}><Art name="relax" className="cr-art" />Teacher read-aloud</button>}
        {b.lines.map((l, i) => <p key={i}><Inline text={l} /></p>)}
      </blockquote>
      <AnimatePresence>{open && <ReadAloud read={b.read} lines={b.lines} onClose={() => setOpen(false)} />}</AnimatePresence>
    </>
  )
}

function Block({ b, onStory }) {
  if (b.t === 'code') return <PlanCode text={b.text} />
  if (b.t === 'quote') return <Quote b={b} />
  if (b.t === 'h' && b.lv === 2 && /saját kapcsolódás/i.test(b.text) && onStory) {
    return (
      <div className="cr-dos__storyh">
        <h3 id={`dos-${b.id}`} className="cr-dos__h2"><Inline text={b.text} /></h3>
        <button type="button" onClick={onStory}><Art name="reflection" className="cr-art" />Sztoribank</button>
      </div>
    )
  }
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
          <tbody>{b.rows.map((r, i) => <tr key={i}>{r.map((c, k) => <td key={k} data-label={b.head?.[k] ? b.head[k].replace(/[*_`]/g, '') : undefined}><Inline text={c} /></td>)}</tr>)}</tbody>
        </table>
      </div>
    )
  }
  return null
}

// ── olvasónézet ──
// ── Felolvasás (a böngésző magyar hangja; az angol felolvasandó szövegek angol hanggal) ──
const plain = (t) => String(t || '').replace(/\\([.\\*_[\]()#-])/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_`#>|]/g, ' ').replace(/\s+/g, ' ').trim()
const blockText = (b) => {
  if (b.t === 'h') return plain(b.text)
  if (b.t === 'p') return plain(b.text)
  if (b.t === 'quote') return plain(b.lines.join(' '))
  if (b.t === 'list') return b.items.map((x) => plain([x.text, ...x.sub].join('. '))).join('. ')
  if (b.t === 'table') return [b.head, ...b.rows].map((r) => (r || []).map(plain).join(', ')).join('. ')
  return '' // kódblokk (óravázlat): nem olvassa fel
}
// hosszú szövegnél a böngésző elakadhat: mondatokra bontva
const chunks = (t) => (t.match(/[^.!?…]+[.!?…]*\s*/g) || [t]).reduce((a, x) => { if (a.length && (a[a.length - 1] + x).length < 220) a[a.length - 1] += x; else a.push(x); return a }, []).map((x) => x.trim()).filter(Boolean)
const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window
const voiceFor = (lang) => { const vs = window.speechSynthesis.getVoices(); return vs.find((v) => v.lang?.toLowerCase().startsWith(lang)) || null }
function useReader(blocks) {
  const [state, setState] = useState({ k: null, playing: false, rate: 1 })
  const run = useRef({ token: 0 })
  const stop = () => { run.current.token++; window.speechSynthesis.cancel(); setState((x) => ({ ...x, k: null, playing: false })) }
  useEffect(() => () => { if (canSpeak) window.speechSynthesis.cancel() }, [])
  // a k. blokktól a fejezet végéig (a következő ## előtt)
  const play = (from, rate = state.rate) => {
    if (!canSpeak) return
    window.speechSynthesis.cancel()
    const token = ++run.current.token
    const step = (k) => {
      if (token !== run.current.token) return
      const b = blocks[k]
      if (!b || (k > from && b.t === 'h' && b.lv <= 2)) { setState((x) => ({ ...x, k: null, playing: false })); return }
      const parts = chunks(blockText(b))
      if (!parts.length) { step(k + 1); return }
      setState((x) => ({ ...x, k, playing: true }))
      document.querySelector(`[data-dk="${k}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      const en = b.t === 'quote' && b.read
      let n = 0
      const say = () => {
        if (token !== run.current.token) return
        if (n >= parts.length) { step(k + 1); return }
        const u = new SpeechSynthesisUtterance(parts[n++])
        u.lang = en ? 'en-GB' : 'hu-HU'
        const v = voiceFor(en ? 'en' : 'hu'); if (v) u.voice = v
        u.rate = rate
        u.onend = say
        u.onerror = (e) => { if (e.error !== 'interrupted' && e.error !== 'canceled') say() }
        window.speechSynthesis.speak(u)
      }
      say()
    }
    step(from)
  }
  const pause = () => { window.speechSynthesis.pause(); setState((x) => ({ ...x, playing: false })) }
  const resume = () => { window.speechSynthesis.resume(); setState((x) => ({ ...x, playing: true })) }
  const setRate = (rate) => { setState((x) => ({ ...x, rate })); if (state.k != null) play(state.k, rate) }
  return { ...state, play, pause, resume, stop, setRate }
}
function ReaderBar({ r, blocks, on, toc }) {
  if (!canSpeak) return null
  const chapter = toc.find((h) => h.id === on)
  const startK = () => Math.max(0, blocks.indexOf(chapter))
  const now = r.k != null ? (blocks.slice(0, r.k + 1).reverse().find((b) => b.t === 'h' && b.lv === 2)?.text || '') : chapter?.text || ''
  const hasHu = Boolean(voiceFor('hu'))
  return (
    <div className="cr-dos__reader" role="region" aria-label="Felolvasás">
      <span className="cr-dos__readic"><Art name="headphones" className="cr-art" /></span>
      <span className="cr-dos__readtxt"><small>{r.k != null ? 'Felolvasás' : 'Fejezet felolvasása'}{!hasHu && ' · nincs magyar hang a böngészőben'}</small><b><Inline text={now} /></b></span>
      {r.k == null && <button type="button" className="cr-dos__readgo" onClick={() => r.play(startK())}>▶ Felolvasás</button>}
      {r.k != null && (r.playing
        ? <button type="button" className="cr-dos__readgo" onClick={r.pause}>❚❚ Szünet</button>
        : <button type="button" className="cr-dos__readgo" onClick={r.resume}>▶ Tovább</button>)}
      {r.k != null && <button type="button" className="cr-dos__readbtn" onClick={r.stop} aria-label="Leállítás">■</button>}
      <span className="cr-dos__rates" aria-label="Sebesség">{[0.85, 1, 1.2].map((x) => <button key={x} type="button" className={r.rate === x ? 'is-on' : ''} onClick={() => r.setRate(x)}>{x === 1 ? '1×' : `${x}×`}</button>)}</span>
    </div>
  )
}

export function DossierReader({ unit, md, start = null, onClose, story = false }) {
  const storyMd = useDossier(story ? null : STORY)
  const [storyOpen, setStoryOpen] = useState(false)
  const blocks = useMemo(() => parseMd(md), [md])
  const toc = blocks.filter((b) => b.t === 'h' && b.lv === 2)
  const title = blocks.find((b) => b.t === 'h' && b.lv === 1)?.text || (story ? 'Tanári sztoribank' : `Unit ${unit} – Tanári dosszié`)
  const body = useRef(null)
  const [on, setOn] = useState(start || toc[0]?.id || null)
  const jumping = useRef(false)
  useEffect(() => {
    const el = body.current?.closest('.cr-sheet__body') || body.current?.parentElement
    if (!el) return
    const spy = () => {
      if (jumping.current) return
      let cur = toc[0]?.id
      const top = el.getBoundingClientRect().top
      // telefonon a rögzített fejezetsáv alatt kezdődik a látható rész
      const nav = el.querySelector('.cr-dos__toc')
      const off = 90 + (nav && window.innerWidth <= 760 ? nav.offsetHeight : 0)
      for (const h of toc) { const t = document.getElementById(`dos-${h.id}`); if (t && t.getBoundingClientRect().top - top < off) cur = h.id }
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - 4 ) {
        // a lap alja: a legalsó, már látható fejezet legyen kijelölve
        const vis = toc.filter((h) => { const t = document.getElementById(`dos-${h.id}`); return t && t.getBoundingClientRect().top < el.getBoundingClientRect().bottom })
        if (vis.length) cur = vis[vis.length - 1].id
      }
      setOn(cur)
    }
    el.addEventListener('scroll', spy, { passive: true })
    return () => el.removeEventListener('scroll', spy)
  }, [toc])
  useEffect(() => { if (start) setTimeout(() => { jumping.current = true; document.getElementById(`dos-${start}`)?.scrollIntoView({ block: 'start' }); setOn(start); setTimeout(() => { jumping.current = false }, 600) }, 350) }, [start])
  // telefonon a fejezetsáv vízszintesen görgethető: az aktuális fejezet mindig látszik benne
  const tocRef = useRef(null)
  useEffect(() => {
    const nav = tocRef.current
    const b = nav?.querySelector('button.is-on')
    if (!nav || !b || nav.scrollWidth <= nav.clientWidth) return
    nav.scrollTo({ left: b.offsetLeft - nav.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' })
  }, [on])
  const reader = useReader(blocks)
  const jump = (id) => { jumping.current = true; setOn(id); document.getElementById(`dos-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); setTimeout(() => { jumping.current = false }, 900) }
  return (
 <Sheet title={story ? 'Sztoribank' : 'Tanári dosszié'} color={story ? '#8A5B6E' : '#5B4B8A'} icon={<span className="cr-herotile"><Art name="file" className="cr-art" /></span>} wide onClose={onClose} className="cr-dos">
      <div className="cr-dos__layout">
        <nav ref={tocRef} className="cr-dos__toc" aria-label="Tartalom">
          <b>{story ? 'Sztoribank' : `Unit ${unit}`}</b>
          {toc.map((h) => <button key={h.id} type="button" className={on === h.id ? 'is-on' : ''} onClick={() => jump(h.id)}>{h.text}</button>)}
          <small>Csak te látod · a forrás a Claude-projekt dokumentuma</small>
          <UploadButton story={story} unit={unit} label={story ? 'Új sztoribank feltöltése (.md)' : 'Új verzió feltöltése (.md)'} className="cr-dos__upload" />
          {!story && storyMd && <button type="button" className="cr-dos__upload" onClick={() => setStoryOpen(true)}>Sztoribank ›</button>}
          {!story && storyMd === null && <UploadButton story unit={unit} label="Sztoribank feltöltése" className="cr-dos__upload" />}
        </nav>
        <article ref={body} className="cr-dos__doc">
          <h2 className="cr-dos__title"><Inline text={title} /></h2>
          {blocks.map((b, i) => (b.t === 'h' && b.lv === 1 ? null : <div key={i} data-dk={i} className={reader.k === i ? 'cr-dos__blk is-reading' : 'cr-dos__blk'}><Block b={b} onStory={!story && storyMd ? () => setStoryOpen(true) : null} /></div>))}
          {!story && storyMd === null && <p className="cr-muted cr-dos__nostory">A sztoribank (28_teacher_story_bank.md) még nincs feltöltve – a „Sztoribank feltöltése” gombbal teheted fel; egyszer kell, minden unitnál megjelenik.</p>}
        </article>
      </div>
      <ReaderBar r={reader} blocks={blocks} on={on} toc={toc} />
      <AnimatePresence>{storyOpen && <DossierReader story unit={STORY} md={storyMd} start={storyStart(storyMd, unit)} onClose={() => setStoryOpen(false)} />}</AnimatePresence>
    </Sheet>
  )
}

// a sztoribankban az adott unit fejezete (## Unit 3 – …)
function storyStart(md, unit) {
  const h = parseMd(md).find((b) => b.t === 'h' && b.lv === 2 && new RegExp(`^Unit\\s*${unit}\\b`, 'i').test(b.text))
  return h?.id || null
}

export function DossierButton({ unit, className = '', upload = false }) {
  const md = useDossier(unit)
  const [open, setOpen] = useState(false)
  if (md === undefined || (!md && !upload)) return null
  if (!md) return <UploadButton unit={unit} label="Tanári dosszié feltöltése" className={`cr-slbtn cr-dosbtn is-empty ${className}`} />
  return (
    <>
      <button type="button" className={`cr-slbtn cr-dosbtn ${className}`} onClick={() => setOpen(true)} title="Csak te látod">
        <Art name="file" className="cr-art" />Dosszié
      </button>
      <AnimatePresence>{open && <DossierReader unit={unit} md={md} onClose={() => setOpen(false)} />}</AnimatePresence>
    </>
  )
}

// Sztoribank gomb a Prep lapon: egy közös fájl minden unithoz – megnyitáskor az adott unit részéhez ugrik
export function StoryButton({ unit, className = '', upload = false }) {
  const md = useDossier(STORY)
  const [open, setOpen] = useState(false)
  if (md === undefined || (!md && !upload)) return null
  if (!md) return <UploadButton story unit={unit} label="Sztoribank feltöltése" className={`cr-slbtn cr-dosbtn is-empty ${className}`} />
  return (
    <>
      <button type="button" className={`cr-slbtn cr-dosbtn ${className}`} onClick={() => setOpen(true)} title="Csak te látod · egy közös fájl minden unithoz">
        <Art name="file" className="cr-art" />Sztoribank
      </button>
      <AnimatePresence>{open && <DossierReader story unit={STORY} md={md} start={storyStart(md, unit)} onClose={() => setOpen(false)} />}</AnimatePresence>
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

// ── „Saját sztori” a Prep lapon: a sztoribank azon tételei, amelyek címében szerepel a lecke száma ──
// felül az angol, órán elmondható változat (EN (tell it) / EN (ask them)), a magyar jegyzet kinyitható
const EN_RX = /^\*\*EN \((tell it|ask them)\):\*\*\s*/
export function storyFor(blocks, codes) {
  const out = []
  for (const b of blocks) {
    if (b.t !== 'list') continue
    for (const it of b.items) {
      const head = it.text.match(/^\*\*(.+?)\*\*\s*(.*)$/)
      const inTitle = head && codes.some((c) => hasCode(head[1], c))
      const subs = it.sub.filter((x) => codes.some((c) => hasCode(x, c)))
      if (!inTitle && !subs.length) continue
      const tell = []; const ask = []; const hu = []
      for (const x of it.sub) {
        const m = x.match(EN_RX)
        if (m) (m[1] === 'tell it' ? tell : ask).push(x.replace(EN_RX, ''))
        else hu.push(x)
      }
      out.push({ title: (head ? head[1] : it.text).replace(/:$/, ''), hu: [head ? head[2] : '', ...hu].filter(Boolean), tell, ask })
    }
  }
  return out
}
function StoryItem({ x }) {
  const [open, setOpen] = useState(false)
  return (
    <li className="cr-story__item">
      <b>{x.title}</b>
      {x.tell.map((t, i) => <p key={i} className="cr-story__tell"><Inline text={t} /></p>)}
      {x.ask.map((t, i) => <p key={i} className="cr-story__ask"><span>Ask them</span><Inline text={t} /></p>)}
      {x.hu.length > 0 && (
        <>
          <button type="button" className="cr-story__hu" onClick={() => setOpen(!open)}>{open ? 'Magyar jegyzet elrejtése' : 'Magyar jegyzet'}</button>
          {open && <div className="cr-story__notes">{x.hu.map((t, i) => <p key={i}><Inline text={t} /></p>)}</div>}
        </>
      )}
    </li>
  )
}
export function StorySnips({ codes }) {
  const md = useDossier(STORY)
  const blocks = useMemo(() => (md ? parseMd(md) : []), [md])
  const items = useMemo(() => storyFor(blocks, codes), [blocks, codes])
  if (!md || !items.length) return null
  return (
    <section className="cr-story">
      <header>
        <span className="cr-dossnip__tile"><Art name="reflection" className="cr-art" /></span>
        <h4>Saját sztori <small>{codes.join(', ')} · csak te látod</small></h4>
      </header>
      <ul>{items.map((x, i) => <StoryItem key={i} x={x} />)}</ul>
    </section>
  )
}

// ── Tanári fájlok (Class settings): egy helyen, egy mozdulattal a 8 unit dossziéja és a közös sztoribank ──
function FileDot({ unit, label }) {
  const md = useDossier(unit)
  const st = md === undefined ? 'wait' : md ? 'ok' : 'none'
  return <li className={`cr-tf__dot is-${st}`} title={st === 'ok' ? 'Feltöltve' : st === 'none' ? 'Még nincs feltöltve' : ''}><b>{label}</b><span>{st === 'ok' ? '✓' : st === 'none' ? '–' : '…'}</span></li>
}
export function TeacherFiles() {
  const ref = useRef(null)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const pick = async (e) => {
    const fs = [...(e.target.files || [])]; e.target.value = ''
    if (!fs.length) return
    setBusy(true)
    const ok = []; const bad = []
    for (const f of fs) {
      if (!/story_bank/i.test(f.name) && !/_U\d+\.md$/i.test(f.name)) { bad.push(`${f.name}: a névből nem derül ki a unit`); continue }
      try { const n = await uploadDossier(f, null); ok.push(n === STORY ? 'Sztoribank' : `U${n}`) } catch (err) { bad.push(`${f.name}: ${err.message}`) }
    }
    setBusy(false)
    setMsg([ok.length ? `Feltöltve: ${ok.join(', ')} ✓` : '', ...bad].filter(Boolean).join(' · '))
  }
  return (
    <section className="cr-tf">
      <div className="cr-tf__head">
        <span className="cr-tf__tile"><Art name="file" className="cr-art" /></span>
        <div>
          <h3>Tanári dosszié és sztoribank</h3>
          <p>Csak te látod, titkosítva tároljuk. Egyszerre kijelölheted mind a 9 fájlt: 27_teacher_dossier_U1.md … U8.md és 28_teacher_story_bank.md. Új verziót ugyanígy tölthetsz fel.</p>
        </div>
      </div>
      <ul className="cr-tf__dots">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <FileDot key={n} unit={n} label={`U${n}`} />)}
        <FileDot unit={STORY} label="Sztoribank" />
      </ul>
      <div className="cr-tf__go">
        <button type="button" className="cr-tf__btn" disabled={busy} onClick={() => ref.current?.click()}>{busy ? 'Feltöltés…' : 'Fájlok feltöltése (.md)'}</button>
        {msg && <span className="cr-tf__msg" role="status">{msg}</span>}
      </div>
      <input ref={ref} type="file" accept=".md,text/markdown,text/plain" multiple hidden onChange={pick} />
    </section>
  )
}
