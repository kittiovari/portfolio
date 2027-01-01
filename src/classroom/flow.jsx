import { useEffect, useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import Avatar from './Avatar.jsx'
import { seasonOf } from './SeasonScene.jsx'
import { pickName } from './model.js'
import { yearLessons } from './syllabus.jsx'
import './flow.css'

/*
  Az óra „útja” kötött sorrendben: (osztályválasztó) → Welcome → Pontjaink → Mai óra.
  Itt: a felső navigációs sáv, az osztályválasztó és a köszöntő képernyő.
*/

export const STAGES = ['pick', 'welcome', 'points', 'lesson']
const STAGE_LABEL = { pick: 'Classes', welcome: 'Welcome', points: 'Our points', lesson: 'Today’s lesson' }

const INK = '#241422'
const Chevron = ({ back }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={back ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
)
const Gear = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3.2" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>
)
const Tools = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="4" width="6.5" height="6.5" rx="1.6" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" /></svg>
)

// ── Felső navigáció: ‹ pöttyök › (+ beállítások / eszközök) ──
export function FlowNav({ stage, stages, go, gear, onSettings, onTools, toolsOn }) {
  const i = stages.indexOf(stage)
  return (
    <nav className="cr-flownav" aria-label="Lesson steps">
      <button type="button" className="cr-flownav__arrow" onClick={() => go(-1)} disabled={i <= 0} aria-label={i > 0 ? `Back to ${STAGE_LABEL[stages[i - 1]]}` : 'Back'} title={i > 0 ? STAGE_LABEL[stages[i - 1]] : undefined}><Chevron back /></button>
      <span className="cr-flownav__dots">
        {stages.map((s, k) => (
          <button key={s} type="button" className={`cr-flownav__dot${k === i ? ' is-on' : ''}${k < i ? ' is-past' : ''}`} onClick={() => go(k - i)} aria-label={STAGE_LABEL[s]} aria-current={k === i ? 'step' : undefined} title={STAGE_LABEL[s]}>
            {k === i && <motion.span layoutId="cr-flowdot" className="cr-flownav__pill" transition={{ type: 'spring', stiffness: 420, damping: 32 }} />}
          </button>
        ))}
      </span>
      <span className="cr-flownav__label" aria-live="polite">{STAGE_LABEL[stage]}</span>
      <button type="button" className="cr-flownav__arrow is-next" onClick={() => go(1)} disabled={i >= stages.length - 1} aria-label={i < stages.length - 1 ? `Next: ${STAGE_LABEL[stages[i + 1]]}` : 'Next'} title={i < stages.length - 1 ? STAGE_LABEL[stages[i + 1]] : undefined}><Chevron /></button>
      {(onTools || gear) && <i className="cr-flownav__sep" aria-hidden />}
      {onTools && <button type="button" className={`cr-flownav__icon${toolsOn ? ' is-on' : ''}`} onClick={onTools} aria-label="Class tools" aria-expanded={Boolean(toolsOn)} title="Class tools – random, games, dice, timer…"><Tools /></button>}
      {gear && <button type="button" className="cr-flownav__icon" onClick={onSettings} aria-label="Class settings" title="Class settings"><Gear /></button>}
    </nav>
  )
}

// billentyűk: PageUp / PageDown és ← → (ha nincs nyitott ablak és nem gépelünk)
export function useFlowKeys(go, enabled) {
  useEffect(() => {
    if (!enabled) return undefined
    const h = (e) => {
      const t = e.target
      if (t instanceof Element && t.closest('input, textarea, select, [contenteditable="true"]')) return
      if (document.querySelector('.cr-overlay, .cr-full:not(.cr-vb), .cr-vb.is-draft')) return
      if (e.altKey || e.ctrlKey || e.metaKey) return
      if (e.key === 'PageDown' || e.key === 'ArrowRight') { e.preventDefault(); go(1) }
      if (e.key === 'PageUp' || e.key === 'ArrowLeft') { e.preventDefault(); go(-1) }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [go, enabled])
}

// ── Iskolai firkák: szívecskék, papírrepülők, krikszkrakszok + évszakos részecskék ──
const DOODLES = [
  { k: 'heart', x: 6, y: 22, s: 34, d: 0 }, { k: 'plane', x: -8, y: 30, s: 64, d: 1.5 }, { k: 'scribble', x: 86, y: 18, s: 70, d: 0.4 },
  { k: 'star', x: 74, y: 34, s: 30, d: 2.2 }, { k: 'heart', x: 92, y: 44, s: 26, d: 3.1 }, { k: 'swirl', x: 14, y: 46, s: 52, d: 1.1 },
  { k: 'plane', x: -8, y: 12, s: 48, d: 6.5 }, { k: 'heart', x: 48, y: 14, s: 22, d: 4.2 }, { k: 'abc', x: 30, y: 30, s: 60, d: 2.8 },
]
function Doodle({ k }) {
  const p = { fill: 'none', stroke: INK, strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' }
  if (k === 'heart') return <svg viewBox="0 0 40 40"><path d="M20 34C8 25 4 18 6 12c2-6 10-7 14 0 4-7 12-6 14 0 2 6-2 13-14 22z" fill="#F4AFC4" {...p} /></svg>
  if (k === 'plane') return <svg viewBox="0 0 64 40"><path d="M2 20L60 4 40 36 30 24z" fill="#fff" {...p} /><path d="M60 4L30 24l-4 12 4-12" {...p} /></svg>
  if (k === 'scribble') return <svg viewBox="0 0 70 30"><path d="M4 18c6-12 10 10 16 0s10 10 16 0 10 10 16 0 8 8 14 2" {...p} /></svg>
  if (k === 'star') return <svg viewBox="0 0 40 40"><path d="M20 4l4.6 10 10.9 1.2-8.2 7.4 2.4 10.8L20 28l-9.7 5.4 2.4-10.8-8.2-7.4 10.9-1.2z" fill="#FBE7A1" {...p} /></svg>
  if (k === 'swirl') return <svg viewBox="0 0 50 50"><path d="M25 25c0-3 4-3 4 0s-5 7-9 3-1-12 6-12 12 7 10 14-11 12-18 8" {...p} /></svg>
  return <svg viewBox="0 0 60 40"><text x="4" y="30" fontFamily="'Comic Sans MS', cursive" fontSize="26" fontWeight="700" fill={INK}>abc</text><path d="M4 36q26 6 52-2" {...p} /></svg>
}
const PARTICLE = { winter: '❄', spring: '✿', summer: '☀', autumn: '🍂' }
export function Doodles({ season, count = 14 }) {
  const still = useReducedMotion()
  const bits = useMemo(() => Array.from({ length: count }, (_, i) => ({ x: (i * 41 + 7) % 100, d: (i * 0.73) % 9, t: 9 + (i % 5) * 2.4, s: 14 + (i * 5) % 14 })), [count])
  return (
    <div className={`cr-doodles is-${season}${still ? ' is-still' : ''}`} aria-hidden="true">
      {DOODLES.map((d, i) => (
        <span key={i} className={`cr-doodle k-${d.k}`} style={{ left: `${d.x}%`, top: `${d.y}%`, width: d.s, animationDelay: `${d.d}s` }}><Doodle k={d.k} /></span>
      ))}
      {bits.map((b, i) => (
        <span key={`p${i}`} className="cr-fall" style={{ left: `${b.x}%`, fontSize: b.s, animationDelay: `${b.d}s`, animationDuration: `${b.t}s` }}>{PARTICLE[season]}</span>
      ))}
    </div>
  )
}

// ── Egy kisgyerek (avatar) a sorban: kézfogás, évszakos játék, jelenlét ──
function Kid({ st, name, i, n, season, absent, onToggle, linkNext }) {
  const role = i % 3
  return (
    <div className={`cr-kid r-${role}${i % 2 ? ' is-odd' : ''}${absent ? ' is-absent' : ''}`} style={{ '--i': i }}>
      <button type="button" className="cr-kid__btn" onClick={onToggle} aria-pressed={!absent} aria-label={`${name} – ${absent ? 'absent, tap to mark present' : 'present, tap to mark absent'}`}>
        <span className="cr-kid__body">
          <Avatar a={st.avatar} />
          {absent && <span className="cr-kid__zzz" aria-hidden>Zzz</span>}
          {!absent && season === 'winter' && role === 0 && i < n - 1 && <span className="cr-kid__snow" aria-hidden />}
          {!absent && season === 'spring' && role !== 1 && <span className="cr-kid__flower" aria-hidden><svg viewBox="0 0 30 40"><path d="M15 38V18" stroke="#3C9460" strokeWidth="2.4" strokeLinecap="round" /><path d="M15 30c-6-1-8-5-8-8 4 0 7 3 8 8z" fill="#BFD8C2" stroke={INK} strokeWidth="1.6" /><path d="M8 8c2 4 4 6 7 10 3-4 5-6 7-10-2 2-4 3-7 0-3 3-5 2-7 0z" fill="#F4AFC4" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" /></svg></span>}
          {!absent && season === 'summer' && role === 0 && i < n - 1 && <span className="cr-kid__beach" aria-hidden />}
          {!absent && season === 'summer' && role === 2 && <span className="cr-kid__ice" aria-hidden><svg viewBox="0 0 24 40"><path d="M6 16l6 22 6-22z" fill="#F6D2B5" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" /><circle cx="12" cy="12" r="7" fill="#F4AFC4" stroke={INK} strokeWidth="1.6" /></svg></span>}
          {!absent && season === 'autumn' && i % 2 === 0 && i < n - 1 && <span className={`cr-kid__psst b-${(i / 2) % 3}`} aria-hidden>{['psst…', 'no way!', 'did you hear?'][(i / 2) % 3]}</span>}
        </span>
        <span className="cr-kid__name">{name}</span>
      </button>
      {linkNext && <span className="cr-kid__hand" aria-hidden />}
    </div>
  )
}

// a teljes osztály egy (nagy létszámnál két) sorban, kézen fogva
export function KidsRow({ students, absentOf, onToggle, season }) {
  const [vw, setVw] = useState(() => (typeof window !== 'undefined' ? window.innerWidth : 1280))
  useEffect(() => { const f = () => setVw(window.innerWidth); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f) }, [])
  const minW = vw < 700 ? 64 : 84
  const perRow = Math.max(3, Math.floor((vw - 48) / (minW + 10)))
  const rowsN = Math.ceil(students.length / perRow) || 1
  const per = Math.ceil(students.length / rowsN)
  const rows = Array.from({ length: rowsN }, (_, r) => students.slice(r * per, (r + 1) * per))
  const w = Math.min(vw < 700 ? 96 : 132, Math.floor((vw - 48) / per) - 10)
  return (
    <div className={`cr-kids is-${season}`} style={{ '--kw': `${w}px` }}>
      {rows.map((row, r) => (
        <div key={r} className={`cr-kids__row${r % 2 ? ' is-back' : ''}`}>
          {row.map((st, k) => {
            const i = r * per + k
            const next = row[k + 1]
            return (
              <Kid key={st.id} st={st} name={pickName(st, students)} i={i} n={students.length} season={season}
                absent={absentOf(st.id)} onToggle={() => onToggle(st.id)} linkNext={Boolean(next) && !absentOf(st.id) && !absentOf(next.id)} />
            )
          })}
        </div>
      ))}
    </div>
  )
}

// a tanév hányadik órája – ugyanúgy számolva, mint a tanmenet (Syllabus) sorszáma; tanévkezdet nélkül nem mutatjuk
export function lessonNumber(doc, key) {
  if (!key || !doc?.calendar?.start) return null
  const n = yearLessons(doc).indexOf(key) + 1
  return n || null
}

const SEASON_HELLO = { winter: 'Stay warm and have fun!', spring: 'Spring is in the air!', summer: 'Sunny hello!', autumn: 'Cosy autumn hello!' }

// ── Köszöntő képernyő ──
export function Welcome({ label, doc, dateText, lessonNo, absentOf, onToggle }) {
  const season = seasonOf()
  const here = doc.students.filter((s) => !absentOf(s.id)).length
  return (
    <div className={`cr-welcome is-${season}`}>
      <Doodles season={season} />
      <header className="cr-welcome__head">
        <motion.h1 initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15, type: 'spring', stiffness: 160, damping: 16 }}>Hello, {label}!</motion.h1>
        <motion.p initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
          <span>{dateText}</span>{lessonNo && <><i aria-hidden>·</i><span>Lesson {lessonNo}</span></>}
        </motion.p>
        <small className="cr-welcome__hello">{SEASON_HELLO[season]}</small>
      </header>
      <KidsRow students={doc.students} absentOf={absentOf} onToggle={onToggle} season={season} />
      <p className="cr-welcome__count" role="status"><b>{here}</b> here{doc.students.length - here > 0 && <> · <b>{doc.students.length - here}</b> absent</>} <small>Tap a name to mark who is missing</small></p>
      <div className={`cr-ground is-${season}`} aria-hidden="true" />
    </div>
  )
}

// ── Osztályválasztó (tanári belépés után) ──
function useRosters(classes, currentId, currentDoc) {
  const [map, setMap] = useState({})
  useEffect(() => {
    let live = true
    classes.filter((c) => c.id !== currentId).forEach((c) => {
      fetch(`/api/classroom/${c.id}?lite=1`, { credentials: 'same-origin', cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => { if (live && d?.doc?.students) setMap((m) => ({ ...m, [c.id]: d.doc.students.map((s) => ({ id: s.id, avatar: s.avatar, first: s.first, nick: s.nick, last: s.last })) })) })
        .catch(() => {})
    })
    return () => { live = false }
  }, [classes.map((c) => c.id).join(','), currentId]) // eslint-disable-line react-hooks/exhaustive-deps
  return { ...map, ...(currentDoc ? { [currentId]: currentDoc.students } : {}) }
}

const themeOfClass = (c) => (c.area === 'language-9b' ? 'pisa' : c.area === 'language-9d' ? 'ball' : 'hands')

function PisaTower() {
  return (
    <svg viewBox="0 0 60 150" className="cr-cpick__tower" aria-hidden="true">
      <g fill="#FFFDF8" stroke={INK} strokeWidth="2.2" strokeLinejoin="round">
        <path d="M12 148V34h36v114z" />
        <path d="M8 34h44M9 52h42M9 70h42M9 88h42M9 106h42M9 124h42" />
        <path d="M17 18h26v16H17z" /><path d="M22 18v-6h16v6" />
        <path d="M19 42v6M30 42v6M41 42v6M19 60v6M30 60v6M41 60v6M19 78v6M30 78v6M41 78v6M19 96v6M30 96v6M41 96v6M19 114v6M30 114v6M41 114v6" opacity=".5" />
        <path d="M24 148v-10a6 6 0 0 1 12 0v10" />
      </g>
    </svg>
  )
}

// 9B: a diákok két oldalról, két sorban, egymásnak feszülve támasztják a tornyot
function pisaPos(n) {
  const nl = Math.ceil(n / 2)
  return Array.from({ length: n }, (_, k) => {
    const left = k < nl, j = left ? k : k - nl, side = left ? nl : n - nl
    const row = j % 2, col = Math.floor(j / 2)
    const gap = Math.min(11, 40 / Math.max(1, Math.ceil(side / 2)))
    const dx = 9.5 + col * gap + row * gap * 0.5
    return { x: left ? 50 - dx : 50 + dx, b: row ? 30 : 0, row, left, near: col === 0 }
  })
}
// 9D: cikcakkban állnak a pályán, a labda gyerekről gyerekre jár, a végén kosárra dobnak
function ballPos(n) {
  return Array.from({ length: n }, (_, k) => {
    const row = k % 2
    return { x: 5 + (n <= 1 ? 0 : (k / (n - 1)) * 78), b: row ? 70 : 4, row }
  })
}
const RIM_X = 'calc(97% - 45px)' // a gyűrű közepe (lásd .cr-cpick__hoop)
const BALL = <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#F6A05A" stroke={INK} strokeWidth="1.8" /><path d="M2 12h20M12 2v20M5 5c4 4 4 10 0 14M19 5c-4 4-4 10 0 14" fill="none" stroke={INK} strokeWidth="1.3" /></svg>

function ClassCard({ c, students, onPick, onEdit, i }) {
  const [chosen, setChosen] = useState(false)
  const theme = themeOfClass(c)
  const still = useReducedMotion()
  const kids = (students || []).slice(0, 22)
  const n = kids.length
  const pos = theme === 'pisa' ? pisaPos(n) : theme === 'ball' ? ballPos(n) : pisaPos(n)
  // labda: passz ívben a következő gyerekhez, a végén dobás a gyűrűbe
  const seg = 0.42, T = (2 * n + 4) * seg
  let frames = ''
  if (theme === 'ball' && n > 1) {
    const pts = []
    pos.forEach((q, k) => {
      pts.push([`${q.x}%`, q.b + 44])
      const r = pos[k + 1]
      if (r) pts.push([`${(q.x + r.x) / 2}%`, Math.max(q.b, r.b) + 70])
    })
    // dobás: magas ív → a gyűrű fölé → át a gyűrűn → le a hálón át
    const last = pos[n - 1]
    pts.push([`calc(${(last.x + 97) / 2}% - 20px)`, 250], [RIM_X, 200], [RIM_X, 178], [RIM_X, 140])
    frames = pts.map(([x, y], k) => `${((k / (pts.length + 1)) * 100).toFixed(2)}%{left:${x};bottom:${y}px;opacity:1}`).join('') + `99%{left:${RIM_X};bottom:96px;opacity:0}100%{left:${RIM_X};bottom:96px;opacity:0}`
  }
  return (
    <span className="cr-cpick__cell">
    <motion.button type="button" className={`cr-cpick__card t-${theme}${chosen ? ' is-chosen' : ''}`}
      onClick={() => { if (chosen) return; setChosen(true); setTimeout(() => onPick(c.id), still ? 0 : 650) }}
      initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 + i * 0.12, type: 'spring', stiffness: 150, damping: 16 }}
      whileHover={{ y: -6 }} whileTap={{ scale: 0.98 }} aria-label={`Open ${c.label}`}>
      <span className={`cr-cpick__flag f-${theme}`} aria-hidden />
      <span className="cr-cpick__scene" style={{ '--n': n, '--T': `${T}s`, '--seg': `${seg}s` }}>
        {theme === 'ball' && <span className="cr-cpick__court" aria-hidden><span className="cr-cpick__hoop"><i /></span></span>}
        {theme === 'pisa' && <span className="cr-cpick__towerwrap"><PisaTower /></span>}
        {kids.map((st, k) => (
          <span key={st.id} className={`cr-cpick__kid${pos[k].left ? ' is-l' : ' is-r'}${pos[k].row ? ' is-back' : ''}${pos[k].near ? ' is-near' : ''}`} style={{ '--k': k, left: `${pos[k].x}%`, bottom: pos[k].b }}>
            <span className="cr-cpick__kidin"><Avatar a={st.avatar} /></span>
          </span>
        ))}
        {frames && (
          <>
            <style>{`@keyframes crPass-${c.id}{${frames}}`}</style>
            <span className="cr-cpick__ball" aria-hidden style={{ left: `${pos[0].x}%`, bottom: pos[0].b + 44, animation: still ? 'none' : `crPass-${c.id} ${T}s ease-in-out infinite` }}>{BALL}</span>
          </>
        )}
      </span>
      <b className="cr-cpick__name">{c.label}</b>
      <small className="cr-cpick__meta">{students ? `${students.length} students` : 'Loading…'}</small>
    </motion.button>
    {onEdit && <button type="button" className="cr-cpick__edit" onClick={() => onEdit(c.id)} aria-label={`Edit ${c.label} – class details, timetable, students`}>✎ Edit class</button>}
    </span>
  )
}

export function ClassPicker({ classes, currentId, currentDoc, dateText, onPick, onAdd, onEdit }) {
  const season = seasonOf()
  const rosters = useRosters(classes, currentId, currentDoc)
  return (
    <div className={`cr-cpick is-${season}`}>
      <Doodles season={season} count={6} />
      <header className="cr-cpick__head">
        <motion.h1 initial={{ y: -16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}>Good to see you!</motion.h1>
        <p>{dateText} · Which class are we teaching?</p>
      </header>
      <div className="cr-cpick__grid">
        {classes.map((c, i) => <ClassCard key={c.id} c={c} i={i} students={rosters[c.id]} onPick={onPick} onEdit={onEdit} />)}
      </div>
      {onAdd && <button type="button" className="cr-cpick__add" onClick={onAdd}>＋ Add a class</button>}
      <div className={`cr-ground is-${season}`} aria-hidden="true" />
    </div>
  )
}

// ── Papírrepülős átmenet (Pontjaink ⇄ Mai óra) ──
export function PlaneFly({ back = false, onDone }) {
  return (
    <div className={`cr-planefly${back ? ' is-back' : ''}`} aria-hidden="true" onAnimationEnd={(e) => { if (e.target === e.currentTarget) onDone() }}>
      <svg className="cr-planefly__trail" viewBox="0 0 1000 600" preserveAspectRatio="none"><path d="M-40 560C220 520 300 300 520 320S820 120 1060 40" /></svg>
      <span className="cr-planefly__plane"><svg viewBox="0 0 64 40"><path d="M2 20L60 4 40 36 30 24z" fill="#fff" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" /><path d="M60 4L30 24l-4 12 4-12" fill="none" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" /></svg></span>
    </div>
  )
}
