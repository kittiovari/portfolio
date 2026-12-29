// Idiom of the day: óránként egy B2–C1 kifejezés saját, animált képpel (public/idioms/<id>.svg).
// Tanári folyamat a Prep lapon: tervezett → jóváhagyott → bemutatott (vagy „ma kihagyjuk”).
// Az állapot az osztály dokumentumában: doc.idioms = { byLesson: { [lessonKey]: { id, st, at } }, noPic: { [id]: true } } – noPic: a tanár kikapcsolta a kártya képét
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
const idState = (doc) => ({ byLesson: doc.idioms?.byLesson || {}, noPic: doc.idioms?.noPic || {} })
export const picOff = (doc, id) => !!doc?.idioms?.noPic?.[id]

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
      <p className="cr-id__hu"><span>🇭🇺</span>{x.hu}{x.literal === 'yes' && <em className="cr-id__same">Ugyanígy mondjuk magyarul!</em>}</p>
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
  const off = card ? picOff(doc, card.id) : false
  const approve = () => setLesson(update, lessonKey, { id: card.id, st: 'approved' })
  const another = () => { const n = autoPick(doc, list, unit, lessonKey, card?.id); if (n) setLesson(update, lessonKey, { id: n.id, st: 'planned' }) }
  const skip = () => setLesson(update, lessonKey, { id: card.id, st: 'skipped' })
  const togglePic = () => update((d) => {
    const s = idState(d); const noPic = { ...s.noPic }
    if (noPic[card.id]) delete noPic[card.id]; else noPic[card.id] = true
    return { ...d, idioms: { ...(d.idioms || {}), noPic } }
  })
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
          <div className="cr-id__picwrap">{off ? <div className="cr-idpic is-off"><span>Picture off</span><small>Only the words will be shown.</small></div> : <IdiomPic x={card} />}</div>
          <div className="cr-id__body">
            <h3>{card.expression}</h3>
            <div className="cr-id__meta"><span>{card.level}</span><span>Unit {card.unit} · #{card.order}</span><span>{card.cast.join(', ')}</span></div>
            <Details x={card} link={links[card.id]} teacher />
            <div className="cr-id__btns">
              {st === 'planned' && <button type="button" className="cr-id__yes" onClick={approve}>Approve</button>}
              {(st === 'approved' || st === 'shown') && <button type="button" className="cr-id__yes" onClick={() => setShow(true)}>Show on the board</button>}
              {st !== 'shown' && <button type="button" className="cr-id__ghost" onClick={another}>Another one</button>}
              {card.img && <button type="button" className="cr-id__ghost" onClick={togglePic}>{off ? 'Show the picture' : 'Hide the picture'}</button>}
              {st !== 'shown' && <button type="button" className="cr-id__ghost" onClick={skip}>Skip today</button>}
            </div>
          </div>
        </div>
      )}
      <AnimatePresence>
        {show && card && <IdiomScreen x={card} noPic={off} link={links[card.id]} onShown={() => st !== 'shown' && setLesson(update, lessonKey, { id: card.id, st: 'shown' })} onClose={() => setShow(false)} />}
      </AnimatePresence>
      {bank && <IdiomBank doc={doc} list={list} onClose={() => setBank(false)} />}
    </section>
  )
}

// ── kivetítés: először csak a kép és egy kérdés (tippelés), kattintásra a jobb oldalon a kifejezés, jelentés, példa, magyar ──
export function IdiomScreen({ x, link, noPic = false, onClose, onShown }) {
  const [step, setStep] = useState(0)
  const next = () => { if (step === 0) { setStep(1); onShown?.() } }
  return (
    <FullScreen color="#FFF4DE" onClose={onClose} className="cr-idscreen">
      <div className="cr-idscreen__wrap" onClick={next} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') next() }}>
        <svg className="cr-idscreen__deco" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <circle cx="1320" cy="160" r="180" fill="#FDE3EA" /><circle cx="80" cy="820" r="220" fill="#E3EEFB" /><circle cx="1380" cy="860" r="140" fill="#E4F2E2" />
          <g fill="#FFD25A" stroke="#241422" strokeWidth="2.4" strokeLinejoin="round"><path d="M1180 92l6 14 14 6-14 6-6 14-6-14-14-6 14-6z" /><path d="M640 70l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" /><path d="M60 330l5 11 11 5-11 5-5 11-5-11-11-5 11-5z" /></g>
          <g fill="none" stroke="#C3B0EA" strokeWidth="5" strokeLinecap="round"><path d="M1240 760q30 -30 60 0t60 0" /><path d="M700 840q24 -24 48 0t48 0" /></g>
        </svg>
        <header className="cr-idscreen__head">
          <span className="cr-idscreen__icon"><Art name="speaking" className="cr-art" /></span>
          <div className="cr-idscreen__title">
            <h1>Idiom of the day</h1>
            <div className="cr-idscreen__pills"><span>Unit {x.unit}<i> · {x.unitTitle}</i></span><span className="is-lvl">{x.level}</span></div>
          </div>
        </header>
        <div className={`cr-idscreen__grid${noPic ? ' is-nopic' : ''}`}>
          {!noPic && <motion.div className="cr-idscreen__pic" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}><IdiomPic x={x} /></motion.div>}
          <div className="cr-idscreen__side">
            <AnimatePresence mode="wait">
              {step === 0
                ? <motion.div key="q" className="cr-idscreen__ask" exit={{ opacity: 0, y: -8 }}>
                  {noPic ? <><h2>{x.expression}</h2><p>What do you think it means?</p></> : <p>What idiom could this picture show?</p>}
                  <small>Click to reveal</small>
                </motion.div>
                : <motion.div key="a" className="cr-idscreen__ans" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }}>
                  <h2>{x.expression}</h2>
                  <Details x={x} link={link} />
                </motion.div>}
            </AnimatePresence>
          </div>
        </div>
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
            {picOff(doc, x.id) && <small className="cr-id__notes">Picture off</small>}
            {links[x.id] === 'dead' && <small className="cr-id__dead">Link nem működik</small>}
          </button>
        ))}
      </div>
      <AnimatePresence>{open && <IdiomScreen x={open} noPic={picOff(doc, open.id)} link={links[open.id]} onClose={() => setOpen(null)} />}</AnimatePresence>
    </Sheet>
  )
}
