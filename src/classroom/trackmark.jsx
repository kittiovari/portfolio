import { useState } from 'react'
import { lessonLabel, splitKey, dayKey } from './model.js'
import { CARD_PER_ONE, CARD_REASONS, EXCEL_STEP, GAME_STEP, PRAISE_AT, PRAISE_LABEL, fmtSteps } from './track.js'
import { HwIcon, StarMark, SparkIcon, CrownIcon, CardMark, GameIcon } from './trackicons.jsx'

/*
  Az új pályarendszer órai jelölése: kijelölt diákok (tömegesen is) → egy gomb.
  Mindig látszik, melyik órához könyvelünk (a naptárban kiválasztott óra).
  Pontot csak ezekért lehet kapni: házi (opcionális), szorgalmi (½ / 1, órán többször is, jegyzettel),
  órai munka (csillag – opcionális), kiválósági ½ tanári jogon (jegyzettel). Sárga lap bármikor.
*/

export const MARKS = [
  { id: 'hw', label: 'Homework done', gain: '+½', hint: 'Homework done – half a step' },
  { id: 'hwperfect', label: 'Flawless homework', gain: '+1', hint: 'Homework without mistakes – half a step more (+1 in all)' },
  { id: 'nohw', label: 'Missing homework', gain: '', hint: 'Just counted – no points taken' },
  { id: 'point', label: 'Classwork', gain: '+1', hint: 'Thumbs-up for the lesson – not with a yellow card', star: true },
  { id: 'extra', label: 'Extra work', gain: '+½ / +1', hint: 'Joker – you can give it several times, with a note', note: true },
  { id: 'game', label: 'Game win', gain: `+${fmtSteps(GAME_STEP)}`, hint: 'Winning team of a class game – no limit, with a note (e.g. Jeopardy)', note: true },
  { id: 'excel', label: 'Excellence', gain: `+${fmtSteps(EXCEL_STEP)}`, hint: `Attitude, behaviour, helping the group and the work – one per lesson, every ${PRAISE_AT}th is a ${PRAISE_LABEL.toLowerCase()}, cancels a yellow card` },
  { id: 'card', label: 'Yellow card', gain: '', hint: `Behaviour, attitude, late or missing equipment – no lesson point today; every ${CARD_PER_ONE}th is a grade 1`, note: true },
]

const Icon = ({ id }) => (id === 'point' ? <StarMark on className="cr-tmark__ic" />
  : id === 'card' ? <CardMark on className="cr-tmark__ic" />
    : id === 'hw' ? <HwIcon state="done" className="cr-tmark__ic" />
    : id === 'hwperfect' ? <HwIcon state="perfect" className="cr-tmark__ic" />
      : id === 'nohw' ? <HwIcon state="missing" className="cr-tmark__ic" />
        : id === 'extra' ? <SparkIcon on className="cr-tmark__ic" />
          : id === 'game' ? <GameIcon on className="cr-tmark__ic" />
          : <CrownIcon on className="cr-tmark__ic" />)

export default function TrackMarkBar({ lesson, lessonOptions = [], onLesson, count, onMark, onClear = null, doc }) {
  const [open, setOpen] = useState(null) // 'extra' | 'excel'
  const [note, setNote] = useState('')
  const [v, setV] = useState(1)
  const name = (k) => (String(k).includes('@') ? lessonLabel(k, undefined, doc) : lessonLabel(splitKey(k).date))
  const go = (id, extra = {}) => { if (!count) return; onMark(id, extra); setOpen(null); setNote('') }
  return (
    <div className="cr-tmark" role="group" aria-label="Mark the selected students">
      <div className="cr-tmark__top">
        <span className="cr-tmark__for">For <b>{count ? `${count} student${count === 1 ? '' : 's'}` : 'nobody yet – tap the students'}</b> ·</span>
        {lessonOptions.length > 1 ? (
          <select className="cr-tmark__lesson" value={lesson} onChange={(e) => onLesson(e.target.value)} aria-label="Lesson">
            {lessonOptions.map((k) => <option key={k} value={k}>{name(k)}</option>)}
          </select>
        ) : <b className="cr-tmark__lesson is-static">{name(lesson)}</b>}
        {onClear && <button type="button" className="cr-link cr-tmark__clear" onClick={onClear}>Clear selection</button>}
        {splitKey(lesson).date > dayKey() && <small className="cr-tmark__future">upcoming lesson – pick another one with the calendar icon above</small>}
      </div>
      <div className="cr-tmark__btns">
        {MARKS.map((m) => (
          <button key={m.id} type="button" title={m.hint} disabled={!count}
            className={`cr-tmark__btn is-${m.id} ${open === m.id ? 'is-open' : ''}`}
            onClick={() => (m.note ? setOpen((o) => (o === m.id ? null : m.id)) : go(m.id))}>
            <Icon id={m.id} /><span>{m.label}</span>{m.gain && <em>{m.gain}</em>}
          </button>
        ))}
      </div>
      {open === 'card' && (
        <div className="cr-tmark__note cr-tmark__why" role="group" aria-label="Why the yellow card?">
          {CARD_REASONS.map((r) => <button key={r} type="button" className="cr-btn" disabled={!count} onClick={() => go('card', { note: r })}><CardMark on className="cr-tmark__ic" />{r}</button>)}
        </div>
      )}
      {open && open !== 'card' && (
        <form className="cr-tmark__note" onSubmit={(e) => { e.preventDefault(); go(open, { note: note.trim(), v: open === 'excel' ? EXCEL_STEP : open === 'game' ? GAME_STEP : v }) }}>
          <input className="cr-input" autoFocus maxLength={120} value={note} onChange={(e) => setNote(e.target.value)}
            placeholder={open === 'extra' ? 'What for? (optional) – e.g. Poster about London' : open === 'game' ? 'Which game? (optional) – e.g. Jeopardy, Unit 4' : 'What for? (optional) – e.g. Brilliant presentation'} />
          {count > 1 && <small className="cr-tmark__same">Same note for all {count}</small>}
          {open === 'extra' && (
            <span className="cr-ted__seg" role="radiogroup" aria-label="Joker value">
              {[[0.5, '+½'], [1, '+1']].map(([x, t]) => <button key={x} type="button" role="radio" aria-checked={v === x} className={v === x ? 'is-on' : ''} onClick={() => setV(x)}>{t}</button>)}
            </span>
          )}
          <button type="submit" className="cr-btn cr-btn--primary" disabled={!count}>{open === 'extra' ? `Give ${v === 0.5 ? '+½' : '+1'} joker` : open === 'game' ? `Give +${fmtSteps(GAME_STEP)} game win` : `Give +${fmtSteps(EXCEL_STEP)} excellence`}{count > 1 ? ` to ${count}` : ''}</button>
        </form>
      )}
    </div>
  )
}
