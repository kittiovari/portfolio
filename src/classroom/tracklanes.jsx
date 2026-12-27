import { useState } from 'react'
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
        <div className="cr-lanes__cols" aria-hidden="true">
          <span title="Homework">HW</span><span title="Classwork star"><StarMark /></span><span title="Extra work joker"><SparkIcon /></span><span title="Excellence (teacher’s +½)"><CrownIcon /></span><span title="Yellow card"><CardMark /></span>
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
              <div className="cr-lane__track" style={{ '--p': pct }} onClick={() => !off && onToggle(s.id)}>
                <i className="cr-lane__rail" />
                <i className="cr-lane__done" />
                {metro && <span className="cr-lane__stops">{Array.from({ length: STEPS + 1 }, (_, i) => <i key={i} style={{ '--x': i / STEPS }} className={i <= st.pos ? 'is-past' : ''} />)}</span>}
                <HoverInfo className="cr-lane__me" content={<><b className="cr-thist__who">{pickName(s, doc.students)}</b><TrackHistory st={st} metro={metro} max={10} /></>}>
                  {metro ? (
                    <span className="cr-lane__car"><span className="cr-lane__win"><Avatar a={s.avatar} /></span><i className="cr-lane__door" /></span>
                  ) : <Avatar a={s.avatar} />}
                </HoverInfo>
                <span className="cr-lane__end">{metro ? <Stamp city={cityOf(st.run)} small /> : <MedalIcon race={raceOf(st.run)} className="cr-lane__medal" />}</span>
              </div>
              <div className="cr-lane__ctl" aria-label={`Marks for ${pickName(s, doc.students)}`}>
                <button type="button" disabled={off} className={`cr-lane__btn cr-lane__hw is-${hw || 'none'}`}
                  title={hw === 'done' ? 'Homework done – tap: missing' : hw === 'missing' ? 'Missing homework – tap: clear' : 'Homework – tap: done'}
                  onClick={() => mark(hw === 'done' ? 'nohw' : hw === 'missing' ? 'hwnone' : 'hw')}>
                  <HwIcon state={hw || 'off'} />
                </button>
                <button type="button" disabled={off || card} className={`cr-lane__btn cr-lane__star ${star ? 'is-on' : ''}`}
                  title={card ? 'No classwork star with a yellow card' : star ? 'Classwork star – tap to remove' : 'Classwork star +1'}
                  onClick={() => mark(star ? 'lpnone' : 'point')}><StarMark on={star} /></button>
                <span className="cr-lane__popwrap">
                  <button type="button" disabled={off} className={`cr-lane__btn cr-lane__extra ${extras ? 'is-on' : ''}`} title="Extra work joker (+½ / +1) – you can give more than one"
                    onClick={() => setPop((p) => (p?.sid === s.id && p.kind === 'extra' ? null : { sid: s.id, kind: 'extra' }))}><SparkIcon on={extras > 0} />{extras > 1 && <i>{extras}</i>}</button>
                  {pop?.sid === s.id && pop.kind === 'extra' && <NotePop title="Extra work joker" init={lastOf('extra')} onGive={(x) => { remember('extra', x); mark('extra', x) }} onClose={() => setPop(null)} />}
                </span>
                <span className="cr-lane__popwrap">
                  <button type="button" disabled={off} className={`cr-lane__btn cr-lane__excel ${excels ? 'is-on' : ''}`} title="Excellence +½ (teacher’s bonus)"
                    onClick={() => setPop((p) => (p?.sid === s.id && p.kind === 'excel' ? null : { sid: s.id, kind: 'excel' }))}><CrownIcon on={excels > 0} />{excels > 1 && <i>{excels}</i>}</button>
                  {pop?.sid === s.id && pop.kind === 'excel' && <NotePop title="Excellence" half init={lastOf('excel')} onGive={(x) => { remember('excel', x); mark('excel', x) }} onClose={() => setPop(null)} />}
                </span>
                <button type="button" disabled={off} className={`cr-lane__btn cr-lane__card ${card ? 'is-on' : ''}`}
                  title={card ? 'Yellow card – tap to remove' : 'Yellow card (no classwork star today)'}
                  onClick={() => mark(card ? 'lpnone' : 'card')}><CardMark on={card} /></button>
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
