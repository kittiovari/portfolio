import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { FullScreen } from './ui.jsx'
import { Art } from './art.jsx'
import { getPlan, lessonLength, lessonStart, periodOfTime, splitKey } from './model.js'
import { readyGame } from './methodbank.jsx'
import { gameArt } from './games.jsx'
import { DID_YOU_KNOW } from './didyouknow.js'
import { useIdioms } from './idiom.jsx'
import { langById } from './classlang.js'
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
          <em>{live ? `${left} min left` : isToday && nowMin > end ? 'Finished' : `${len} min`}</em>
        </div>
      )}
      <div className="cr-vb__main">
      {items.length ? (
        <ol className="cr-vb__path">
          {items.map((it, i) => (
            <motion.li key={it.id} className={`cr-vb__note is-${fit[i]}${i === cur ? ' is-now' : ''}`} style={{ '--note': NOTE[i % NOTE.length], '--tilt': `${[-3, 2, -1.5, 3, -2.5, 1][i % 6]}deg` }}
              initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.07, type: 'spring', stiffness: 200, damping: 18 }}>
              <span className="cr-vb__pin" aria-hidden />
              <button type="button" className="cr-vb__tick" onClick={() => toggle(it)} aria-label={it.done ? 'Mark as not done' : 'Mark as done'}>{it.done ? '✓' : ''}</button>
              <button type="button" className="cr-vb__body" onClick={() => play(it)} disabled={!canPlay(it)}>
                <small>{i + 1} · {it.minutes} min</small>
                <b>{titleOf(it, i)}</b>
                {canPlay(it) && <span className="cr-vb__play"><Art name={it.game ? gameArt(it.game.tool, it.game.mode) : readyGame({ id: it.mb }).art} className="cr-art cr-art--xs" />▶ Play</span>}
                {fit[i] === 'out' && <em>won’t fit</em>}
              </button>
            </motion.li>
          ))}
        </ol>
      ) : <p className="cr-vb__empty">No plan for this lesson yet.</p>}
      <Shelf doc={doc} lessonKey={lessonKey} day={day} />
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
function Shelf({ doc, lessonKey, day }) {
  const [idioms] = useIdioms()
  const [open, setOpen] = useState({})
  const flip = (k) => setOpen((o) => ({ ...o, [k]: !o[k] }))
  const sel = doc.idioms?.byLesson?.[lessonKey]
  const idiom = sel && ['approved', 'shown'].includes(sel.st) ? (idioms || []).find((x) => x.id === sel.id) : null
  const week = (doc.potw?.ids || []).map((id) => langById[id]).filter(Boolean)
  const fact = DID_YOU_KNOW[`${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`]
  return (
    <aside className="cr-vb__shelf">
      <section className={`cr-vb__slot is-idiom${idiom ? '' : ' is-empty'}`}>
        <b><Art name="speaking" className="cr-art cr-art--xs" />Idiom of the day</b>
        {idiom ? (
          <button type="button" onClick={() => flip('idiom')}>
            <strong>“{idiom.expression}”</strong>
            {open.idiom ? <small>{idiom.meaning}</small> : <small className="is-hint">What does it mean? Tap to check.</small>}
          </button>
        ) : <small>Coming soon…</small>}
      </section>
      <section className={`cr-vb__slot is-phrase${week.length ? '' : ' is-empty'}`}>
        <b><Art name="energy" className="cr-art cr-art--xs" />Phrases of the week</b>
        {week.length ? week.map((x) => (
          <button key={x.id} type="button" onClick={() => flip(x.id)}>
            <strong>{x.en}</strong>{open[x.id] && x.hu && <small>{x.hu}</small>}
          </button>
        )) : <small>Coming soon…</small>}
      </section>
      <section className={`cr-vb__slot is-fact${fact ? '' : ' is-empty'}`}>
        <b><Art name="question" className="cr-art cr-art--xs" />Did you know…?</b>
        {fact ? <p>{fact.t}</p> : <small>Coming soon…</small>}
      </section>
    </aside>
  )
}
