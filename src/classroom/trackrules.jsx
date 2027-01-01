import { Art } from './art.jsx'
import { useBackClose } from '../backstack.js'
import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { STEPS, JOKER_CAP, CARD_PER_ONE, PRAISE_AT, PRAISE_LABEL, QUIZ_STEPS, paceOf, lessonsLeftOf, EXCEL_STEP, GAME_STEP, fmtSteps } from './track.js'
import { CardIcon, Stamp, MedalIcon, cityOf, raceOf, STATIONS } from './trackboard.jsx'
import { StarMark, SparkIcon, CrownIcon, TicketIcon, HwIcon, FreeHwIcon, PraiseIcon, GameIcon } from './trackicons.jsx'

/*
  „How it works” – a pontszerzés szabályai egy ablakban (diákoknak és a tanárnak, kivetítve is).
  Saját portálos réteg (z-index 1000), így a teljes képernyős pálya fölött is megjelenik;
  az Esc csak ezt zárja be, a pályát nem.
*/
export function RulesButton({ onClick, className = '' }) {
  return (
    <button type="button" className={`cr-rulesbtn ${className}`} onClick={onClick} title="How do I move forward?">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M9.4 9.2a2.7 2.7 0 0 1 5.2 1c0 1.8-2.6 2.3-2.6 4" /><circle cx="12" cy="17.6" r="0.6" /></svg>
      How it works
    </button>
  )
}

// A szabálykönyv: ikon → nyíl → egy szó. Minden szabály egy sor, a részletek lenyithatók.
const Arrow = () => <svg className="cr-book__arrow" viewBox="0 0 24 12" aria-hidden="true"><path d="M1 6h20M16 1l5 5-5 5" /></svg>
// note: egy rövid címke; chips: a részletek kis „pirulákban”, egy sorban alatta
function Row({ ic, out, note, chips, bad = false }) {
  return (
    <li className={bad ? 'is-bad' : ''}>
      <span className="cr-book__ic">{ic}</span><Arrow /><b className="cr-book__out">{out}</b>
      <span className="cr-book__txt">
        {note && <small>{note}</small>}
        {chips && <span className="cr-book__chips">{chips.map((c, i) => <span key={i} className="cr-book__chip">{c}</span>)}</span>}
      </span>
    </li>
  )
}
function Group({ label, tone, children }) {
  return (
    <section className={`cr-book__group is-${tone}`}>
      <h4 className="cr-book__label">{label}</h4>
      <ul className="cr-book__rows">{children}</ul>
    </section>
  )
}
// 1–3 egymásra csúsztatott sárga lap
const Cards = ({ n }) => <span className="cr-book__cards" aria-label={`${n} yellow card${n > 1 ? 's' : ''}`}>{Array.from({ length: n }, (_, i) => <i key={i} style={{ '--i': i }} />)}</span>
const Five = () => <span className="cr-book__five">5</span>
const One = () => <span className="cr-book__five is-one">1</span>

export function RuleBook({ metro, perWeek = 5, left = null }) {
  const p = paceOf(perWeek, left)
  const goal = metro ? STATIONS[STEPS] : 'Finish'
  return (
    <div className="cr-book">
      {/* csoportok: mit érint a szabály – egy-egy szóval */}
      <Group label="Classwork" tone="work">
        <Row ic={<StarMark on />} out="+1" note="classwork" chips={['1 / lesson']} />
        <Row ic={<SparkIcon on />} out="+½ / +1" note="extra work" chips={[`max ${JOKER_CAP} / level`]} />
        <Row ic={<GameIcon on />} out={`+${fmtSteps(GAME_STEP)}`} note="class game win" chips={['winning team', 'no limit']} />
      </Group>
      <section className="cr-book__group is-hw">
        <h4 className="cr-book__label">Homework</h4>
        <div className="cr-book__bad">
          {/* fokozatok: hiányzik → kész → hibátlan */}
          <ol className="cr-book__ladder cr-book__ladder--good" aria-label="Homework">
            <li style={{ '--lv': 1 }}><HwIcon state="missing" /><small>missing</small><b>0</b><em>just counted</em></li>
            <li style={{ '--lv': 2 }}><HwIcon state="done" /><small>done</small><b>+½</b></li>
            <li style={{ '--lv': 3 }}><HwIcon state="perfect" /><small>flawless</small><b>+1</b></li>
          </ol>
          <ul className="cr-book__rows cr-book__rows--one">
            <Row ic={<FreeHwIcon />} out="0" note="free homework" chips={[<>not done → <CardIcon className="cr-book__mini" /></>]} bad />
          </ul>
        </div>
      </section>
      <section className="cr-book__group is-bad">
        <h4 className="cr-book__label">Behaviour</h4>
        <div className="cr-book__bad">
          {/* egy órán belül fokozódik: 1. → 2. → 3. lap */}
          <ol className="cr-book__ladder" aria-label="Yellow cards in one lesson">
            <li style={{ '--lv': 1 }}><Cards n={1} /><small>1st card</small><b>no <Art name="thumb" className="cr-art cr-art--xs" /></b></li>
            <li style={{ '--lv': 2 }}><Cards n={2} /><small>2nd card</small><b>+ <FreeHwIcon className="cr-book__mini" /></b><em>free homework</em></li>
            <li style={{ '--lv': 3 }}><Cards n={3} /><small>3rd card</small><b><Art name="snow" className="cr-art cr-art--xs" /> 0</b><em>frozen + free homework</em></li>
          </ol>
          <ul className="cr-book__rows cr-book__rows--one">
            <Row ic={<CardIcon />} out={<>×{CARD_PER_ONE} → <One /></>} note="all cards add up" chips={['across lessons']} bad />
          </ul>
          <ul className="cr-book__rows cr-book__rows--one cr-book__rows--good">
            <Row ic={<CrownIcon on />} out={`+${fmtSteps(EXCEL_STEP)}`} note="excellence" chips={['attitude · helping the group', <>×{PRAISE_AT} → <PraiseIcon className="cr-book__mini" /> {PRAISE_LABEL.toLowerCase()}</>, <>cancels <CardIcon className="cr-book__mini" /></>]} />
          </ul>
        </div>
      </section>
      <Group label="Goals" tone="goal">
        <Row ic={metro ? <Stamp city={cityOf(1)} small /> : <MedalIcon race={raceOf(1)} className="cr-rules__medal cr-rules__medal--sm" />} out={<>{STEPS} = <Five /></>} note={goal} chips={['extra carries on']} />
        <Row ic={<TicketIcon on />} out={`−${QUIZ_STEPS}`} note="retake" />
      </Group>
      <div className="cr-book__pace" aria-label="Pace">
        <h4>Pace · {perWeek} lessons a week</h4>
        <div className="cr-book__lanes">
          <div><span><StarMark on /><HwIcon state="done" /></span><Arrow /><b>{p.plain} lessons</b><small>≈ {p.plainWeeks} weeks → <Five /></small></div>
          <div><span><StarMark on /><HwIcon state="done" /><SparkIcon on /></span><Arrow /><b>{p.joker} lessons</b><small>≈ {p.jokerWeeks} weeks → <Five /></small></div>
          {p.max != null && <div className="is-max"><span><Five /></span><Arrow /><b>max {p.max}</b><small>{left} lessons left</small></div>}
        </div>
      </div>
    </div>
  )
}

export default function TrackRules({ theme = 'metro', onClose, doc = null, left: leftIn }) {
  const metro = theme === 'metro'
  const step = metro ? 'stop' : 'km'
  const steps = metro ? 'stops' : 'km'
  const trip = 'level'
  const ref = useRef(null)
  const perWeek = doc?.schedule?.length || 5
  const left = leftIn ?? (doc ? lessonsLeftOf(doc) : null)
  useBackClose(onClose)
  useEffect(() => {
    ref.current?.focus()
    const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } }
    window.addEventListener('keydown', esc, true)
    return () => window.removeEventListener('keydown', esc, true)
  }, [onClose])

  return createPortal(
    <div className="cr-overlay cr-rules__overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label="How it works" className={`cr-rules cr-rules--${theme}`}>
        <button className="cr-trk__close cr-rules__close" onClick={onClose} aria-label="Close">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
        <header className="cr-rules__head">
          {metro ? <Stamp city={cityOf(1)} small /> : <MedalIcon race={raceOf(1)} className="cr-rules__medal" />}
          <div>
            <h2>How it works</h2>
            <p>{metro ? <>Ride the Central line to <b>{STATIONS[STEPS]}</b>: {STEPS} stops = a <b>grade 5</b> and a new city stamp in your passport.</> : <>Run the <b>{STEPS}K</b>: reach the finish line for a <b>grade 5</b> and a new medal on your wall.</>}</p>
          </div>
        </header>

        <RuleBook metro={metro} perWeek={perWeek} left={left} />

        <details className="cr-rules__more">
        <summary>All the details</summary>
        <h3 className="cr-rules__h">How you move forward</h3>
        <ul className="cr-rules__list">
          <li>
            <span className="cr-rules__ic"><StarMark on /></span>
            <span><b>Classwork <Art name="thumb" className="cr-art cr-art--xs" /> · +1 {step}</b><small>Great work in the lesson – flawless <i>or</i> the best in the group – <b>and</b> no yellow card. At most 1 per lesson.</small></span>
          </li>
          <li>
            <span className="cr-rules__ic"><HwIcon state="done" /></span>
            <span><b>Homework done · +½ {step}</b><small>Whenever homework is checked. <b>Flawless</b> homework is worth half a step more: +1.</small></span>
          </li>
          <li>
            <span className="cr-rules__ic"><SparkIcon on /></span>
            <span><b>Extra work joker · +½ or +1 {step}</b><small>A short task is worth ½, a big one 1 – you can get more than one in a lesson. Up to {JOKER_CAP} {steps} from jokers on each {trip}. It counts even on a day you already got your classwork star.</small></span>
          </li>
          <li>
            <span className="cr-rules__ic"><GameIcon on /></span>
            <span><b>Class game win · +{fmtSteps(GAME_STEP)} {step}</b><small>Everyone in the winning team of a class game (Jeopardy, board race…) who is in the lesson. No limit – it doesn’t count towards the joker maximum.</small></span>
          </li>
          <li>
            <span className="cr-rules__ic"><CrownIcon on /></span>
            <span><b>Excellence · +{fmtSteps(EXCEL_STEP)} {step}</b><small>For your attitude, your behaviour and for helping the group and the work. Excellences add up: every {PRAISE_AT}th is a <b>{PRAISE_LABEL.toLowerCase()}</b> – and an excellence can cancel a yellow card.</small></span>
          </li>
          <li>
            <span className="cr-rules__ic"><TicketIcon on /></span>
            <span><b>Mini test retake · −{QUIZ_STEPS} {steps}</b><small>Swap {QUIZ_STEPS} {steps} of your current {trip} for a retake: write the mini test again and the better result counts. It’s saved until you use it.</small></span>
          </li>
        </ul>

        <h3 className="cr-rules__h">Good to know</h3>
        <ul className="cr-rules__list cr-rules__list--small">
          <li>
            <span className="cr-rules__ic"><CardIcon /></span>
            <span><b>Yellow card</b><small>If you disturb the lesson, don’t work with the class, come late or forget your things (book, workbook…), you get a yellow card: no classwork <Art name="thumb" className="cr-art cr-art--xs" /> that day. You can still earn an excellence. Nothing is taken away – you never move backwards. Every {CARD_PER_ONE}th yellow card is a <b>grade 1 for classwork</b>. Good news: <b>an excellence cancels one yellow card</b>.</small></span>
          </li>
          <li>
            <span className="cr-rules__ic"><Cards n={2} /></span>
            <span><b>2nd yellow card in a lesson</b><small>You get a <b>free homework</b> for the next lesson: extra homework that earns nothing. If it isn’t done, that’s another yellow card.</small></span>
          </li>
          <li>
            <span className="cr-rules__ic"><Cards n={3} /></span>
            <span><b>3rd yellow card in a lesson</b><small>Your points for that lesson <b>freeze</b>: no homework, <Art name="thumb" className="cr-art cr-art--xs" /> or excellence step that day – plus another free homework.</small></span>
          </li>
          <li>
            <span className="cr-rules__ic"><HwIcon state="missing" /></span>
            <span><b>Missing homework</b><small>You don’t move forward – it is only counted, nothing is taken away. Only you and your teacher can see it.</small></span>
          </li>
          <li>
            <span className="cr-rules__ic"><i className="cr-rules__away" /></span>
            <span><b>Absent?</b><small>You simply stay where you are. In your first lesson back your homework is excused.</small></span>
          </li>
          <li>
            <span className="cr-rules__ic">{metro ? <Stamp city={cityOf(2)} small /> : <MedalIcon race={raceOf(2)} className="cr-rules__medal cr-rules__medal--sm" />}</span>
            <span><b>After {metro ? STATIONS[STEPS] : 'the finish'}</b><small>Extra {steps} carry over into your next {trip}. Every {metro ? 'stamp' : 'medal'} is a new level: new avatar items unlock.</small></span>
          </li>
        </ul>
        </details>
        <div className="cr-rules__foot"><button className="cr-btn cr-btn--primary" onClick={onClose}>Got it</button></div>
      </div>
    </div>,
    document.body,
  )
}
