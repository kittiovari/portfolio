import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { FullScreen } from './ui.jsx'
import { Art } from './art.jsx'
import { getPlan, lessonLength, lessonStart, periodOfTime, splitKey } from './model.js'
import { readyGame } from './methodbank.jsx'
import { gameArt } from './games.jsx'
import { DID_YOU_KNOW } from './didyouknow.js'
import { autoPick, setLesson, useIdioms } from './idiom.jsx'
import { CLASS_LANG, LANG_CATS, langById } from './classlang.js'
import { unitOn } from './quizlet.js'
import { lessonCodes } from './prep.jsx'
import './vision.css'

// Vision board – a kivetítő nyitóképe az órára: váltható háttér, az óra feladatai post-itként egy kanyargó
// ösvényen (kész ✓ · most · hátralévők: belefér-e még), fent idősáv „most” jelölővel, brit dátum.
// Post-itre koppintva indul a hozzá mentett / kész játék (mint a tervkártya ▶ Play gombja).
export const VISION_BGS = [
  { id: 'cork', label: 'Cork board' },
  { id: 'chalk', label: 'Chalkboard' },
  { id: 'water', label: 'Watercolour' },
  { id: 'beach', label: 'Beach' },
  { id: 'space', label: 'Space' },
  { id: 'forest', label: 'Forest' },
  { id: 'city', label: 'City skyline' },
  { id: 'season', label: 'Seasons' },
  { id: 'notebook', label: 'Notebook paper' },
  { id: 'grid', label: 'Graph paper' },
  { id: 'bujo', label: 'Bullet journal dots' },
  { id: 'wood', label: 'Wooden desk' },
  { id: 'sunset', label: 'Sunset' },
  { id: 'ocean', label: 'Under the sea' },
  { id: 'aurora', label: 'Northern lights' },
  { id: 'mountain', label: 'Mountains' },
  { id: 'confetti', label: 'Party confetti' },
  { id: 'candy', label: 'Candy stripes' },
]
// világos hátterek: sötét szöveg, látható idősáv és bezáró gomb
const LIGHT = new Set(['water', 'beach', 'forest', 'city', 'season', 'notebook', 'grid', 'bujo', 'mountain', 'confetti', 'candy'])
const NOTE = ['#FFE27A', '#FFC2D1', '#BDE8C8', '#BFDDFF', '#FFD3A8', '#DCCBFF']
const toMin = (t) => { const [h, m] = String(t || '').split(':').map(Number); return h * 60 + m }
const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`
const season = (d) => ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][d.getMonth()]
// a cetlik stílusa (osztályonként megjegyzi)
export const NOTE_STYLES = [
  { id: 'postit', label: 'Sticky notes' },
  { id: 'card', label: 'Index cards' },
  { id: 'tape', label: 'Washi tape' },
  { id: 'polaroid', label: 'Polaroids' },
  { id: 'bubble', label: 'Speech bubbles' },
  { id: 'ticket', label: 'Tickets' },
]
const TILT = [-3, 2, -1.5, 3, -2.5, 1]
const titleOf = (it, i) => (it.aim || '').trim() || `Task ${i + 1}`

function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 15000); return () => clearInterval(id) }, [])
  return now
}

export function VisionBoard({ doc, update, lessonKey, onClose, onRunGame }) {
  const now = useNow()
  const bg = doc.vision?.bg || 'cork'
  const setBg = (id) => update((d) => ({ ...d, vision: { ...(d.vision || {}), bg: id } }))
  const nstyle = doc.vision?.note || 'postit'
  const still = useReducedMotion()
  const setNote = (id) => update((d) => ({ ...d, vision: { ...(d.vision || {}), note: id } }))
  const [pick, setPick] = useState(false)
  const { date, time } = splitKey(lessonKey || '')
  const day = date ? new Date(`${date}T12:00:00`) : now
  const dateText = day.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const plan = lessonKey ? getPlan(doc, lessonKey) : { items: [] }
  const items = plan.items.filter((it) => !it.moved && !(it.tags || []).includes('homework'))
  // idő: az óra kezdete és vége (percben), és hol tartunk
  const start = time ? toMin(lessonStart(doc, lessonKey)) : null
  const len = time ? lessonLength(doc, lessonKey) : null
  const end = start != null ? start + len : null
  const isToday = date === `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  const nowMin = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60
  const live = isToday && start != null && nowMin >= start && nowMin <= end
  const left = live ? Math.max(0, Math.round(end - nowMin)) : len
  const cur = items.findIndex((it) => !it.done)
  // a hátralévők: belefér-e még (zöld: bőven · sárga: szorosan · halvány: már nem)
  let used = 0
  const fit = items.map((it) => {
    if (it.done) return 'done'
    used += Number(it.minutes) || 0
    if (left == null) return 'ok'
    return used <= left - 3 ? 'ok' : used <= left ? 'tight' : 'out'
  })
  const toggle = (it) => update((d) => {
    const p = d.plans?.[lessonKey]
    if (!p) return d
    return { ...d, plans: { ...d.plans, [lessonKey]: { ...p, items: p.items.map((x) => (x.id === it.id ? { ...x, done: !x.done } : x)) } } }
  })
  const play = (it) => {
    if (it.game && it.game.tool !== 'quiz') return onRunGame?.({ game: it.game, key: lessonKey, itemId: it.id })
    const g = readyGame({ id: it.mb })
    if (g) onRunGame?.({ game: { tool: g.tool, mode: g.mode || null, label: g.label, state: null }, key: lessonKey, itemId: it.id })
  }
  const canPlay = (it) => Boolean((it.game && it.game.tool !== 'quiz') || readyGame({ id: it.mb }))
  const period = time ? periodOfTime(time) : -1
  return (
    <FullScreen color="#2A2350" onClose={onClose} className={`cr-vb is-${bg} is-${season(day)} n-${nstyle}${LIGHT.has(bg) ? ' is-light' : ''}`}>
      <div className="cr-vb__deco" aria-hidden />
      <header className="cr-vb__head">
        <div>
          <p className="cr-vb__date">{dateText}</p>
          {start != null && <p className="cr-vb__lesson">{period >= 0 ? `Lesson ${period}` : 'Lesson'} · {hhmm(start)}–{hhmm(end)}{plan.title ? ` · ${plan.title}` : ''}</p>}
        </div>
        <p className="cr-vb__clock">{now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</p>
      </header>
      {start != null && (
        <div className="cr-vb__time">
          <span>{hhmm(start)}</span>
          <div className="cr-vb__bar">
            <i style={{ width: `${live ? ((nowMin - start) / len) * 100 : isToday && nowMin > end ? 100 : 0}%` }} />
            {live && <b style={{ left: `${((nowMin - start) / len) * 100}%` }}>now</b>}
          </div>
          <span>{hhmm(end)}</span>
          <em className={live && left <= 5 ? 'is-hurry' : ''}>{live ? `${left} min left` : isToday && nowMin > end ? 'Finished' : `${len} min`}</em>
        </div>
      )}
      <div className="cr-vb__main">
      {items.length ? (
        <ol className="cr-vb__path">
          <PathArrows n={items.length} still={still} />
          {items.map((it, i) => (
            <motion.li key={it.id} className={`cr-vb__note is-${fit[i]}${i === cur ? ' is-now' : ''}`} style={{ '--note': NOTE[i % NOTE.length] }}
              initial={still ? false : { y: -160, rotate: (i % 2 ? 18 : -18), scale: 1.25, opacity: 0 }} animate={{ y: 0, rotate: nstyle === 'bubble' ? 0 : TILT[i % 6], scale: i === cur ? 1.08 : 1, opacity: 1 }} transition={{ delay: 0.15 + i * 0.13, type: 'spring', stiffness: 170, damping: 14 }}>
              <span className="cr-vb__pin" aria-hidden />
              <span className="cr-vb__num" aria-label={`Step ${i + 1}`}>{i + 1}{i === cur && <em>Now</em>}</span>
              <AnimatePresence>{it.done && <motion.span key="stamp" className="cr-vb__stamp" aria-hidden initial={still ? false : { scale: 2.6, opacity: 0, rotate: -30 }} animate={{ scale: 1, opacity: 1, rotate: -12 }} exit={{ scale: 0.4, opacity: 0 }} transition={{ type: 'spring', stiffness: 320, damping: 16 }}>Done!</motion.span>}</AnimatePresence>
              <button type="button" className="cr-vb__tick" onClick={() => toggle(it)} aria-label={it.done ? 'Mark as not done' : 'Mark as done'}>{it.done ? '✓' : ''}</button>
              <button type="button" className="cr-vb__body" onClick={() => play(it)} disabled={!canPlay(it)}>
                <small>{it.minutes} min</small>
                <b>{titleOf(it, i)}</b>
                {canPlay(it) && <span className="cr-vb__play"><Art name={it.game ? gameArt(it.game.tool, it.game.mode) : readyGame({ id: it.mb }).art} className="cr-art cr-art--xs" />▶ Play</span>}
                {fit[i] === 'out' && <em>won’t fit</em>}
              </button>
            </motion.li>
          ))}
        </ol>
      ) : <p className="cr-vb__empty">No plan for this lesson yet.</p>}
      <Shelf doc={doc} update={update} lessonKey={lessonKey} day={day} still={still} codes={lessonKey ? lessonCodes(doc, lessonKey) : []} />
      </div>
      <div className={`cr-vb__bgs${pick ? ' is-open' : ''}`}>
        <button type="button" className="cr-vb__bgbtn" onClick={() => setPick((o) => !o)} aria-expanded={pick} aria-label="Background and notes" title="Background and notes">{pick ? '✕' : <Art name="creative" className="cr-art" />}</button>
        {pick && (
          <div className="cr-vb__pick">
            <span>Background</span>
            <div>{VISION_BGS.map((b) => <button key={b.id} type="button" className={`cr-vb__sw is-${b.id}${bg === b.id ? ' is-on' : ''}`} onClick={() => { setBg(b.id); setPick(false) }} title={b.label} aria-label={b.label} />)}</div>
            <span>Notes</span>
            <div>{NOTE_STYLES.map((n) => <button key={n.id} type="button" className={`cr-vb__ns n-${n.id}${nstyle === n.id ? ' is-on' : ''}`} onClick={() => { setNote(n.id); setPick(false) }} title={n.label} aria-label={n.label}><i /></button>)}</div>
          </div>
        )}
      </div>
    </FullScreen>
  )
}

// fix helyek a board jobb oldalán: Idiom of the day · Phrases of the week · Did you know…?
// (ugyanott maradnak minden órán; ha nincs tartalom, halvány „üres” kártya jelzi a helyét)
// Ha a tanár nem választott: a nap idiómája a unit következő még nem használt kártyája (ugyanaz, amit az
// Idiom of the day lap is javasol), a hét kifejezései pedig egy hetente váltakozó téma első 3 mondata.
const isoWeek = (d) => { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return Math.ceil(((t - y) / 86400000 + 1) / 7) }
function Shelf({ doc, update, lessonKey, day, still, codes }) {
  const [idioms] = useIdioms()
  const [open, setOpen] = useState({})
  const flip = (k) => setOpen((o) => ({ ...o, [k]: !o[k] }))
  const sel = doc.idioms?.byLesson?.[lessonKey]
  const unit = codes[0] ? Number(String(codes[0]).split('.')[0]) : Number(String(unitOn(doc, String(lessonKey || '').slice(0, 10))?.name || '').match(/(\d{1,2})/)?.[1]) || null
  const chosen = sel && sel.st !== 'skipped' ? (idioms || []).find((x) => x.id === sel.id) : null
  const idiom = chosen || (idioms && lessonKey && !(sel?.st === 'skipped') ? autoPick(doc, idioms, unit, lessonKey) : null)
  const idiomAuto = idiom && !(sel && ['approved', 'shown'].includes(sel.st))
  const flipIdiom = () => {
    flip('idiom')
    // a jelentés felfedése = bemutattuk: a kártya „Shown” lesz, és a következő órán már új jön
    if (!open.idiom && idiom && lessonKey && update && sel?.st !== 'shown') setLesson(update, lessonKey, { id: idiom.id, st: 'shown' })
  }
  const another = () => { const n = idioms && autoPick(doc, idioms, unit, lessonKey, idiom?.id); if (n && update) { setLesson(update, lessonKey, { id: n.id, st: 'planned' }); setOpen((o) => ({ ...o, idiom: false })) } }
  const picked = (doc.potw?.ids || []).map((id) => langById[id]).filter(Boolean)
  const theme = LANG_CATS[isoWeek(day) % LANG_CATS.length]
  const week = picked.length ? picked : CLASS_LANG.filter((x) => x.cat === theme).slice(0, 3)
  const fact = DID_YOU_KNOW[`${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`]
  return (
    <aside className="cr-vb__shelf">
      <motion.section initial={still ? false : { x: 80, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.5, type: 'spring', stiffness: 160, damping: 18 }} className={`cr-vb__slot is-idiom${idiom ? '' : ' is-empty'}`}>
        <b><Art name="speaking" className="cr-art cr-art--xs" />Idiom of the day</b>
        {idiom ? (
          <motion.button key={(open.idiom ? 'b' : 'a') + idiom.id} initial={still ? false : { rotateX: 90 }} animate={{ rotateX: 0 }} transition={{ duration: 0.35 }} type="button" onClick={flipIdiom}>
            <strong>“{idiom.expression}”</strong>
            {open.idiom ? <small>{idiom.meaning}</small> : <small className="is-hint">What does it mean? Tap to check.</small>}
          </motion.button>
        ) : <small>Coming soon…</small>}
        {idiomAuto && update && <button type="button" className="cr-vb__another" onClick={another} title="Suggested for this lesson – show a different one">↻ Another</button>}
      </motion.section>
      <motion.section initial={still ? false : { x: 80, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.62, type: 'spring', stiffness: 160, damping: 18 }} className={`cr-vb__slot is-phrase${week.length ? '' : ' is-empty'}`}>
        <b><Art name="energy" className="cr-art cr-art--xs" />Phrases of the week</b>
        {!picked.length && week.length > 0 && <em className="cr-vb__theme">{theme}</em>}
        {week.length ? week.map((x) => (
          <motion.button key={x.id + (open[x.id] ? 'b' : 'a')} initial={still ? false : { rotateX: 90 }} animate={{ rotateX: 0 }} transition={{ duration: 0.35 }} type="button" onClick={() => flip(x.id)}>
            <strong>{x.en}</strong>{open[x.id] && x.hu && <small>{x.hu}</small>}
          </motion.button>
        )) : <small>Coming soon…</small>}
      </motion.section>
      <motion.section initial={still ? false : { x: 80, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.74, type: 'spring', stiffness: 160, damping: 18 }} className={`cr-vb__slot is-fact${fact ? '' : ' is-empty'}`}>
        <b><Art name="question" className="cr-art cr-art--xs" />Did you know…?</b>
        {fact ? <p>{fact.t}</p> : <small>Coming soon…</small>}
      </motion.section>
    </aside>
  )
}

// nyilak a cetlik között sorrendben: soron belül egyenes, sorváltáskor ív a következő sor elejére
function PathArrows({ n, still }) {
  const [geo, setGeo] = useState(null)
  const me = useRef(null)
  useLayoutEffect(() => {
    const ol = me.current?.parentElement
    if (!ol) return undefined
    const measure = () => {
      const o = ol.getBoundingClientRect()
      const r = [...ol.querySelectorAll(':scope > .cr-vb__note')].map((li) => {
        const b = li.getBoundingClientRect()
        return { l: b.left - o.left, r: b.right - o.left, t: b.top - o.top, b: b.bottom - o.top, cx: (b.left + b.right) / 2 - o.left, cy: (b.top + b.bottom) / 2 - o.top }
      })
      setGeo({ w: o.width, h: o.height, r })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(ol)
    const t = setTimeout(measure, 1400) // a beúszó animáció után
    return () => { ro.disconnect(); clearTimeout(t) }
  }, [n])
  if (!geo || geo.r.length < 2) return <svg ref={me} className="cr-vb__arrows" aria-hidden />
  const paths = geo.r.slice(1).map((b, k) => {
    const a = geo.r[k]
    if (b.l >= a.r - 4) { // ugyanabban a sorban, jobbra
      const x0 = a.r - 6, x1 = b.l + 4, y0 = a.cy - 10, y1 = b.cy - 10
      return `M ${x0} ${y0} Q ${(x0 + x1) / 2} ${Math.min(y0, y1) - 26} ${x1} ${y1}`
    }
    if (b.t >= a.b - 4 && Math.abs(b.cx - a.cx) < 40) { // egymás alatt (telefon)
      return `M ${a.cx} ${a.b + 4} C ${a.cx + 30} ${(a.b + b.t) / 2}, ${b.cx - 30} ${(a.b + b.t) / 2}, ${b.cx} ${b.t - 10}`
    }
    // sorváltás: a sor végéről lefelé ívelve a következő sor első cetlijéhez
    const midY = (a.b + b.t) / 2
    return `M ${a.cx} ${a.b + 4} C ${a.cx} ${midY + 10}, ${b.cx} ${midY - 10}, ${b.cx} ${b.t - 10}`
  })
  return (
    <svg ref={me} className="cr-vb__arrows" width={geo.w} height={geo.h} aria-hidden>
      <defs><marker id="vb-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerUnits="userSpaceOnUse" markerWidth="13" markerHeight="13" orient="auto"><path d="M0 0 L10 5 L0 10 z" /></marker></defs>
      {paths.map((d, k) => (
        <motion.path key={k + d.slice(0, 12)} d={d} markerEnd="url(#vb-arrow)" initial={still ? false : { pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ delay: 0.5 + k * 0.13, duration: 0.5 }} />
      ))}
    </svg>
  )
}
