// Idiom of the day: óránként egy B2–C1 kifejezés saját, animált képpel (public/idioms/<id>.svg).
// Tanári folyamat a Prep lapon: tervezett → jóváhagyott → bemutatott (vagy „ma kihagyjuk”).
// Az állapot az osztály dokumentumában: doc.idioms = { byLesson: { [lessonKey]: { id, st, at } }, redraw: { [id]: [{ note, at }] } }
import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FullScreen, Sheet } from './ui.jsx'
import { Art } from './art.jsx'
import './idiom.css'

let cache = null
export function useIdioms() {
  const [list, setList] = useState(cache)
  const [err, setErr] = useState('')
  useEffect(() => {
    if (cache) return
    let off = false
    fetch('/api/curriculum?idioms=1', { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j) => { cache = j.idioms || []; if (!off) setList(cache) })
      .catch(() => { if (!off) setErr('Could not load the idiom cards.') })
    return () => { off = true }
  }, [])
  return [list, err]
}

// a Wiktionary-linkek állapota (szerveren ellenőrizve): { [id]: 'ok' | 'dead' | 'unknown' }
let linkCache = null
export function useLinkStatus() {
  const [links, setLinks] = useState(linkCache)
  useEffect(() => {
    if (linkCache) return
    let off = false
    fetch('/api/idiomlinks', { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j && !off) { linkCache = j.links; setLinks(j.links) } }).catch(() => {})
    return () => { off = true }
  }, [])
  return links || {}
}
const SITE = (url) => {
  const h = (() => { try { return new URL(url).hostname } catch { return '' } })()
  if (/wiktionary/.test(h)) return 'Wiktionary'
  if (/bonaventura/.test(h)) return 'Bonaventura'
  return h.replace(/^www\./, '')
}
// a „source” oszlop rövid neve a szűrőhöz: „common-idioms list (Bonaventura)” / „own selection”
export const sourceLabel = (x) => String(x.source || '').split(/\s+[–-]\s+|;/)[0].trim() || 'other'

export const ST_LABEL = { planned: 'Planned', approved: 'Approved', shown: 'Shown', skipped: 'Skipped today', none: 'Not used yet' }
const RANK = { shown: 3, approved: 2, planned: 1 }
const idState = (doc) => ({ byLesson: doc.idioms?.byLesson || {}, redraw: doc.idioms?.redraw || {} })

// egy kártya állapota az osztályban (a legelőrehaladottabb óra szerint)
export function cardStatus(doc, id) {
  let best = 'none'
  for (const v of Object.values(idState(doc).byLesson)) if (v.id === id && (RANK[v.st] || 0) > (RANK[best] || 0)) best = v.st
  return best
}

// az óra kártyája: a mentett, vagy az unit következő még nem használt kártyája
function autoPick(doc, list, unit, key, after = null) {
  const used = new Set(Object.entries(idState(doc).byLesson).filter(([k, v]) => k !== key && v.st !== 'skipped' && v.st !== 'planned').map(([, v]) => v.id))
  const pool = list.filter((x) => !used.has(x.id))
  const inUnit = pool.filter((x) => x.unit === unit).sort((a, b) => a.order - b.order)
  const rest = pool.filter((x) => x.unit !== unit).sort((a, b) => a.unit - b.unit || a.order - b.order)
  const order = [...inUnit, ...rest]
  if (!order.length) return null
  if (!after) return order[0]
  const i = order.findIndex((x) => x.id === after)
  return order[(i + 1) % order.length]
}

const setLesson = (update, key, val) => update((d) => {
  const st = idState(d)
  const byLesson = { ...st.byLesson }
  if (val) byLesson[key] = { ...val, at: new Date().toISOString() }
  else delete byLesson[key]
  return { ...d, idioms: { ...st, byLesson } }
})

export function IdiomPic({ x, className = '' }) {
  if (!x.img) return <div className={`cr-idpic is-todo ${className}`}><Art name="creative" className="cr-art" /><span>Picture coming soon</span><small>{x.scene}</small></div>
  return <img className={`cr-idpic ${className}`} src={`/idioms/${x.id}.svg`} alt={x.scene || x.expression} draggable="false" />
}
const Pill = ({ st }) => <span className={`cr-id__st is-${st}`}>{ST_LABEL[st]}</span>

// teacher: a tanári nézetben a nem működő link figyelmeztetéssel látszik; diáknézetben elmarad
function Details({ x, link = 'unknown', teacher = false }) {
  const dead = link === 'dead'
  return (
    <div className="cr-id__details">
      <p className="cr-id__meaning">{x.meaning}</p>
      <p className="cr-id__example">“{x.example}”</p>
      <p className="cr-id__hu"><span>🇭🇺</span>{x.hu}{x.literal === 'yes' && <em className="cr-id__same">Ugyanígy mondjuk magyarul!</em>}{x.literal === 'partial' && <em className="cr-id__same is-part">Hasonlóan mondjuk magyarul</em>}</p>
      {x.link && (!dead || teacher) && (
        <p className="cr-id__more">
          <a href={x.link} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>More: {SITE(x.link)} ↗</a>
          {dead && teacher && <span className="cr-id__dead">Link nem működik</span>}
        </p>
      )}
      {x.huSource && (
        <p className="cr-id__husrc">Magyar forrás: {x.huSource.url ? <a href={x.huSource.url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} title={x.huSource.cite}>{x.huSource.name}</a> : x.huSource.name}</p>
      )}
    </div>
  )
}

// ── Prep lap: a következő óra kártyája, jóváhagyás ──
export function IdiomPrep({ doc, update, lessonKey, unit }) {
  const [list, err] = useIdioms()
  const links = useLinkStatus()
  const [redraw, setRedraw] = useState(null) // megjegyzés szövege
  const [show, setShow] = useState(false)
  const [bank, setBank] = useState(false)
  const saved = idState(doc).byLesson[lessonKey]
  const card = useMemo(() => {
    if (!list) return null
    if (saved) return list.find((x) => x.id === saved.id) || null
    return autoPick(doc, list, unit, lessonKey)
  }, [list, saved, doc, unit, lessonKey])
  if (err) return <p className="cr-muted">{err}</p>
  if (!list) return null
  const st = saved?.st || 'planned'
  const notes = card ? idState(doc).redraw[card.id] || [] : []
  const approve = () => setLesson(update, lessonKey, { id: card.id, st: 'approved' })
  const another = () => { const n = autoPick(doc, list, unit, lessonKey, card?.id); if (n) setLesson(update, lessonKey, { id: n.id, st: 'planned' }) }
  const skip = () => setLesson(update, lessonKey, { id: card.id, st: 'skipped' })
  const sendRedraw = () => {
    const note = redraw.trim()
    update((d) => { const s = idState(d); return { ...d, idioms: { ...s, redraw: { ...s.redraw, [card.id]: [...(s.redraw[card.id] || []), { note, at: new Date().toISOString() }] } } } })
    setRedraw(null)
  }
  return (
    <section className="cr-id">
      <header className="cr-id__top">
        <span className="cr-id__tag">Idiom of the day</span>
        {card && <Pill st={st} />}
        <button type="button" className="cr-id__link" onClick={() => setBank(true)}>All cards</button>
      </header>
      {!card && <p className="cr-muted">No idiom cards left for this unit.</p>}
      {card && st === 'skipped' && (
        <div className="cr-id__skipped"><b>{card.expression}</b> – skipped today. <button type="button" className="cr-id__link" onClick={() => setLesson(update, lessonKey, { id: card.id, st: 'planned' })}>Undo</button></div>
      )}
      {card && st !== 'skipped' && (
        <div className="cr-id__card">
          <div className="cr-id__picwrap"><IdiomPic x={card} /></div>
          <div className="cr-id__body">
            <h3>{card.expression}</h3>
            <div className="cr-id__meta"><span>{card.level}</span><span>Unit {card.unit} · #{card.order}</span><span>{card.cast.join(', ')}</span></div>
            <Details x={card} link={links[card.id]} teacher />
            {notes.length > 0 && <p className="cr-id__notes">Redraw asked: {notes.map((n) => `„${n.note || '–'}”`).join(', ')}</p>}
            <div className="cr-id__btns">
              {st === 'planned' && <button type="button" className="cr-id__yes" onClick={approve}>Approve</button>}
              {(st === 'approved' || st === 'shown') && <button type="button" className="cr-id__yes" onClick={() => setShow(true)}>Show on the board</button>}
              {st !== 'shown' && <button type="button" className="cr-id__ghost" onClick={another}>Another one</button>}
              <button type="button" className="cr-id__ghost" onClick={() => setRedraw(redraw == null ? '' : null)}>Redraw the picture</button>
              {st !== 'shown' && <button type="button" className="cr-id__ghost" onClick={skip}>Skip today</button>}
            </div>
            {redraw != null && (
              <div className="cr-id__redraw">
                <textarea value={redraw} onChange={(e) => setRedraw(e.target.value)} placeholder="What should change? e.g. make the elephant bigger" rows={2} />
                <button type="button" className="cr-id__yes" onClick={sendRedraw}>Send</button>
              </div>
            )}
          </div>
        </div>
      )}
      <AnimatePresence>
        {show && card && <IdiomScreen x={card} link={links[card.id]} onShown={() => st !== 'shown' && setLesson(update, lessonKey, { id: card.id, st: 'shown' })} onClose={() => setShow(false)} />}
      </AnimatePresence>
      {bank && <IdiomBank doc={doc} list={list} onClose={() => setBank(false)} />}
    </section>
  )
}

// ── kivetítés: 1. kattintás kép + kifejezés (tippelés), 2. jelentés, példa, magyar ──
export function IdiomScreen({ x, link, onClose, onShown }) {
  const [step, setStep] = useState(0)
  const [left, setLeft] = useState(60)
  useEffect(() => { const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000); return () => clearInterval(t) }, [])
  const next = () => { if (step === 0) { setStep(1); onShown?.() } }
  return (
    <FullScreen color="#3B5B8C" onClose={onClose} className="cr-idscreen">
      <div className="cr-idscreen__wrap" onClick={next} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') next() }}>
        <span className="cr-idscreen__tag">Idiom of the day</span>
        <span className="cr-idscreen__clock" aria-label={`${left} seconds`} style={{ '--p': left / 60 }}>{left ? `0:${String(left).padStart(2, '0')}` : '1 min ✓'}</span>
        <motion.div className="cr-idscreen__pic" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}><IdiomPic x={x} /></motion.div>
        <h2>{x.expression}</h2>
        <AnimatePresence mode="wait">
          {step === 0
            ? <motion.p key="q" className="cr-idscreen__ask" exit={{ opacity: 0 }}>What do you think it means? <small>Click to reveal</small></motion.p>
            : <motion.div key="a" className="cr-idscreen__ans" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}><Details x={x} link={link} /></motion.div>}
        </AnimatePresence>
      </div>
    </FullScreen>
  )
}

// ── a teljes bank: szűrés unitra, szintre, állapotra ──
export function IdiomBank({ doc, list, onClose }) {
  const links = useLinkStatus()
  const [src, setSrc] = useState('all')
  const sources = [...new Set(list.map(sourceLabel))]
  const [unit, setUnit] = useState('all')
  const [lv, setLv] = useState('all')
  const [st, setSt] = useState('all')
  const [open, setOpen] = useState(null)
  const units = [...new Set(list.map((x) => x.unit))].sort((a, b) => a - b)
  const [pics, setPics] = useState('all')
  const levels = [...new Set(list.map((x) => x.level))].sort()
  const rows = list.map((x) => ({ ...x, st: cardStatus(doc, x.id) }))
    .filter((x) => (unit === 'all' || x.unit === unit) && (lv === 'all' || x.level === lv) && (st === 'all' || x.st === st) && (pics === 'all' || (pics === 'done') === !!x.img) && (src === 'all' || sourceLabel(x) === src))
    .sort((a, b) => a.unit - b.unit || a.order - b.order)
  const chips = (items, on, set) => items.map(([v, t]) => <button key={v} type="button" className={on === v ? 'is-on' : ''} onClick={() => set(v)}>{t}</button>)
  return (
    <Sheet title="Idiom of the day – all cards" color="#3B5B8C" wide onClose={onClose} icon={<span className="cr-herotile"><Art name="speaking" className="cr-art" /></span>}>
      <div className="cr-idbank__filters">
        <div>{chips([['all', 'All units'], ...units.map((u) => [u, `Unit ${u}`])], unit, setUnit)}</div>
        <div>{chips([['all', 'All levels'], ...levels.map((l) => [l, l])], lv, setLv)}</div>
        <div>{chips([['all', 'All sources'], ...sources.map((v) => [v, v])], src, setSrc)}</div>
        <div>{chips([['all', 'All pictures'], ['done', 'Picture ready'], ['todo', 'Picture coming']], pics, setPics)}</div>
        <div>{chips([['all', 'Any status'], ['none', 'Not used yet'], ['planned', 'Planned'], ['approved', 'Approved'], ['shown', 'Shown']], st, setSt)}</div>
      </div>
      {!rows.length && <p className="cr-muted">No cards here.</p>}
      <div className="cr-idbank__grid">
        {rows.map((x) => (
          <button key={x.id} type="button" className="cr-idbank__card" onClick={() => setOpen(x)}>
            <IdiomPic x={x} />
            <b>{x.expression}</b>
            <span className="cr-id__meta"><span>{x.level}</span><span>Unit {x.unit} · #{x.order}</span></span>
            <Pill st={x.st} />
            {(idState(doc).redraw[x.id] || []).length > 0 && <small className="cr-id__notes">Redraw asked</small>}
            {links[x.id] === 'dead' && <small className="cr-id__dead">Link nem működik</small>}
          </button>
        ))}
      </div>
      <AnimatePresence>{open && <IdiomScreen x={open} link={links[open.id]} onClose={() => setOpen(null)} />}</AnimatePresence>
    </Sheet>
  )
}
