import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import Avatar from './Avatar.jsx'
import { CrownIcon, CardMark } from './trackicons.jsx'
import { STEPS, CARD_PER_ONE, EXCEL_PER_FIVE, fmtSteps } from './track.js'

/*
  Kiválóság sárga lappal rendelkező diáknak – a diák dönt (kivetítve, teljes képernyőn):
  kiüt vele egy sárga lapot, VAGY felveszi a +½ lépést és halad tovább.
  A döntéshez szükséges számok (sárga lapok, kiválóságok, aktuális hely) lenyitható, másodlagos sávban.
  queue: [{ id, name, avatar, st }] – egyszerre egy diák; onPick(id, cancel), onClose() (Esc: nem ad semmit).
*/
export default function ExcelChoice({ queue, metro, onPick, onClose }) {
  const still = useReducedMotion()
  const cur = queue[0]
  const close = useRef(onClose)
  close.current = onClose
  useEffect(() => {
    const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close.current() } }
    window.addEventListener('keydown', esc, true)
    return () => window.removeEventListener('keydown', esc, true)
  }, [])
  if (!cur) return null
  const { st } = cur
  const excelNow = (st.excels % EXCEL_PER_FIVE) + 1
  const fiveNow = excelNow >= EXCEL_PER_FIVE
  return createPortal(
    <motion.div className="cr-xflash cr-xchoice" role="dialog" aria-modal="true" aria-label={`Excellence for ${cur.name} – choose`}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
      <div className="cr-xflash__rays" aria-hidden="true" />
      <AnimatePresence mode="wait">
        <motion.div key={cur.id} className="cr-xchoice__in" initial={still ? false : { y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -30, opacity: 0 }} transition={{ duration: 0.3 }}>
          <span className="cr-xchoice__who">
            <span className="cr-xchoice__av"><Avatar a={cur.avatar} /><CrownIcon on className="cr-xchoice__crown" /></span>
            <b>{cur.name}</b>
          </span>
          <h2>Excellence! Your choice:</h2>
          <div className="cr-xchoice__opts">
            <motion.button type="button" className="cr-xchoice__opt is-card" whileHover={still ? undefined : { y: -4 }} whileTap={{ scale: 0.97 }} onClick={() => onPick(cur.id, true)} autoFocus>
              <span className="cr-xchoice__ic is-cancel"><CardMark on /></span>
              <b>Cancel a yellow card</b>
              <small>{st.cardCount}/{CARD_PER_ONE} → {st.cardCount - 1}/{CARD_PER_ONE} · no step this time</small>
            </motion.button>
            <span className="cr-xchoice__or">or</span>
            <motion.button type="button" className="cr-xchoice__opt is-step" whileHover={still ? undefined : { y: -4 }} whileTap={{ scale: 0.97 }} onClick={() => onPick(cur.id, false)}>
              <span className="cr-xchoice__ic">+½</span>
              <b>Take +½ and move on</b>
              <small>{fmtSteps(st.pos)}/{STEPS} → {fmtSteps(st.pos + 0.5)}/{STEPS}{st.pos + 0.5 >= STEPS ? ' · finish!' : ''}</small>
            </motion.button>
          </div>
          <details className="cr-xchoice__more">
            <summary>Details</summary>
            <dl>
              <div><dt><CardMark on />Yellow cards this semester</dt><dd>{st.cardCount}/{CARD_PER_ONE}{st.cardOnes ? ` · ${st.cardOnes}× grade 1 so far` : ''}</dd></div>
              <div><dt><CrownIcon on />Excellence this semester</dt><dd>{excelNow}/{EXCEL_PER_FIVE} with this one{fiveNow ? ' – grade 5 for classwork!' : ''}</dd></div>
              <div><dt>{metro ? 'This trip' : 'This race'}</dt><dd>{fmtSteps(st.pos)}/{STEPS} steps{st.finishes ? ` · ${st.finishes} ${metro ? 'stamps' : 'medals'}` : ''}</dd></div>
            </dl>
            <p className="cr-xchoice__note">The excellence counts towards the grade 5 either way.</p>
          </details>
          <button type="button" className="cr-xchoice__skip" onClick={() => onClose()}>Not now{queue.length > 1 ? ` · ${queue.length - 1} more waiting` : ''}</button>
        </motion.div>
      </AnimatePresence>
    </motion.div>,
    document.body,
  )
}
