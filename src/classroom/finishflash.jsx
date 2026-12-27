import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, useReducedMotion } from 'framer-motion'
import Avatar from './Avatar.jsx'
import { useConfetti } from './excelflash.jsx'
import { MedalIcon, Stamp, cityOf, raceOf } from './trackboard.jsx'
import { carOf, carVars, surfaceOf } from './levelstyles.js'
import { play } from './ui.jsx'

/*
  Célba érés (15 lépés = ötös) – teljes képernyős, a csoport témája szerint:
  metró: a kocsi begördül a végállomásra, lecsapódik a városbélyegző, a kocsi átfestődik az új szint színére;
  futópálya: a futó átszakítja a célszalagot, nyakába hull az érem, a pálya burkolata az új szintre vált.
  Konfetti, taps. Magától eltűnik (~5,5 mp), kattintásra / Esc-re azonnal.
  students: [{ id, avatar, name, finishes }] – finishes = a most teljesített futam sorszáma (szint az új futamon).
*/
const SHOW_MS = 5600
const MAX_SHOWN = 6 // ennél több diák: a többiek „+N” jelvénnyel

function useAutoClose(onDone, ms) {
  const done = useRef(onDone)
  done.current = onDone
  useEffect(() => {
    const t = setTimeout(() => done.current(), ms)
    const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); done.current() } }
    window.addEventListener('keydown', esc, true)
    return () => { clearTimeout(t); window.removeEventListener('keydown', esc, true) }
  }, [ms])
  return () => done.current()
}

// a lecsapódás / átfestés pillanata – a mozgás nélküli módban azonnal
function useAfter(ms, still) {
  const [on, setOn] = useState(still)
  useEffect(() => {
    if (still) return undefined
    const t = setTimeout(() => setOn(true), ms)
    return () => clearTimeout(t)
  }, [ms, still])
  return on
}

function MetroScene({ students, still }) {
  const many = students.length > 1
  const stamped = useAfter(1700, still)
  const repaint = useAfter(2600, still)
  const city = cityOf(students[0].finishes)
  const next = cityOf(students[0].finishes + 1)
  const car = carOf(students[0].finishes)
  return (
    <div className="cr-fflash__metro" style={{ '--ink': many ? '#5B4B8A' : city.ink }}>
      <div className="cr-fflash__tiles" aria-hidden="true" />
      <div className="cr-fflash__band" aria-hidden="true" />
      <motion.div className="cr-fflash__sign" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        {many ? <><b>End of the line</b><small>{students.length} trips completed</small></> : <><b>{city.city}</b><small>{city.line} · end of the line</small></>}
      </motion.div>
      <div className={`cr-fflash__train ${many ? 'is-many' : ''}`}>
        {students.slice(0, MAX_SHOWN).map((s, i) => {
          const from = carOf(s.finishes - 1)
          return (
            <motion.div key={s.id} className="cr-fflash__carwrap"
              initial={still ? false : { x: '-120vw' }} animate={{ x: 0 }}
              transition={{ duration: 1.5, delay: i * 0.08, ease: [0.16, 0.84, 0.3, 1] }}>
              <motion.span className={`cr-lane__car cr-fflash__car ${repaint ? 'is-new' : ''}`} style={carVars(repaint ? carOf(s.finishes) : from)}
                animate={still ? undefined : { y: [0, -3, 0, -2, 0] }} transition={{ duration: 1.4, ease: 'easeOut' }}>
                <span className="cr-lane__win"><Avatar a={s.avatar} /></span><i className="cr-lane__door" />
                {repaint && !still && <motion.i className="cr-fflash__paint" initial={{ x: '-110%' }} animate={{ x: '110%' }} transition={{ duration: 0.6, ease: 'easeInOut' }} />}
              </motion.span>
              <i className="cr-fflash__wheels" aria-hidden="true"><i /><i /></i>
              <b className="cr-fflash__nm">{s.name}</b>
              {many && stamped && (
                <motion.span className="cr-fflash__ministamp" initial={still ? false : { scale: 2.6, opacity: 0, rotate: -30 }} animate={{ scale: 1, opacity: 1, rotate: -8 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 18, delay: i * 0.12 }}><Stamp city={cityOf(s.finishes)} small /></motion.span>
              )}
            </motion.div>
          )
        })}
        {students.length > MAX_SHOWN && <span className="cr-fflash__more">+{students.length - MAX_SHOWN} more</span>}
      </div>
      <div className="cr-fflash__rails" aria-hidden="true" />
      <div className="cr-fflash__stampwrap">
        {stamped && !many && (
          <motion.div initial={still ? false : { scale: 3.2, opacity: 0, rotate: -30 }} animate={{ scale: 1, opacity: 1, rotate: -8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 18 }}>
            <Stamp city={city} date="Grade 5" />
          </motion.div>
        )}
      </div>
      <motion.div className="cr-fflash__txt" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: still ? 0 : 1.9 }}>
        <h2>{many ? `${students.length} at the end of the line – grade 5!` : 'End of the line – grade 5!'}</h2>
        {many ? <p>{students.map((s) => s.name).join(', ')} · each gets a city stamp and a new carriage</p>
          : <p>{city.city} stamp collected · next level: <b>{next.city}</b></p>}
        {repaint && !many && <span className="cr-fflash__lvl" style={{ '--c': car.stripe }}>New carriage: {car.name}</span>}
      </motion.div>
    </div>
  )
}

function RunScene({ students, still }) {
  const many = students.length > 1
  const broke = useAfter(1250, still)
  const medal = useAfter(1700, still)
  const resurface = useAfter(2700, still)
  const race = raceOf(students[0].finishes)
  const next = raceOf(students[0].finishes + 1)
  const sfOld = surfaceOf(students[0].finishes - 1)
  const sfNew = surfaceOf(students[0].finishes)
  return (
    <div className="cr-fflash__run">
      <div className="cr-fflash__crowd" aria-hidden="true">{Array.from({ length: 40 }, (_, i) => <i key={i} style={{ '--i': i }} />)}</div>
      <div className="cr-lanes--run cr-fflash__groundwrap" aria-hidden="true"><div className={`cr-fflash__ground cr-lane__track is-sf-${resurface ? sfNew.id : sfOld.id}`} /></div>
      <div className="cr-fflash__finish" aria-hidden="true">
        <i className="cr-fflash__post" />
        <motion.i className="cr-fflash__tape is-top" animate={broke ? { rotate: -75, y: -30, opacity: [1, 1, 0] } : { rotate: 0 }} transition={{ rotate: { type: 'spring', stiffness: 120, damping: 10 }, y: { type: 'spring', stiffness: 120, damping: 10 }, opacity: { duration: 1.4, times: [0, 0.6, 1] } }} />
        <motion.i className="cr-fflash__tape is-bot" animate={broke ? { rotate: 75, y: 30, opacity: [1, 1, 0] } : { rotate: 0 }} transition={{ rotate: { type: 'spring', stiffness: 120, damping: 10 }, y: { type: 'spring', stiffness: 120, damping: 10 }, opacity: { duration: 1.4, times: [0, 0.6, 1] } }} />
        <i className="cr-fflash__checker" />
      </div>
      <div className={`cr-fflash__runners ${many ? 'is-many' : ''}`}>
        {students.slice(0, MAX_SHOWN).map((s, i) => (
          <motion.div key={s.id} className="cr-fflash__runner"
            initial={still ? false : { x: '-75vw' }} animate={{ x: 0 }}
            transition={{ duration: 1.5, delay: i * 0.1, ease: [0.3, 0.1, 0.35, 1] }}>
            <motion.span className="cr-fflash__face" animate={still ? undefined : { y: [0, -22, 0, -22, 0, -22, 0, -14, 0] }} transition={{ duration: 1.5, delay: i * 0.1 }}>
              <Avatar a={s.avatar} />
              {medal && (
                <motion.span className="cr-fflash__medal" initial={still ? false : { y: -300, rotate: 0 }} animate={{ y: 0, rotate: [0, 14, -10, 6, -3, 0] }}
                  transition={{ y: { type: 'spring', stiffness: 220, damping: 14, delay: i * 0.08 }, rotate: { duration: 1.6, delay: 0.3 + i * 0.08 } }}>
                  <MedalIcon race={raceOf(s.finishes)} no={s.finishes} />
                </motion.span>
              )}
            </motion.span>
            <b className="cr-fflash__nm">{s.name}</b>
          </motion.div>
        ))}
        {students.length > MAX_SHOWN && <span className="cr-fflash__more">+{students.length - MAX_SHOWN} more</span>}
      </div>
      <motion.div className="cr-fflash__txt" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: still ? 0 : 1.9 }}>
        <h2>{many ? `${students.length} finishers – grade 5!` : 'Finish – grade 5!'}</h2>
        {many ? <p>{students.map((s) => s.name).join(', ')} · each gets a medal and a new track</p>
          : <p>{race.name} medal won · next level: <b>{next.name}</b></p>}
        {resurface && !many && <span className="cr-fflash__lvl">New track: {sfNew.name}</span>}
      </motion.div>
    </div>
  )
}

export default function FinishFlash({ students, metro, onDone }) {
  const still = useReducedMotion()
  const close = useAutoClose(onDone, (still ? 3200 : SHOW_MS) + (students.length > 1 ? 1200 : 0))
  const canvas = useRef(null)
  useConfetti(canvas, !still, SHOW_MS)
  const sounded = useRef(false)
  useEffect(() => { if (!sounded.current) { sounded.current = true; play(metro ? 'finish-metro' : 'finish-run') } }, [metro])
  return createPortal(
    <motion.div className={`cr-fflash ${metro ? 'is-metro' : 'is-run'}`} role="alert" aria-label={`Grade 5: ${students.map((s) => s.name).join(', ')}`} onClick={close}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.4 } }} transition={{ duration: 0.25 }}>
      {metro ? <MetroScene students={students} still={still} /> : <RunScene students={students} still={still} />}
      <canvas ref={canvas} className="cr-xflash__confetti" aria-hidden="true" />
    </motion.div>,
    document.body,
  )
}
