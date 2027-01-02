import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { FullScreen, Sheet, usePhone } from './ui.jsx'
import LessonCalendar from './lessoncal.jsx'
import { currentUnit } from './teamscore.jsx'
import { QuizBuilder } from './quizbuilder.jsx'
import { PlanCopy } from './plancopy.jsx'
import { KretaSheet } from './kreta.jsx'
import { GameSave } from './gamesave.jsx'
import { Art } from './art.jsx'
import { getPlan, isShortDay, previousHomework, ROLE_LABELS, lessonLength, lessonStart, newItem, periodOfTime, splitKey, withSkeleton } from './model.js'

// a munkaforma röviden a cetli részletek-gombján
const ORG_SHORT = { frontal: 'Frontal', individual: 'Individual', pairs: 'Pairs', groups: 'Groups' }
import { itemFromMethod, lessonCode, MethodBank, readyGame } from './methodbank.jsx'
import { useBook } from './syllabus.jsx'
import { BankIcon, BankSheet } from './bank.jsx'
import { PasteIcon, PlanPaste } from './planpasteui.jsx'
import { gameArt } from './games.jsx'
import { AnswersSheet, hasAnswers } from './answers.jsx'
import { NoteMedia } from './plan.jsx'
import { FocusSheet, focusLabel, focusSkills, insightFor } from './insight.jsx'
import { DID_YOU_KNOW } from './didyouknow.js'
import { autoPick, IdiomPic, IdiomScreen, setLesson, useIdioms } from './idiom.jsx'
import { CLASS_LANG, LANG_CATS, langById } from './classlang.js'
import { unitOn } from './quizlet.js'
import { lessonCodes, PrepSheet } from './prep.jsx'
import { BoardLayer, useBoardScale, VW } from './board.jsx'
import './vision.css'
import './board.css'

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

function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 15000); return () => clearInterval(id) }, [])
  return now
}

export function VisionBoard({ doc, update, lessonKey, onClose, onRunGame, cls = null, onPickLesson = null, pickedOther = false, onEditChange = null, onEditStep = null }) {
  const [calOpen, setCalOpen] = useState(false)
  const now = useNow()
  const bg = doc.vision?.bg || 'cork'
  const setBg = (id) => update((d) => ({ ...d, vision: { ...(d.vision || {}), bg: id } }))
  const nstyle = doc.vision?.note || 'postit'
  const still = useReducedMotion()
  const setNote = (id) => update((d) => ({ ...d, vision: { ...(d.vision || {}), note: id } }))
  const [pick, setPick] = useState(false)
  const book = useBook()
  const [edit, setEditRaw] = useState(false)
  // vetítésre váltáskor kis varázslat: a vázlatból csillámokkal színesedik ki a tábla
  const [magic, setMagic] = useState(0)
  const [tool, setTool] = useState(null) // óratervezői panel: paste | prep | bank | ideas
  const setPlan = (fn) => update((d) => ({ ...d, plans: { ...(d.plans || {}), [lessonKey]: withSkeleton(fn(withSkeleton(getPlan(d, lessonKey)))) } }))
  const addToPlan = (it) => setPlan((p) => {
    const its = [...p.items]
    const at = ['homework', 'reflection'].map((r) => its.findIndex((x) => x.role === r)).find((x) => x >= 0)
    its.splice(at ?? its.length, 0, it)
    return { ...p, items: its }
  })
  const setEdit = (v) => { if (!v && edit && !still) setMagic(Date.now()); setEditRaw(v); onEditChange?.(v) }
  const mainRef = useRef(null)
  const scale = useBoardScale(mainRef)
  const { date, time } = splitKey(lessonKey || '')
  const day = date ? new Date(`${date}T12:00:00`) : now
  const dateText = day.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const plan = lessonKey ? getPlan(doc, lessonKey) : { items: [] }
  // a házi és az extra feladat nem a táblán van (a házi szerkesztéskor külön sávban), a házi ellenőrzése csak ha volt házi
  const prevHw = lessonKey ? previousHomework(doc, lessonKey) : null
  const items = plan.items.filter((it) => !it.moved && !(it.tags || []).includes('homework') && it.role !== 'homework' && it.role !== 'extra' && !(it.role === 'hwreview' && !prevHw && !it.forced))
  const homework = plan.items.filter((it) => !it.moved && (it.role === 'homework' || (it.tags || []).includes('homework')))
  const titleOf = (it, i) => (it.aim || '').trim() || (it.role === 'hwreview' ? (prevHw?.items.map((h) => h.aim).filter(Boolean).join(' · ') || 'Homework review') : ROLE_LABELS[it.role]) || `Task ${i + 1}`
  const setAim = (id, aim) => update((d) => { const p = getPlan(d, lessonKey); return { ...d, plans: { ...(d.plans || {}), [lessonKey]: { ...p, items: withSkeleton(p).items.map((x) => (x.id === id ? { ...x, aim } : x)) } } } })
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
  // tryOut: tervezés közben kipróbálás – gyakorló kör, pont nélkül
  const play = (it, tryOut = false) => {
    if (it.game && it.game.tool !== 'quiz') return onRunGame?.({ game: it.game, key: lessonKey, itemId: it.id, tryOut })
    const g = readyGame({ id: it.mb })
    if (g) onRunGame?.({ game: { tool: g.tool, mode: g.mode || null, label: g.label, state: null }, key: lessonKey, itemId: it.id, tryOut })
  }
  const [answers, setAnswers] = useState(null)
  const canPlay = (it) => Boolean((it.game && it.game.tool !== 'quiz') || readyGame({ id: it.mb }))
  // egy cetli belseje – ugyanaz az ösvényen és a szabadon rendezhető board-on
  const noteInner = (it, i, { edit: ed = false, text = null }) => (<>
    <span className="cr-vb__pin" aria-hidden />
    <span className="cr-vb__num" aria-label={`Step ${i + 1}`}>{i + 1}{i === cur && <em>Now</em>}</span>
    <AnimatePresence>{it.done && <motion.span key="stamp" className="cr-vb__stamp" aria-hidden initial={still ? false : { scale: 2.6, opacity: 0, rotate: -30 }} animate={{ scale: 1, opacity: 1, rotate: -12 }} exit={{ scale: 0.4, opacity: 0 }} transition={{ type: 'spring', stiffness: 320, damping: 16 }}>Done!</motion.span>}</AnimatePresence>
    <button type="button" className="cr-vb__tick" onPointerDown={(e) => e.stopPropagation()} onClick={() => toggle(it)} aria-label={it.done ? 'Mark as not done' : 'Mark as done'}>{it.done ? '✓' : ''}</button>
    <button type="button" className="cr-vb__body" onClick={ed ? undefined : () => play(it)} disabled={!ed && !canPlay(it)} tabIndex={ed ? -1 : undefined}>
      {text || <b>{titleOf(it, i)}</b>}
      {canPlay(it) && !ed && <span className="cr-vb__play"><Art name={it.game ? gameArt(it.game.tool, it.game.mode) : readyGame({ id: it.mb }).art} className="cr-art cr-art--xs" />▶ Play</span>}
      {fit[i] === 'out' && <em>won’t fit</em>}
    </button>
    {ed && (
      <span className="cr-vb__gamebar" onPointerDown={(e) => e.stopPropagation()}>
        {onEditStep && (
          <button type="button" className="cr-vb__play cr-vb__det" onClick={() => onEditStep(it.id)} title="Step details – minutes, work form, files and links, title">
            {Number(it.minutes) > 0 ? `${it.minutes} min` : 'Details'}
            {ORG_SHORT[it.org] && <small>· {ORG_SHORT[it.org]}</small>}
            {it.resources?.length > 0 && <small>· <Art name="clip" className="cr-art cr-art--xs" />{it.resources.length}</small>}
          </button>
        )}
        {canPlay(it) && <button type="button" className="cr-vb__play" onClick={() => play(it, true)} title="Try the game – a practice run, no points"><Art name={it.game ? gameArt(it.game.tool, it.game.mode) : readyGame({ id: it.mb }).art} className="cr-art cr-art--xs" />▶ Try</button>}
        {canPlay(it) && it.game?.state && hasAnswers(it.game) && <button type="button" className="cr-vb__play cr-vb__ans" onClick={() => setAnswers(it)} title="The fixed content of this game with the answers">Answers</button>}
      </span>
    )}
    {!ed && it.resources?.length > 0 && <NoteMedia resources={it.resources} cls={cls} />}
  </>)
  const board = lessonKey ? doc.vision?.boards?.[lessonKey] : null
  // telefonon a szabad tábla túl apró lenne: ott marad az ösvény (a tervezőgombok szerkesztéskor ott is elérhetők)
  const phone = usePhone()
  const laid = Boolean(board?.layout) && !phone
  const renderNote = (pid, ctx) => {
    const i = items.findIndex((x) => x.id === pid)
    if (i < 0) return null
    return <div className={`cr-vb__note cr-bd__noteinner is-${fit[i]}${i === cur ? ' is-now' : ''}`} style={{ '--note': `var(--note-c, ${NOTE[i % NOTE.length]})`, '--tilt': `${nstyle === 'bubble' ? 0 : TILT[i % 6]}deg` }}>{noteInner(items[i], i, ctx)}</div>
  }
  // első szerkesztéskor az ösvény cetlijei a mostani helyükön „felragadnak” a board-ra (onnantól szabadon mozgathatók)
  const startEdit = () => {
    setPick(false)
    if (!laid && !phone && mainRef.current) {
      const m = mainRef.current.getBoundingClientRect()
      const sc = m.width / VW
      const notes = {}
      mainRef.current.querySelectorAll('.cr-vb__path > .cr-vb__note').forEach((li, k) => {
        const r = li.getBoundingClientRect()
        if (items[k]) notes[items[k].id] = { x: Math.round((r.left - m.left) / sc), y: Math.round((r.top - m.top) / sc) + 20, w: Math.round(r.width / sc), h: Math.round(r.height / sc), c: NOTE[k % NOTE.length] }
      })
      update((d) => { const cur0 = d.vision?.boards?.[lessonKey] || {}; return { ...d, vision: { ...(d.vision || {}), boards: { ...(d.vision?.boards || {}), [lessonKey]: { ...cur0, layout: true, notes: { ...notes, ...(cur0.notes || {}) } } } } } })
    }
    setEdit(true)
  }
  const period = time ? periodOfTime(time) : -1
  // a fő sor az óra címe: a terv címe, különben a tankönyvi lecke, különben a unit
  const code = lessonKey ? lessonCode(doc, lessonKey) : null
  const sec = code ? book?.units?.flatMap((u) => u.sections || []).find((x) => x.code === code) : null
  const unitName = lessonKey ? unitOn(doc, lessonKey.slice(0, 10))?.name : null
  const lessonTitle = (plan.title || '').trim() || (sec ? `${sec.code} ${sec.skill} – ${sec.title}` : '') || unitName || 'Today’s lesson'
  return (
    <FullScreen color="#2A2350" onClose={onClose} className={`cr-vb is-${bg} is-${season(day)} n-${nstyle}${LIGHT.has(bg) || edit ? ' is-light' : ''}${edit ? ' is-draft' : ''}${magic ? ' is-magic' : ''}${onPickLesson ? ' in-flow' : ''}`}>
      <div className="cr-vb__deco" aria-hidden />
      <header className="cr-vb__head">
        <div className="cr-vb__titles">
          {onPickLesson && pickedOther && <button type="button" className="cr-vb__today" onClick={() => onPickLesson(null)}>↩ Back to the current lesson</button>}
          <h2 className="cr-vb__title">{lessonTitle}</h2>
          <div className="cr-vb__meta">{onPickLesson ? (
            <span className="cr-vb__datewrap">
              <button type="button" className="cr-vb__datebtn" onClick={() => setCalOpen((o) => !o)} aria-expanded={calOpen} title="Pick another lesson – plan ahead or look back"><Art name="calendar" className="cr-art" />{dateText}<span aria-hidden>▾</span></button>
              {calOpen && <LessonCalendar doc={doc} value={lessonKey} onPick={(k) => { onPickLesson(k); setCalOpen(false) }} onClose={() => setCalOpen(false)} />}
            </span>
          ) : <span>{dateText}</span>}{start != null && <><i aria-hidden>·</i><span>{period >= 0 ? `Lesson ${period}` : 'Lesson'}</span><i aria-hidden>·</i><span>{hhmm(start)}–{hhmm(end)}</span></>}</div>
        </div>
        <p className="cr-vb__clock">{now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</p>
      </header>
      {edit && lessonKey && homework.length > 0 && (
        <div className="cr-vb__hw" aria-label="Next homework">
          {homework.map((h, k) => (
            <label key={h.id} className="cr-vb__hwrow">
              <span className="cr-vb__hwlbl"><Art name="homework" className="cr-art cr-art--xs" />Next homework{homework.length > 1 ? ` ${k + 1}` : ''}</span>
              <input key={h.aim || ''} defaultValue={h.aim || ''} placeholder="Title, e.g. WB p. 42, ex. 3–4" aria-label={`Next homework${homework.length > 1 ? ` ${k + 1}` : ''} title`}
                onBlur={(e) => { const v = e.target.value.trim(); if (v !== (h.aim || '')) setAim(h.id, v) }} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }} />
              {onEditStep && <button type="button" className="cr-vb__play cr-vb__det" onClick={() => onEditStep(h.id)} title="Homework details – minutes, files and links">{Number(h.minutes) > 0 ? `${h.minutes} min` : 'Details'}{h.resources?.length > 0 && <small>· <Art name="clip" className="cr-art cr-art--xs" />{h.resources.length}</small>}</button>}
            </label>
          ))}
        </div>
      )}
      {start != null && (
        <div className="cr-vb__time">
          <span>{hhmm(start)}</span>
          <div className="cr-vb__bar">
            <i style={{ width: `${live ? ((nowMin - start) / len) * 100 : isToday && nowMin > end ? 100 : 0}%` }} />
            {live && <b style={{ left: `${((nowMin - start) / len) * 100}%` }}>now</b>}
          </div>
          <span>{hhmm(end)}</span>
          {edit && date
            ? <button type="button" className={`cr-vb__short${isShortDay(doc, date) ? ' is-on' : ''}`} aria-pressed={isShortDay(doc, date)} title="Shortened day – 35-minute lessons for every class on this day"
                onClick={() => update((d) => ({ ...d, shortDays: isShortDay(d, date) ? (d.shortDays || []).filter((x) => x !== date) : [...new Set([...(d.shortDays || []), date])] }))}>
                <span className="cr-vb__switch" aria-hidden /><span className="cr-vb__shortlbl">Shortened day · </span>{len} min
              </button>
            : <em className={live && left <= 5 ? 'is-hurry' : ''}>{live ? `${left} min left` : isToday && nowMin > end ? 'Finished' : `${len} min`}</em>}
        </div>
      )}
      <div className={`cr-vb__main${edit ? ' is-editing' : ''}`} ref={mainRef}>
      {lessonKey && !phone && <BoardLayer doc={doc} update={update} lessonKey={lessonKey} edit={edit} setEdit={setEdit} scale={scale} planItems={items} renderNote={renderNote} />}
      {laid ? null : items.length ? (
        <ol className="cr-vb__path">
          <PathArrows n={items.length} still={still} />
          {items.map((it, i) => (
            <motion.li key={it.id} className={`cr-vb__note is-${fit[i]}${i === cur ? ' is-now' : ''}`} style={{ '--note': NOTE[i % NOTE.length] }}
              initial={still ? false : { y: -160, rotate: (i % 2 ? 18 : -18), scale: 1.25, opacity: 0 }} animate={{ y: 0, rotate: nstyle === 'bubble' ? 0 : TILT[i % 6], scale: i === cur ? 1.08 : 1, opacity: 1 }} transition={{ delay: 0.15 + i * 0.13, type: 'spring', stiffness: 170, damping: 14 }}>
              {noteInner(it, i, { edit })}
            </motion.li>
          ))}
        </ol>
      ) : <p className="cr-vb__empty">No plan for this lesson yet.</p>}
      <Shelf doc={doc} update={update} lessonKey={lessonKey} day={day} still={still} codes={lessonKey ? lessonCodes(doc, lessonKey) : []} />
      </div>
      {lessonKey && edit && (
        <nav className="cr-vb__rail" aria-label="Lesson planning">
          <button type="button" onClick={() => setTool('paste')} aria-label="Import a lesson plan" title="Import – paste a lesson plan, a warmer or a homework text (e.g. from Claude)"><PasteIcon className="cr-vb__railic" /></button>
          <button type="button" onClick={() => setTool('prep')} aria-label="Lesson prep" title="Lesson prep – the lesson’s words, typical mistakes, book search"><Art name="prep" className="cr-art" /></button>
          <button type="button" onClick={() => setTool('bank')} aria-label="Task bank" title="Task bank – pull in a task that did not fit into an earlier lesson"><BankIcon className="cr-vb__railic" />{(doc.bank || []).length > 0 && <i>{doc.bank.length}</i>}</button>
          <button type="button" onClick={() => setTool('ideas')} aria-label="Ideas" title="Ideas – warmers, fillers, review games and coolers"><Art name="brain" className="cr-art" /></button>
          {insightFor(doc, lessonKey)?.brief && <button type="button" onClick={() => setTool('focus')} aria-label="Class focus" title={`Class focus – what this group needs in this unit${focusSkills(doc, lessonKey).length ? `: ${focusLabel(focusSkills(doc, lessonKey))}` : ''}`}><Art name="bulb" className="cr-art" /></button>}
          <i className="cr-vb__railsep" aria-hidden />
          <button type="button" onClick={() => setTool('quiz')} aria-label="Quiz builder" title="Quiz builder – a vocabulary or grammar quiz in versions A and B"><Art name="quiz" className="cr-art" /></button>
          <button type="button" onClick={() => setTool('copy')} aria-label="Copy plan" title="Copy this plan to another lesson or class"><Art name="copy" className="cr-art" /></button>
          {cls && <button type="button" onClick={() => setTool('kreta')} aria-label="E-Kréta" title="E-Kréta – copy the lesson text, download files"><Art name="writing" className="cr-art" /></button>}
          <button type="button" className="is-add" onClick={() => addToPlan(newItem())} aria-label="New step" title="New step at the end of the lesson"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg></button>
        </nav>
      )}
      {tool === 'paste' && (
        <Sheet title="Import a lesson plan" onClose={() => setTool(null)} wide>
          <PlanPaste plan={withSkeleton(getPlan(doc, lessonKey))} length={lessonLength(doc, lessonKey)} onApply={(fn) => { setPlan(fn); setTool(null) }} onClose={() => setTool(null)} />
        </Sheet>
      )}
      {tool === 'quiz' && (
        <GameSave doc={doc} update={update} lessonKey={lessonKey} itemId={null} saved={null} tool="quiz" label={(m, st) => st.quiz?.name || `${st.kind || 'Vocabulary'} quiz`}>
          <QuizBuilder doc={doc} update={update} lessonKey={lessonKey} unitNow={currentUnit(doc, lessonKey.slice(0, 10), lessonKey)} onClose={() => setTool(null)} />
        </GameSave>
      )}
      {tool === 'copy' && (
        <Sheet title="Copy plan" onClose={() => setTool(null)} wide>
          <PlanCopy cls={cls} plan={withSkeleton(getPlan(doc, lessonKey))} fromKey={lessonKey} doc={doc} update={update} onClose={() => setTool(null)} />
        </Sheet>
      )}
      {tool === 'kreta' && cls && <KretaSheet doc={doc} cls={cls} lessonKey={lessonKey} onClose={() => setTool(null)} />}
      {tool === 'prep' && <PrepSheet doc={doc} update={update} lessonKey={lessonKey} onClose={() => setTool(null)} />}
      {tool === 'bank' && <BankSheet doc={doc} update={update} lessonKey={lessonKey} onClose={() => setTool(null)} />}
      {tool === 'focus' && <FocusSheet doc={doc} lessonKey={lessonKey} onClose={() => setTool(null)} onIdeas={() => setTool('ideas')} />}
      {tool === 'ideas' && <MethodBank doc={doc} lessonKey={lessonKey} mode="add" onClose={() => setTool(null)} onPick={(m) => { addToPlan({ ...newItem(), ...itemFromMethod(m) }); setTool(null) }} />}
      {magic > 0 && <Magic key={magic} onDone={() => setMagic(0)} />}
      {answers && <AnswersSheet item={answers} onClose={() => setAnswers(null)} />}
      {lessonKey && (
        <button type="button" role="switch" aria-checked={edit} aria-label="Edit mode" className={`cr-vb__mode${edit ? ' is-edit' : ''}`} onClick={() => (edit ? setEdit(false) : startEdit())}
          title={edit ? 'Switch to Present – the clean version for the projector' : 'Switch to Edit – move and style the notes, add sections, stamps, stickers, marker, washi tape'}>
          <span className="cr-vb__track" aria-hidden><motion.span className="cr-vb__knob" layout transition={{ type: 'spring', stiffness: 520, damping: 30 }}><svg viewBox="0 0 24 24"><path d="M4 20l1-4L16 5l3 3L8 19l-4 1z M14 7l3 3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" /></svg></motion.span></span>
        </button>
      )}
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
  // felfedés előtt csak a kérdés látszik; a nagy nézetben közösen fedjük fel, utána a cetlin már a megoldás is ott van
  const revealed = Boolean(idiom && sel?.id === idiom.id && sel.st === 'shown')
  const flipIdiom = () => setBig(true)
  const another = () => { const n = idioms && autoPick(doc, idioms, unit, lessonKey, idiom?.id); if (n && update) setLesson(update, lessonKey, { id: n.id, st: 'planned' }) }
  const picked = (doc.potw?.ids || []).map((id) => langById[id]).filter(Boolean)
  const theme = LANG_CATS[isoWeek(day) % LANG_CATS.length]
  const week = picked.length ? picked : CLASS_LANG.filter((x) => x.cat === theme).slice(0, 3)
  const fact = DID_YOU_KNOW[`${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`]
  const [big, setBig] = useState(false)
  const enter = (i) => (still ? { initial: false } : { initial: { x: 90, opacity: 0, rotate: 6 }, animate: { x: 0, opacity: 1, rotate: [-1.4, 1, -0.8][i] }, transition: { delay: 0.5 + i * 0.13, type: 'spring', stiffness: 150, damping: 15 } })
  const dayText = day.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })
  return (
    <aside className="cr-vb__shelf">
      <motion.section {...enter(0)} className={`cr-vb__slot is-idiom${idiom ? '' : ' is-empty'}`}>
        <span className="cr-vb__tape p-stars" aria-hidden />
        <header className="cr-vb__slothead"><span className="cr-vb__tile"><Art name="speaking" className="cr-art" /></span><b>Idiom of the day</b>
          {idiom && <button type="button" className="cr-vb__mini" onClick={() => setBig(true)} title="Show it big" aria-label="Show the idiom full screen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg></button>}
        </header>
        {idiom ? (<>
          {idiom.img && <button type="button" className="cr-vb__idpic" onClick={flipIdiom} aria-label={revealed ? 'Show it big' : 'Show it big and reveal the meaning together'}><IdiomPic x={idiom} /></button>}
          <motion.button key={(revealed ? 'b' : 'a') + idiom.id} className="cr-vb__idcard" initial={still ? false : { rotateX: 90 }} animate={{ rotateX: 0 }} transition={{ duration: 0.35 }} type="button" onClick={flipIdiom}>
            <strong>“{idiom.expression}”</strong>
            {revealed
              ? <span className="cr-vb__mean">{idiom.meaning}</span>
              : <span className="cr-vb__hint"><Art name="search" className="cr-art" />What does it mean? Tap to reveal it together.</span>}
          </motion.button>
          {revealed && (idiom.example || idiom.hu) && (
            <div className="cr-vb__more">
              <button type="button" className="cr-vb__chip" aria-expanded={Boolean(open.more)} onClick={() => flip('more')}>{open.more ? 'Less ▴' : 'More ▾'}</button>
              <AnimatePresence initial={false}>
                {open.more && (
                  <motion.div key="more" className="cr-vb__moreb" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }}>
                    {idiom.example && <em className="cr-vb__ex">“{idiom.example}”</em>}
                    {idiom.hu && <span className="cr-vb__hu">{idiom.hu}</span>}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
          {idiomAuto && update && !revealed && (
            <div className="cr-vb__slotfoot">
              {<button type="button" className="cr-vb__chip" onClick={another} title="Suggested for this lesson – show a different one">↻ Another</button>}
            </div>
          )}
        </>) : <small className="cr-vb__soon">Coming soon…</small>}
      </motion.section>
      <motion.section {...enter(1)} className={`cr-vb__slot is-phrase${week.length ? '' : ' is-empty'}`}>
        <span className="cr-vb__tape p-dots" aria-hidden />
        <header className="cr-vb__slothead"><span className="cr-vb__tile"><Art name="chat" className="cr-art" /></span><b>Phrases of the week</b></header>
        {!picked.length && week.length > 0 && <em className="cr-vb__theme">{theme}</em>}
        {week.length ? week.map((x, i) => (
          <motion.button key={x.id + (open[x.id] ? 'b' : 'a')} className={`cr-vb__bubble b-${i % 3}`} initial={still ? false : { scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: still ? 0 : 0.8 + i * 0.12, type: 'spring', stiffness: 260, damping: 18 }} type="button" onClick={() => flip(x.id)}>
            <strong>{x.en}</strong>{open[x.id] && x.hu && <small>{x.hu}</small>}
          </motion.button>
        )) : <small className="cr-vb__soon">Coming soon…</small>}
      </motion.section>
      <motion.section {...enter(2)} className={`cr-vb__slot is-fact${fact ? '' : ' is-empty'}`}>
        <span className="cr-vb__tape p-stripes" aria-hidden />
        <header className="cr-vb__slothead"><span className="cr-vb__tile"><Art name="bulb" className="cr-art" /></span><b>Did you know…?</b><span className="cr-vb__date2">{dayText}</span></header>
        {fact ? <p className="cr-vb__fact">{fact.t}</p> : <small className="cr-vb__soon">Coming soon…</small>}
      </motion.section>
      {big && idiom && <IdiomScreen x={idiom} onClose={() => setBig(false)} onShown={() => { if (update && sel?.st !== 'shown') setLesson(update, lessonKey, { id: idiom.id, st: 'shown' }) }} />}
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

// varázspálca-csillámok a vetítésre váltáskor
const SPARKS = Array.from({ length: 26 }, (_, i) => ({ x: (i * 37 + 11) % 100, y: (i * 53 + 7) % 100, d: (i % 9) * 0.06, s: 14 + (i * 7) % 22 }))
function Magic({ onDone }) {
  return (
    <div className="cr-vb__magic" aria-hidden onAnimationEnd={(e) => { if (e.target === e.currentTarget) onDone() }}>
      {SPARKS.map((p, i) => (
        <svg key={i} viewBox="0 0 24 24" style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.s, height: p.s, animationDelay: `${0.15 + p.d + p.x / 250}s` }}>
          <path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z" fill={['#FFD25A', '#FFFFFF', '#F4AFC4', '#A9C8F0'][i % 4]} />
        </svg>
      ))}
    </div>
  )
}
