import { Art } from './art.jsx'
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import Avatar from './Avatar.jsx'
import { Icon } from './ui.jsx'
import { CARDS_MAX, CARDS_TO_FREEZE, STEPS, JOKER_CAP, CARD_PER_ONE, PRAISE_AT, PRAISE_LABEL, QUIZ_STEPS, fmtSteps, trackFor, lineOf, EXCEL_STEP, CARD_REASONS } from './track.js'
import { STATIONS, MedalIcon, Stamp, cityOf, raceOf } from './trackboard.jsx'
import TrackRules, { RulesButton } from './trackrules.jsx'
import { HoverInfo, TrackHistory } from './trackinfo.jsx'
import { HwIcon, StarMark, SparkIcon, CrownIcon, CardMark, TicketIcon, FreeHwIcon, GameIcon } from './trackicons.jsx'
import { carOf, surfaceOf, carVars } from './levelstyles.js'
import { lessonLabel, splitKey, pickName, sortStudents } from './model.js'

/*
  A tanári oldal órai nézete (új rendszer): diákonként egy sáv – futópálya vagy saját metróvonal –,
  a sor jobb szélén az órai értékelés (a kiválasztott órához könyvelve), ami élőben lépteti az avatart.
  Bal oldalt jelölőnégyzet a tömeges jelöléshez; az avatarra / névre kattintva a diák lapja nyílik.
  Hiányzó diák: a sor szürke, az értékelés nem érhető el.
*/

function NotePop({ title, half = false, init = null, onGive, onClose }) {
  const [note, setNote] = useState(init?.note || '')
  const [v, setV] = useState(half ? 0.5 : init?.v || 1)
  return (
    <form className="cr-lane__pop" onSubmit={(e) => { e.preventDefault(); onGive({ note: note.trim(), v }); onClose() }} onClick={(e) => e.stopPropagation()}>
      <b>{title}</b>
      {init?.note && <small className="cr-lane__popnote">Same note as before – edit it if this one is different</small>}
      <input className="cr-input" autoFocus onFocus={(e) => e.target.select()} maxLength={120} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What for? (optional)"
        onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } }} />
      <span className="cr-lane__popbtns">
        {!half && (
          <span className="cr-ted__seg" role="radiogroup" aria-label="Value">
            {[[0.5, '+½'], [1, '+1']].map(([x, t]) => <button key={x} type="button" role="radio" aria-checked={v === x} className={v === x ? 'is-on' : ''} onClick={() => setV(x)}>{t}</button>)}
          </span>
        )}
        <button type="button" className="cr-btn cr-btn--sm" onClick={onClose}>Cancel</button>
        <button type="submit" className="cr-btn cr-btn--sm cr-btn--primary">Give {half ? '+½' : v === 0.5 ? '+½' : '+1'}</button>
      </span>
    </form>
  )
}

// Amíg teljes képernyős jelenet (vagy kiválósági döntés) látszik, a pálya „visszatartja” a mozgást:
// az avatarok a jelenet bezárása után indulnak, kiemelve – így jól követhető, ki hová lépett.
const Hold = createContext(false)

// Előrelépéskor újraindítható animáció: a lépés után egy ideig 'is-go' (döcögés / futás), a végén ugrás.
function Mover({ pos, metro, children }) {
  const hold = useContext(Hold)
  const prev = useRef(pos)
  const [go, setGo] = useState(0)
  useEffect(() => {
    if (hold) return
    if (pos > prev.current) setGo((n) => n + 1)
    prev.current = pos
  }, [pos, hold])
  useEffect(() => {
    if (!go) return undefined
    const t = setTimeout(() => setGo(0), metro ? 2200 : 1700)
    return () => clearTimeout(t)
  }, [go, metro])
  return <span key={go} className={`cr-lane__mover ${go ? 'is-go' : ''}`}>{children}</span>
}

const Tip = ({ head, lines = [], children, className = '', off = false }) => (off ? <span className={`cr-lane__tipwrap ${className}`}>{children}</span> :
  <HoverInfo hoverOnly className={`cr-lane__tipwrap ${className}`} content={(
    <span className="cr-ltip"><b>{head}</b>{lines.filter(Boolean).map((l, i) => <small key={i}>{l}</small>)}</span>
  )}>{children}</HoverInfo>
)

// A sáv helyzete: célba éréskor előbb végiggurul a célig, aztán az új futam elején tűnik fel (nem hátrafelé).
export function TrackCell({ pct, fin, metro, className, onClick, children }) {
  const [shown, setShown] = useState(pct)
  const [jump, setJump] = useState(false)
  // a szint (kocsiszín / pályaburkolat) csak akkor vált, amikor a diák az új futam elején feltűnik
  const [lv, setLv] = useState(fin)
  const prevFin = useRef(fin)
  const hold = useContext(Hold)
  // kiemelés: a mozgás idejére a sáv és az avatar felragyog
  const [moved, setMoved] = useState(0)
  const prevPct = useRef(pct)
  useEffect(() => {
    if (hold) return undefined
    const changed = fin !== prevFin.current || pct > prevPct.current
    prevPct.current = pct
    if (!changed) return undefined
    setMoved((n) => n + 1)
    const t = setTimeout(() => setMoved(0), fin > prevFin.current ? (metro ? 4200 : 3600) : 2200)
    return () => clearTimeout(t)
  }, [pct, fin, metro, hold])
  useEffect(() => {
    if (hold) return undefined
    if (fin > prevFin.current) {
      prevFin.current = fin
      setJump(false); setShown(100)
      const t = setTimeout(() => {
        setJump(true); setShown(0); setLv(fin)
        requestAnimationFrame(() => requestAnimationFrame(() => { setJump(false); setShown(pct) }))
      }, metro ? 2300 : 1800)
      return () => clearTimeout(t)
    }
    prevFin.current = fin
    setShown(pct); setLv(fin)
    return undefined
  }, [pct, fin, metro, hold])
  const sf = surfaceOf(lv)
  return (
    <div className={`${className} ${jump ? 'is-jump' : ''} ${moved ? 'is-moved' : ''} ${metro ? '' : `is-sf-${sf.id}`}`} style={{ '--p': shown, ...(metro ? carVars(carOf(lv)) : null) }}
      data-level={metro ? carOf(lv).name : sf.name} onClick={onClick}>{children}</div>
  )
}

// board: a kivetíthető tábla – ugyanazok a sávok, jelölések, kijelölés és gombok nélkül (csak nézet)
const NONE = new Set()
export default function TrackLanes({ board = false, hold = false, onQuiz, onFreeHw, doc, map, metro, lesson = '', absentOn = () => false, selected = NONE, onToggle = () => {}, onToggleAll, onOpen, onMark, onClass, onAttendance }) {
  const [pop, setPop] = useState(null) // { sid, kind: 'extra' | 'excel' }
  // az órán utoljára megadott jegyzet (és érték) – a következő diáknál ezzel nyílik az ablak
  const [last, setLast] = useState({})
  const remember = (kind, x) => setLast((m) => ({ ...m, [`${lesson}|${kind}`]: x }))
  const lastOf = (kind) => last[`${lesson}|${kind}`] || null
  const sorted = sortStudents(doc.students)
  // a hiányzók az adott órán a lista aljára kerülnek
  const students = [...sorted.filter((s) => !absentOn(s.id)), ...sorted.filter((s) => absentOn(s.id))]
  const date = splitKey(lesson).date
  const present = students.filter((s) => !absentOn(s.id))
  const allOn = present.length > 0 && present.every((s) => selected.has(s.id))
  const [rules, setRules] = useState(false)
  const lessonName = board ? '' : String(lesson).includes('@') ? lessonLabel(lesson, undefined, doc) : lessonLabel(date)

  return (
    <Hold.Provider value={hold}>
    <section className={`cr-lanes cr-lanes--${metro ? 'metro' : 'run'} ${board ? 'is-board' : ''}`} aria-label={metro ? 'Our line' : 'Our race'}>
      <header className="cr-lanes__head">
        {!board && <label className="cr-lanes__all" title={allOn ? 'Select nobody' : 'Select everyone present'}>
          <input type="checkbox" checked={allOn} onChange={() => onToggleAll(allOn ? [] : present.map((s) => s.id))} aria-label="Select everyone present" />
        </label>}
        {!board && <div className="cr-lanes__title">
          <h3>{metro ? <>Central line <span>· our line</span></> : <>{STEPS}K track <span>· our race</span></>}</h3>
          <small>Marking <b>{lessonName}</b></small>
          <RulesButton className="cr-lanes__rules" onClick={() => setRules(true)} />
        </div>}
        <div className="cr-lanes__scale" aria-hidden="true">
          {Array.from({ length: STEPS + 1 }, (_, i) => (
            <span key={i} style={{ '--x': i / STEPS }} className={i === STEPS ? 'is-end' : ''}>
              {i === 0 ? (metro ? STATIONS[0] : 'Start') : i === STEPS ? (metro ? STATIONS[STEPS] : 'Finish') : i % 5 === 0 ? i : ''}
            </span>
          ))}
        </div>
        {false && <div className="cr-lanes__cols">
          <Tip head="Homework" lines={['Done +½ · flawless +1 · missing: just counted, no points taken']}><HwIcon /></Tip>
          <Tip head="Classwork · +1" lines={['One per lesson, not with a yellow card']}><StarMark /></Tip>
          <Tip head="Extra work joker · +½ / +1" lines={[`More than one per lesson is fine · max ${JOKER_CAP} per run`]}><SparkIcon /></Tip>
          <Tip head={`Excellence · +${fmtSteps(EXCEL_STEP)}`} lines={['The teacher’s bonus, with a note']}><CrownIcon /></Tip>
          <Tip head="Yellow card" lines={['No classwork thumbs-up that lesson – never a step back']}><CardMark /></Tip>
          <Tip head={`Mini test retake · ${QUIZ_STEPS} steps`} lines={[`Swap ${QUIZ_STEPS} steps of the current ${'level'} for a retake`, 'Saved until used · the better result counts']}><TicketIcon /></Tip>
        </div>}
      </header>

      {/* gyors gombok egy sávban, az első diák fölött */}
      {!board && <div className="cr-lanes__bar">
        <button type="button" className="cr-btn cr-btn--sm" onClick={onAttendance}><Icon.checkbox />Attendance</button>
        <button type="button" className="cr-btn cr-btn--sm" onClick={onClass}><Icon.people />Whole class<Icon.pencil /></button>
      </div>}

      <ul className="cr-lanes__list">
        {students.map((s) => {
          const st = trackFor(map, s.id)
          const off = absentOn(s.id)
          const here = st.history.filter((x) => x.l === lesson)
          const hw = here.some((x) => x.kind === 'nohw') ? 'missing' : here.some((x) => x.kind === 'hw' && x.perfect) ? 'perfect' : here.some((x) => x.kind === 'hw') ? 'done' : null
          const cardsNow = here.filter((x) => x.kind === 'card')
          const card = cardsNow.length > 0
          const frozen = cardsNow.length >= CARDS_TO_FREEZE
          // a korábbi órákról maradt free homework (az ezen az órán kapott a következő órára szól)
          const freeDue = (st.freeDue || []).filter((k) => k.from !== lesson)
          const freeNew = (st.freeDue || []).filter((k) => k.from === lesson).length
          const star = here.some((x) => x.kind === 'lesson')
          const extras = here.filter((x) => x.kind === 'joker').length
          const excels = here.filter((x) => x.kind === 'bonus').length
          // az órán kapott szorgalmi / kiválósági pontok jegyzetei – csak a hover-buborékban (a pályára nem írjuk ki)
          const notes = here.filter((x) => (x.kind === 'joker' || x.kind === 'bonus' || x.kind === 'game') && x.why && !/^(extra (work|task)|class game win)$/i.test(x.why))
          const sel = selected.has(s.id)
          const pct = (Math.min(st.pos, STEPS) / STEPS) * 100
          const mark = (kind, x = {}) => !off && onMark(kind, [s.id], x)
          return (
            <li key={s.id} className={`cr-lane ${off ? 'is-absent' : ''} ${sel ? 'is-selected' : ''} ${frozen ? 'is-frozen' : ''} ${!board && !off && (freeDue.length || freeNew) ? 'has-free' : ''}`} style={metro ? { '--line': lineOf(st.run) } : undefined}>
              {!board && <label className="cr-lane__check">
                <input type="checkbox" checked={sel} disabled={off} onChange={() => onToggle(s.id)} aria-label={`Select ${pickName(s, doc.students)}`} />
              </label>}
              <button type="button" className="cr-lane__who" onClick={() => onOpen?.(s)} disabled={board} title={board ? undefined : 'Open the student’s page'}>
                <span className="cr-lane__name"><b>{pickName(s, doc.students)}</b>
                  <small>{off ? 'absent' : <><span className="cr-lane__lvl" title={`${st.finishes} ${metro ? 'stamps' : 'medals'} so far`}>Level {st.run}</span>{st.jokers > 0 && <span className="cr-lane__jk" title={`Extra work jokers this ${'level'}: ${fmtSteps(st.jokers)} of ${JOKER_CAP}`}>{'\u00a0·\u00a0'}<SparkIcon on />{fmtSteps(st.jokers)}/{JOKER_CAP}</span>}</>}</small>
                  {!off && frozen && <small className="cr-lane__frz"><Art name="snow" className="cr-art cr-art--xs" /> Frozen this lesson</small>}
                </span>
              </button>
              {!board && !off && (freeDue.length > 0 || freeNew > 0) && (
                <span className="cr-lane__free">
                  {freeDue.length > 0 && <button type="button" className="cr-lane__freebtn is-due" onClick={(e) => { e.stopPropagation(); setPop((p) => (p?.sid === s.id && p.kind === 'free' ? null : { sid: s.id, kind: 'free' })) }} title="Free homework to check – done or not?">
                    <FreeHwIcon />Free HW{freeDue.length > 1 ? ` ×${freeDue.length}` : ''}</button>}
                  {freeNew > 0 && <small className="cr-lane__freenew" title="Free homework for next lesson"><FreeHwIcon />{freeNew > 1 ? `${freeNew}× ` : ''}free HW next time</small>}
                  {pop?.sid === s.id && pop.kind === 'free' && freeDue[0] && (
                    <div className="cr-lane__pop cr-lane__why" role="group" aria-label="Free homework" onClick={(e) => e.stopPropagation()}>
                      <b>Free homework{freeDue.length > 1 ? ` (1 of ${freeDue.length})` : ''}</b>
                      <small className="cr-muted">From {freeDue[0].n === CARDS_TO_FREEZE ? 'the 3rd' : 'the 2nd'} yellow card · {lessonLabel(freeDue[0].from)}</small>
                      <button type="button" className="cr-btn cr-btn--sm" onClick={() => { setPop(null); onFreeHw?.(s.id, freeDue[0].key, true) }}>✓ Done – nothing to add</button>
                      <button type="button" className="cr-btn cr-btn--sm cr-btn--danger" onClick={() => { setPop(null); onFreeHw?.(s.id, freeDue[0].key, false) }}>✗ Not done – yellow card</button>
                      <button type="button" className="cr-link" onClick={() => setPop(null)}>Cancel</button>
                    </div>
                  )}
                </span>
              )}
              <TrackCell className="cr-lane__track" pct={pct} fin={st.finishes} metro={metro} onClick={() => !off && !board && onToggle(s.id)}>
                <i className="cr-lane__rail" />
                <i className="cr-lane__done" />
                {metro && <span className="cr-lane__stops">{Array.from({ length: STEPS + 1 }, (_, i) => <i key={i} style={{ '--x': i / STEPS }} className={i <= st.pos ? 'is-past' : ''} />)}</span>}
                <HoverInfo className="cr-lane__me" content={<>
                  <b className="cr-thist__who">{pickName(s, doc.students)}</b>
                  {notes.length > 0 && (
                    <ul className="cr-lnotes-tip" aria-label="Notes this lesson">
                      {notes.map((x, i) => <li key={i}>{x.kind === 'bonus' ? <CrownIcon on /> : x.kind === 'game' ? <GameIcon on /> : <SparkIcon on />}<span>{x.why}</span><em>{x.kind === 'joker' && (x.gain ?? x.v) < x.v ? (x.gain ? `+${fmtSteps(x.gain)} (limit)` : 'over the joker limit') : `+${fmtSteps(x.v)}`}</em></li>)}
                    </ul>
                  )}
                  <TrackHistory st={st} metro={metro} max={10} />
                </>}>
                  {notes.length > 0 && <i className="cr-lane__nb" aria-label={`${notes.length} note${notes.length === 1 ? '' : 's'} this lesson – hover to read`} />}
                  <Mover pos={st.total} metro={metro}>
                    {metro ? (
                      <span className="cr-lane__car"><span className="cr-lane__win"><Avatar a={s.avatar} /></span><i className="cr-lane__door" /></span>
                    ) : <Avatar a={s.avatar} />}
                    <b className="cr-lane__num" aria-label={metro ? `stop ${fmtSteps(st.pos)}` : `${fmtSteps(st.pos)} km`}>{fmtSteps(st.pos)}</b>
                  </Mover>
                </HoverInfo>
                <span className="cr-lane__end">{metro ? <Stamp city={cityOf(st.run)} small /> : <MedalIcon race={raceOf(st.run)} className="cr-lane__medal" />}</span>
              </TrackCell>
              {!board && <div className="cr-lane__ctl" aria-label={`Marks for ${pickName(s, doc.students)}`}>
                <Tip head="Homework" lines={[
                  hw === 'done' ? '✓ Done this lesson (+½)' : hw === 'perfect' ? '★ Flawless this lesson (+1)' : hw === 'missing' ? '✗ Missing this lesson' : 'Not marked yet',
                  `Missing so far: ${st.misses} – just counted, no points taken`,
                  off ? 'Absent – can’t be marked' : hw === 'done' ? 'Click: flawless (+1)' : hw === 'perfect' ? 'Click: missing' : hw === 'missing' ? 'Click: clear' : 'Click: done (+½) · again: flawless (+1) · again: missing',
                ]}>
                  <button type="button" disabled={off || frozen} className={`cr-lane__btn cr-lane__hw is-${hw || 'none'}`} aria-label="Homework"
                    onClick={() => mark(hw === 'done' ? 'hwperfect' : hw === 'perfect' ? 'nohw' : hw === 'missing' ? 'hwnone' : 'hw')}>
                    <HwIcon state={hw || 'off'} />
                    {st.misses > 0 && <i className="cr-lane__cc is-miss" title={`${st.misses} missing homework so far`}>{st.misses}</i>}
                  </button>
                </Tip>
                <Tip head="Classwork · +1" lines={[
                  card ? 'Not possible: yellow card this lesson' : star ? 'Given this lesson' : 'Not given yet',
                  off ? 'Absent – can’t be marked' : card ? 'Remove the yellow card first' : star ? 'Click: remove' : 'Click: give (one per lesson)',
                ]}>
                  <button type="button" disabled={off || card} className={`cr-lane__btn cr-lane__star ${star ? 'is-on' : ''}`} aria-label="Classwork thumbs-up"
                    onClick={() => mark(star ? 'lpnone' : 'point')}><StarMark on={star} /></button>
                </Tip>
                <span className="cr-lane__popwrap">
                  <Tip off={pop?.sid === s.id && pop.kind === 'extra'} head="Extra work joker · +½ / +1" lines={[
                    ...(extras ? here.filter((x) => x.kind === 'joker').map((x) => `+${fmtSteps(x.v)}${x.why && x.why !== 'Extra work' ? ` – ${x.why}` : ''}`) : ['None this lesson']),
                    `Jokers this run: ${fmtSteps(st.jokers || 0)}/${JOKER_CAP}`,
                    off ? 'Absent – can’t be marked' : 'Click: add one (with a note) – more than one is fine',
                  ]}>
                  <button type="button" disabled={off} className={`cr-lane__btn cr-lane__extra ${extras ? 'is-on' : ''}`} aria-label="Extra work joker"
                    onClick={() => setPop((p) => (p?.sid === s.id && p.kind === 'extra' ? null : { sid: s.id, kind: 'extra' }))}><SparkIcon on={extras > 0} />{extras > 1 && <i>{extras}</i>}</button>
                  </Tip>
                  {pop?.sid === s.id && pop.kind === 'extra' && <NotePop title="Extra work joker" init={lastOf('extra')} onGive={(x) => { remember('extra', x); mark('extra', x) }} onClose={() => setPop(null)} />}
                </span>
                <span className="cr-lane__popwrap">
                  <Tip head={`Excellence · +${fmtSteps(EXCEL_STEP)} · ${(st.excels % PRAISE_AT) || (st.excels ? PRAISE_AT : 0)}/${PRAISE_AT}`} lines={[
                    excels ? 'Given this lesson' : 'None this lesson',
                    'For attitude, behaviour, helping the group and the work',
                    `Every ${PRAISE_AT}th excellence = ${PRAISE_LABEL.toLowerCase()}${st.praises ? ` (${st.praises}× so far)` : ''}`,
                    ...(st.cardCount ? [`Also cancels a yellow card (${st.cardCount}/${CARD_PER_ONE} now)`] : []),
                    off ? 'Absent – can’t be marked' : excels ? 'Click: remove' : frozen ? 'Not possible: points frozen (3 yellow cards)' : `Click: give +${fmtSteps(EXCEL_STEP)} (one per lesson)`,
                  ]}>
                  <button type="button" disabled={off || frozen} className={`cr-lane__btn cr-lane__excel ${excels ? 'is-on' : ''}`} aria-label="Excellence"
                    onClick={() => mark(excels ? 'excelnone' : 'excel', { note: '' })}><CrownIcon on={excels > 0} />{st.excels > 0 && <i className={`cr-lane__cc is-crown ${st.excels % PRAISE_AT === 0 ? 'is-full' : ''}`}>{(st.excels % PRAISE_AT) || PRAISE_AT}/{PRAISE_AT}</i>}</button>
                  </Tip>
                </span>
                <span className="cr-lane__popwrap">
                <Tip off={pop?.sid === s.id && pop.kind === 'card'} head={`Yellow card · ${st.cardCount}/${CARD_PER_ONE}`} lines={[
                  card ? `${cardsNow.length} this lesson: ${cardsNow.map((x) => x.why || 'no reason').join(' · ')}` : 'Not given this lesson',
                  `1st: no thumbs-up · 2nd: + free homework · 3rd: points frozen + free homework`,
                  `Every ${CARD_PER_ONE}th yellow card = grade 1 for classwork${st.cardOnes ? ` (${st.cardOnes}× so far)` : ''}`,
                  `An excellence cancels one${st.cardsCancelled ? ` · ${st.cardsCancelled} cancelled so far` : ''}`,
                  off ? 'Absent – can’t be marked' : 'Click: give another or remove one',
                ]}>
                  <button type="button" disabled={off} className={`cr-lane__btn cr-lane__card ${card ? 'is-on' : ''}`} aria-label="Yellow card"
                    onClick={() => setPop((p) => (p?.sid === s.id && p.kind === 'card' ? null : { sid: s.id, kind: 'card' }))}><CardMark on={card} />{cardsNow.length > 1 && <b className="cr-lane__cnum">×{cardsNow.length}</b>}{st.cardCount > 0 && <i className={`cr-lane__cc ${st.cardCount >= CARD_PER_ONE - 1 ? 'is-full' : ''}`}>{st.cardCount}/{CARD_PER_ONE}</i>}</button>
                </Tip>
                  {pop?.sid === s.id && pop.kind === 'card' && (
                    <div className="cr-lane__pop cr-lane__why" role="group" aria-label="Why the yellow card?" onClick={(e) => e.stopPropagation()}>
                      <b>{cardsNow.length >= CARDS_MAX ? `${CARDS_MAX} yellow cards – the maximum` : `${['1st', '2nd', '3rd'][cardsNow.length]} yellow card – why?`}</b>
                      {cardsNow.length === 1 && <small className="cr-lane__popnote">The 2nd one brings a free homework</small>}
                      {cardsNow.length === 2 && <small className="cr-lane__popnote">The 3rd one freezes this lesson’s points + free homework</small>}
                      {cardsNow.length < CARDS_MAX && CARD_REASONS.map((r) => <button key={r} type="button" className="cr-btn cr-btn--sm" onClick={() => { setPop(null); mark('card', { note: r }) }}>{r}</button>)}
                      {card && <button type="button" className="cr-btn cr-btn--sm cr-btn--danger" onClick={() => { setPop(null); mark('cardminus') }}>Remove the last one</button>}
                      <button type="button" className="cr-link" onClick={() => setPop(null)}>Cancel</button>
                    </div>
                  )}
                </span>
                <Tip head="Mini test retake" lines={[
                  st.skipsLeft ? `${st.skipsLeft} saved – click to use one or get another` : `None saved yet`,
                  st.pos >= QUIZ_STEPS ? `Can swap ${QUIZ_STEPS} steps now (${fmtSteps(st.pos)} → ${fmtSteps(st.pos - QUIZ_STEPS)})` : `Swap needs ${QUIZ_STEPS} steps on this ${'level'} (now ${fmtSteps(st.pos)})`,
                ]}>
                  <button type="button" disabled={off || !(st.skipsLeft || st.pos >= QUIZ_STEPS || st.skips?.some((k) => k.used && k.usedL === lesson))} className={`cr-lane__btn cr-lane__quiz ${st.skipsLeft ? 'is-on' : st.pos >= QUIZ_STEPS ? 'is-ready' : ''}`} aria-label="Mini test skip"
                    onClick={() => onQuiz?.(s.id)}><TicketIcon on={st.skipsLeft > 0 || st.pos >= QUIZ_STEPS} />{st.skipsLeft > 0 && <i className="cr-lane__cc is-quiz">{st.skipsLeft}</i>}</button>
                </Tip>
              </div>}
            </li>
          )
        })}
      </ul>
      {rules && <TrackRules theme={metro ? 'metro' : 'run'} doc={doc} onClose={() => setRules(false)} />}
    </section>
    </Hold.Provider>
  )
}
