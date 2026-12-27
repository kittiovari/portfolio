import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Avatar from './Avatar.jsx'
import { STEPS, JOKER_CAP, fmtSteps, trackFor } from './track.js'
import { STATIONS, MedalIcon, Stamp, cityOf, raceOf } from './trackboard.jsx'
import { HoverInfo, TrackHistory } from './trackinfo.jsx'
import { HwIcon, StarMark, SparkIcon, CrownIcon, CardMark } from './trackicons.jsx'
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

// Előrelépéskor újraindítható animáció: a lépés után egy ideig 'is-go' (döcögés / futás), a végén ugrás.
function Mover({ pos, metro, children }) {
  const prev = useRef(pos)
  const [go, setGo] = useState(0)
  useEffect(() => {
    if (pos > prev.current) setGo((n) => n + 1)
    prev.current = pos
  }, [pos])
  useEffect(() => {
    if (!go) return undefined
    const t = setTimeout(() => setGo(0), metro ? 2200 : 1700)
    return () => clearTimeout(t)
  }, [go, metro])
  return <span key={go} className={`cr-lane__mover ${go ? 'is-go' : ''}`}>{children}</span>
}

const Tip = ({ head, lines = [], children, className = '' }) => (
  <HoverInfo hoverOnly className={`cr-lane__tipwrap ${className}`} content={(
    <span className="cr-ltip"><b>{head}</b>{lines.filter(Boolean).map((l, i) => <small key={i}>{l}</small>)}</span>
  )}>{children}</HoverInfo>
)

// A sáv helyzete: célba éréskor előbb végiggurul a célig, aztán az új futam elején tűnik fel (nem hátrafelé).
function TrackCell({ pct, fin, metro, className, onClick, children }) {
  const [shown, setShown] = useState(pct)
  const [jump, setJump] = useState(false)
  const prevFin = useRef(fin)
  useEffect(() => {
    if (fin > prevFin.current) {
      prevFin.current = fin
      setJump(false); setShown(100)
      const t = setTimeout(() => {
        setJump(true); setShown(0)
        requestAnimationFrame(() => requestAnimationFrame(() => { setJump(false); setShown(pct) }))
      }, metro ? 2300 : 1800)
      return () => clearTimeout(t)
    }
    prevFin.current = fin
    setShown(pct)
    return undefined
  }, [pct, fin, metro])
  return <div className={`${className} ${jump ? 'is-jump' : ''}`} style={{ '--p': shown }} onClick={onClick}>{children}</div>
}

// a jegyzetcímkék sosem lóghatnak ki a pályáról (a célvonalra / a jelölő ikonokra):
// ha jobbra nem férnek el, az avatar bal oldalára kerülnek; ha ott sem, a hely szerint rövidülnek
function LaneNotes({ left: pref, k, children }) {
  const ref = useRef(null)
  const [fit, setFit] = useState({ side: pref ? 'left' : 'right', max: null })
  useLayoutEffect(() => {
    const el = ref.current
    const cell = el?.closest('.cr-lane__track')
    if (!el || !cell) return
    const measure = () => {
      const keep = [el.className, el.style.maxWidth]
      el.style.maxWidth = ''
      el.classList.remove('is-left', 'is-tight')
      const c = cell.getBoundingClientRect()
      const fin = cell.querySelector('.cr-lane__end')?.getBoundingClientRect()
      const limitR = (fin && fin.width ? fin.left : c.right) - 6
      const r = el.getBoundingClientRect()
      const roomR = limitR - r.left
      el.classList.add('is-left')
      const roomL = el.getBoundingClientRect().right - c.left - 6
      el.className = keep[0]; el.style.maxWidth = keep[1]
      const w = r.width
      let next
      if (!pref && w <= roomR) next = { side: 'right', max: null }
      else if (w <= roomL) next = { side: 'left', max: null }
      else if (w <= roomR) next = { side: 'right', max: null }
      else if (roomL > roomR) next = { side: 'left', max: Math.max(60, Math.floor(roomL)) }
      else next = { side: 'right', max: Math.max(60, Math.floor(roomR)) }
      setFit((f) => (f.side === next.side && f.max === next.max ? f : next))
    }
    measure()
    // az avatar (és vele a címkék) előrelépése animált: a végső helyen is újramérjük
    const timers = [700, 1900, 2600].map((t) => setTimeout(measure, t))
    el.addEventListener('transitionend', measure)
    const ro = new ResizeObserver(measure)
    ro.observe(cell)
    return () => { ro.disconnect(); timers.forEach(clearTimeout); el.removeEventListener('transitionend', measure) }
  }, [k, pref])
  return (
    <span ref={ref} className={`cr-lane__notes ${fit.side === 'left' ? 'is-left' : ''} ${fit.max ? 'is-tight' : ''}`} style={fit.max ? { maxWidth: fit.max } : undefined} aria-label="Notes for this lesson">
      {children}
    </span>
  )
}

export default function TrackLanes({ doc, map, metro, lesson, absentOn, selected, onToggle, onToggleAll, onOpen, onMark, onClass, onAdd, onAttendance }) {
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
  const lessonName = String(lesson).includes('@') ? lessonLabel(lesson, undefined, doc) : lessonLabel(date)

  return (
    <section className={`cr-lanes cr-lanes--${metro ? 'metro' : 'run'}`} aria-label={metro ? 'Our line' : 'Our race'}>
      <header className="cr-lanes__head">
        <label className="cr-lanes__all" title={allOn ? 'Select nobody' : 'Select everyone present'}>
          <input type="checkbox" checked={allOn} onChange={() => onToggleAll(allOn ? [] : present.map((s) => s.id))} aria-label="Select everyone present" />
        </label>
        <div className="cr-lanes__title">
          <h3>{metro ? <>Central line <span>· our line</span></> : <>15K track <span>· our race</span></>}</h3>
          <small>Marking <b>{lessonName}</b></small>
        </div>
        <div className="cr-lanes__scale" aria-hidden="true">
          {Array.from({ length: STEPS + 1 }, (_, i) => (
            <span key={i} style={{ '--x': i / STEPS }} className={i === STEPS ? 'is-end' : ''}>
              {i === 0 ? (metro ? STATIONS[0] : 'Start') : i === STEPS ? (metro ? STATIONS[STEPS] : 'Finish') : i % 5 === 0 ? i : ''}
            </span>
          ))}
        </div>
        <div className="cr-lanes__cols">
          <Tip head="Homework" lines={['Done +½ · missing: a step towards a grade 1 (every 5th)']}><HwIcon /></Tip>
          <Tip head="Classwork star · +1" lines={['One per lesson, not with a yellow card']}><StarMark /></Tip>
          <Tip head="Extra work joker · +½ / +1" lines={[`More than one per lesson is fine · max ${JOKER_CAP} per run`]}><SparkIcon /></Tip>
          <Tip head="Excellence · +½" lines={['The teacher’s bonus, with a note']}><CrownIcon /></Tip>
          <Tip head="Yellow card" lines={['No classwork star that lesson – never a step back']}><CardMark /></Tip>
        </div>
      </header>

      <ul className="cr-lanes__list">
        {students.map((s) => {
          const st = trackFor(map, s.id)
          const off = absentOn(s.id)
          const here = st.history.filter((x) => x.l === lesson)
          const hw = here.some((x) => x.kind === 'nohw') ? 'missing' : here.some((x) => x.kind === 'hw') ? 'done' : null
          const card = here.some((x) => x.kind === 'card')
          const star = here.some((x) => x.kind === 'lesson')
          const extras = here.filter((x) => x.kind === 'joker').length
          const excels = here.filter((x) => x.kind === 'bonus').length
          const sel = selected.has(s.id)
          const pct = (Math.min(st.pos, STEPS) / STEPS) * 100
          const mark = (kind, x = {}) => !off && onMark(kind, [s.id], x)
          return (
            <li key={s.id} className={`cr-lane ${off ? 'is-absent' : ''} ${sel ? 'is-selected' : ''}`}>
              <label className="cr-lane__check">
                <input type="checkbox" checked={sel} disabled={off} onChange={() => onToggle(s.id)} aria-label={`Select ${pickName(s, doc.students)}`} />
              </label>
              <button type="button" className="cr-lane__who" onClick={() => onOpen(s)} title="Open the student’s page">
                <span className="cr-lane__face"><Avatar a={s.avatar} /></span>
                <span className="cr-lane__name"><b>{pickName(s, doc.students)}</b>
                  <small>{off ? 'absent' : <>{st.finishes > 0 && <>{st.finishes} {metro ? (st.finishes === 1 ? 'stamp' : 'stamps') : (st.finishes === 1 ? 'medal' : 'medals')} · </>}{fmtSteps(st.pos)}/{STEPS}{st.jokers > 0 ? ` · ★ ${fmtSteps(st.jokers)}/${JOKER_CAP}` : ''}</>}</small>
                </span>
              </button>
              <TrackCell className="cr-lane__track" pct={pct} fin={st.finishes} metro={metro} onClick={() => !off && onToggle(s.id)}>
                <i className="cr-lane__rail" />
                <i className="cr-lane__done" />
                {metro && <span className="cr-lane__stops">{Array.from({ length: STEPS + 1 }, (_, i) => <i key={i} style={{ '--x': i / STEPS }} className={i <= st.pos ? 'is-past' : ''} />)}</span>}
                <HoverInfo className="cr-lane__me" content={<><b className="cr-thist__who">{pickName(s, doc.students)}</b><TrackHistory st={st} metro={metro} max={10} /></>}>
                  <Mover pos={st.pos + st.finishes * STEPS} metro={metro}>
                    {metro ? (
                      <span className="cr-lane__car"><span className="cr-lane__win"><Avatar a={s.avatar} /></span><i className="cr-lane__door" /></span>
                    ) : <Avatar a={s.avatar} />}
                  </Mover>
                </HoverInfo>
                {(() => {
                  // az órán kapott szorgalmi / kiválósági pontok jegyzetei – előnézet a pályán, az avatar mellett
                  const notes = here.filter((x) => (x.kind === 'joker' || x.kind === 'bonus') && x.why && !/^extra (work|task)$/i.test(x.why))
                  if (!notes.length) return null
                  return (
                    <LaneNotes left={pct > 60} k={`${pct}|${notes.length}`}>
                      {notes.slice(0, 2).map((x, i) => (
                        <span key={i} className={`cr-lane__note is-${x.kind}`} title={x.why}>
                          {x.kind === 'bonus' ? <CrownIcon on /> : <SparkIcon on />}
                          <span>{x.why}</span>
                          <em>+{fmtSteps(x.v)}</em>
                        </span>
                      ))}
                      {notes.length > 2 && <span className="cr-lane__note is-more">+{notes.length - 2}</span>}
                    </LaneNotes>
                  )
                })()}
                <span className="cr-lane__end">{metro ? <Stamp city={cityOf(st.run)} small /> : <MedalIcon race={raceOf(st.run)} className="cr-lane__medal" />}</span>
              </TrackCell>
              <div className="cr-lane__ctl" aria-label={`Marks for ${pickName(s, doc.students)}`}>
                <Tip head="Homework" lines={[
                  hw === 'done' ? '✓ Done this lesson (+½)' : hw === 'missing' ? `✗ Missing this lesson · ${st.misses % 5 || (st.misses ? 5 : 0)}/5 towards a grade 1` : 'Not marked yet',
                  off ? 'Absent – can’t be marked' : hw === 'done' ? 'Click: missing' : hw === 'missing' ? 'Click: clear' : 'Click: done (+½) · again: missing',
                ]}>
                  <button type="button" disabled={off} className={`cr-lane__btn cr-lane__hw is-${hw || 'none'}`} aria-label="Homework"
                    onClick={() => mark(hw === 'done' ? 'nohw' : hw === 'missing' ? 'hwnone' : 'hw')}>
                    <HwIcon state={hw || 'off'} />
                  </button>
                </Tip>
                <Tip head="Classwork star · +1" lines={[
                  card ? 'Not possible: yellow card this lesson' : star ? '★ Given this lesson' : 'Not given yet',
                  off ? 'Absent – can’t be marked' : card ? 'Remove the yellow card first' : star ? 'Click: remove' : 'Click: give (one per lesson)',
                ]}>
                  <button type="button" disabled={off || card} className={`cr-lane__btn cr-lane__star ${star ? 'is-on' : ''}`} aria-label="Classwork star"
                    onClick={() => mark(star ? 'lpnone' : 'point')}><StarMark on={star} /></button>
                </Tip>
                <span className="cr-lane__popwrap">
                  <Tip head="Extra work joker · +½ / +1" lines={[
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
                  <Tip head="Excellence · +½" lines={[
                    'The teacher’s bonus for standing out',
                    ...(excels ? here.filter((x) => x.kind === 'bonus').map((x) => `+½${x.why ? ` – ${x.why}` : ''}`) : ['None this lesson']),
                    off ? 'Absent – can’t be marked' : 'Click: give (with a note)',
                  ]}>
                  <button type="button" disabled={off} className={`cr-lane__btn cr-lane__excel ${excels ? 'is-on' : ''}`} aria-label="Excellence"
                    onClick={() => setPop((p) => (p?.sid === s.id && p.kind === 'excel' ? null : { sid: s.id, kind: 'excel' }))}><CrownIcon on={excels > 0} />{excels > 1 && <i>{excels}</i>}</button>
                  </Tip>
                  {pop?.sid === s.id && pop.kind === 'excel' && <NotePop title="Excellence" half init={lastOf('excel')} onGive={(x) => { remember('excel', x); mark('excel', x) }} onClose={() => setPop(null)} />}
                </span>
                <Tip head="Yellow card" lines={[
                  card ? 'Given this lesson – no classwork star' : 'Not given',
                  'Never a step back – just no star for this lesson',
                  off ? 'Absent – can’t be marked' : card ? 'Click: remove' : 'Click: give (any time in the lesson)',
                ]}>
                  <button type="button" disabled={off} className={`cr-lane__btn cr-lane__card ${card ? 'is-on' : ''}`} aria-label="Yellow card"
                    onClick={() => mark(card ? 'lpnone' : 'card')}><CardMark on={card} /></button>
                </Tip>
              </div>
            </li>
          )
        })}
      </ul>
      <footer className="cr-lanes__foot">
        <button type="button" className="cr-btn cr-btn--sm" onClick={onAttendance}>Attendance</button>
        <button type="button" className="cr-btn cr-btn--sm" onClick={onClass}>Whole class</button>
        <button type="button" className="cr-btn cr-btn--sm" onClick={onAdd}>Add students</button>
        <small className="cr-muted">Tap a lane to select · hover an avatar for the history</small>
      </footer>
    </section>
  )
}
