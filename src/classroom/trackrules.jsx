import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { STEPS, JOKER_CAP, MISS_PER_ONE, CARD_PER_ONE, EXCEL_PER_FIVE, QUIZ_STEPS } from './track.js'
import { StarIcon, CardIcon, Stamp, MedalIcon, cityOf, raceOf } from './trackboard.jsx'
import { StarMark, SparkIcon, CrownIcon, TicketIcon } from './trackicons.jsx'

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

export default function TrackRules({ theme = 'metro', onClose }) {
  const metro = theme === 'metro'
  const step = metro ? 'stop' : 'km'
  const steps = metro ? 'stops' : 'km'
  const trip = metro ? 'trip' : 'race'
  const ref = useRef(null)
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
            <p>{metro ? <>Ride the Central line to <b>Stratford</b>: {STEPS} stops = a <b>grade 5</b> and a new city stamp in your passport.</> : <>Run the <b>15K</b>: reach the finish line for a <b>grade 5</b> and a new medal on your wall.</>}</p>
          </div>
        </header>

        <h3 className="cr-rules__h">How you move forward</h3>
        <ul className="cr-rules__list">
          <li>
            <span className="cr-rules__ic"><StarMark on /></span>
            <span><b>Classwork 👍 · +1 {step}</b><small>Great work in the lesson – flawless <i>or</i> the best in the group – <b>and</b> no yellow card. At most 1 per lesson.</small></span>
          </li>
          <li>
            <span className="cr-rules__ic"><i className="cr-rules__hw" /></span>
            <span><b>Homework done · +½ {step}</b><small>Whenever homework is checked.</small></span>
          </li>
          <li>
            <span className="cr-rules__ic"><SparkIcon on /></span>
            <span><b>Extra work joker · +½ or +1 {step}</b><small>A short task is worth ½, a big one 1 – you can get more than one in a lesson. Up to {JOKER_CAP} {steps} from jokers on each {trip}. It counts even on a day you already got your classwork star.</small></span>
          </li>
          <li>
            <span className="cr-rules__ic"><CrownIcon on /></span>
            <span><b>Excellence · +½ {step}</b><small>Now and then your teacher gives an extra half step for something that really stands out. Every {EXCEL_PER_FIVE}th excellence in a semester: <b>you choose</b> – a grade 5 for classwork or a mini test skip.</small></span>
          </li>
          <li>
            <span className="cr-rules__ic"><TicketIcon on /></span>
            <span><b>Mini test skip · −{QUIZ_STEPS} {steps}</b><small>Swap {QUIZ_STEPS} {steps} of your current {trip} for a skip – or pick it for your {EXCEL_PER_FIVE}th excellence. It’s saved until you use it.</small></span>
          </li>
        </ul>

        <h3 className="cr-rules__h">Good to know</h3>
        <ul className="cr-rules__list cr-rules__list--small">
          <li>
            <span className="cr-rules__ic"><CardIcon /></span>
            <span><b>Yellow card</b><small>If you disturb the lesson, you get a yellow card: no classwork 👍 that day. Nothing is taken away – you never move backwards. But every {CARD_PER_ONE}th yellow card in a semester is a <b>grade 1 for classwork</b>; the count starts again in the second semester. Good news: <b>an excellence cancels one yellow card</b>.</small></span>
          </li>
          <li>
            <span className="cr-rules__ic"><i className="cr-rules__hw is-miss" /></span>
            <span><b>Missing homework</b><small>You don’t move forward, and every {MISS_PER_ONE}th missing homework in a semester is a <b>grade 1</b>. The count starts again in the second semester. Only you and your teacher can see it.</small></span>
          </li>
          <li>
            <span className="cr-rules__ic"><i className="cr-rules__away" /></span>
            <span><b>Absent?</b><small>You simply stay where you are. In your first lesson back your homework is excused.</small></span>
          </li>
          <li>
            <span className="cr-rules__ic">{metro ? <Stamp city={cityOf(2)} small /> : <MedalIcon race={raceOf(2)} className="cr-rules__medal cr-rules__medal--sm" />}</span>
            <span><b>After {metro ? 'Stratford' : 'the finish'}</b><small>Extra {steps} carry over into your next {trip}. Every {metro ? 'stamp' : 'medal'} is a new level: new avatar items and privileges unlock.</small></span>
          </li>
        </ul>
        <div className="cr-rules__foot"><button className="cr-btn cr-btn--primary" onClick={onClose}>Got it</button></div>
      </div>
    </div>,
    document.body,
  )
}
