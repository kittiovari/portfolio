import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import Avatar from './Avatar.jsx'
import { CrownIcon, CardMark, TicketIcon } from './trackicons.jsx'
import { STEPS, CARD_PER_ONE, EXCEL_PER_FIVE, QUIZ_STEPS, fmtSteps } from './track.js'

/*
  Teljes képernyős döntés (kivetítve) – a diák választ két lehetőség közül; a döntéshez szükséges
  számok lenyitható, másodlagos sávban. Egyszerre egy diák; Esc / „Not now”: nem történik semmi.
  queue: [{ id, name, avatar, st, mode, gkey? }]
    mode 'card':  kiválóság sárga lappal – kiüt egy sárga lapot VAGY +½ lépés         → onPick(id, 'cancel' | 'step')
    mode 'five':  az 5. kiválóság – naplós 5-ös VAGY egy röpdolgozat-kihagyás           → onPick(id, 'grade' | 'skip')
    mode 'quiz':  10 lépés beváltása egy röpdolgozat-kihagyásra, illetve egy meglévő felhasználása → onPick(id, 'buy' | 'use')
*/
function optionsOf(cur, metro) {
  const { st, mode } = cur
  const unit = metro ? 'stops' : 'km'
  const excelNow = (st.excels % EXCEL_PER_FIVE) + 1
  if (mode === 'five') return {
    icon: <CrownIcon on className="cr-xchoice__crown" />,
    title: `${EXCEL_PER_FIVE}th excellence! Your choice:`,
    opts: [
      { key: 'grade', cls: 'is-step', ic: <span className="cr-xchoice__five">5</span>, b: 'Grade 5 for classwork', small: 'goes into e-KRÉTA' },
      { key: 'skip', cls: 'is-quiz', ic: <TicketIcon on />, b: 'Skip a mini test', small: `saved until you use it${st.skipsLeft ? ` · you have ${st.skipsLeft}` : ''}` },
    ],
    note: 'Either way the excellence counter starts again from 0/5.',
  }
  if (mode === 'quiz') {
    const can = st.pos >= QUIZ_STEPS
    return {
      icon: <TicketIcon on className="cr-xchoice__crown is-ticket" />,
      title: 'Mini test skip',
      opts: [
        { key: 'buy', cls: 'is-quiz', ic: <span className="cr-xchoice__minus">−{QUIZ_STEPS}</span>, b: `Swap ${QUIZ_STEPS} steps for a skip`, disabled: !can,
          small: can ? `${fmtSteps(st.pos)}/${STEPS} → ${fmtSteps(st.pos - QUIZ_STEPS)}/${STEPS} ${unit}` : `needs ${QUIZ_STEPS} steps on this ${metro ? 'trip' : 'race'} · now ${fmtSteps(st.pos)}` },
        { key: 'use', cls: 'is-step', ic: <TicketIcon on />, b: 'Use a skip for today’s mini test', disabled: !st.skipsLeft,
          small: st.skipsLeft ? `${st.skipsLeft} → ${st.skipsLeft - 1} left` : 'no skip saved yet' },
      ],
      note: `A skip comes from ${QUIZ_STEPS} steps on the track or from every ${EXCEL_PER_FIVE}th excellence.`,
    }
  }
  return {
    icon: <CrownIcon on className="cr-xchoice__crown" />,
    title: 'Excellence! Your choice:',
    opts: [
      { key: 'cancel', cls: 'is-card', ic: <span className="cr-xchoice__ic is-cancel"><CardMark on /></span>, raw: true, b: 'Cancel a yellow card', small: `${st.cardCount}/${CARD_PER_ONE} → ${st.cardCount - 1}/${CARD_PER_ONE} · no step this time` },
      { key: 'step', cls: 'is-step', ic: '+½', b: 'Take +½ and move on', small: `${fmtSteps(st.pos)}/${STEPS} → ${fmtSteps(st.pos + 0.5)}/${STEPS}${st.pos + 0.5 >= STEPS ? ' · finish!' : ''}` },
    ],
    note: `The excellence counts towards the ${EXCEL_PER_FIVE}th either way${excelNow >= EXCEL_PER_FIVE ? ' – and this is the 5th!' : '.'}`,
  }
}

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
  const o = optionsOf(cur, metro)
  const excelNow = cur.mode === 'five' ? EXCEL_PER_FIVE : cur.mode === 'card' ? (st.excels % EXCEL_PER_FIVE) + 1 : st.excels % EXCEL_PER_FIVE
  const first = o.opts.findIndex((x) => !x.disabled)
  return createPortal(
    <motion.div className={`cr-xflash cr-xchoice is-${cur.mode || 'card'}`} role="dialog" aria-modal="true" aria-label={`${o.title} – ${cur.name}`}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
      <div className="cr-xflash__rays" aria-hidden="true" />
      <AnimatePresence mode="wait">
        <motion.div key={`${cur.id}-${cur.mode}`} className="cr-xchoice__in" initial={still ? false : { y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -30, opacity: 0 }} transition={{ duration: 0.3 }}>
          <span className="cr-xchoice__who">
            <span className="cr-xchoice__av"><Avatar a={cur.avatar} />{o.icon}</span>
            <b>{cur.name}</b>
          </span>
          <h2>{o.title}</h2>
          <div className="cr-xchoice__opts">
            {o.opts.map((x, i) => [
              i > 0 && <span key={`or${i}`} className="cr-xchoice__or">or</span>,
              <motion.button key={x.key} type="button" className={`cr-xchoice__opt ${x.cls}`} disabled={x.disabled} whileHover={still || x.disabled ? undefined : { y: -4 }} whileTap={x.disabled ? undefined : { scale: 0.97 }}
                onClick={() => onPick(cur.id, x.key)} autoFocus={i === first}>
                {x.raw ? x.ic : <span className="cr-xchoice__ic">{x.ic}</span>}
                <b>{x.b}</b>
                <small>{x.small}</small>
              </motion.button>,
            ])}
          </div>
          <details className="cr-xchoice__more">
            <summary>Details</summary>
            <dl>
              <div><dt><CardMark on />Yellow cards this semester</dt><dd>{st.cardCount}/{CARD_PER_ONE}{st.cardOnes ? ` · ${st.cardOnes}× grade 1 so far` : ''}</dd></div>
              <div><dt><CrownIcon on />Excellence this semester</dt><dd>{excelNow}/{EXCEL_PER_FIVE}{cur.mode === 'card' ? ' with this one' : ''}{st.excelFives ? ` · ${st.excelFives}× reached 5` : ''}</dd></div>
              <div><dt><TicketIcon on />Mini test skips</dt><dd>{st.skipsLeft || 0} saved{st.skips?.some((k) => k.used) ? ` · ${st.skips.filter((k) => k.used).length} used` : ''}</dd></div>
              <div><dt>{metro ? 'This trip' : 'This race'}</dt><dd>{fmtSteps(st.pos)}/{STEPS} steps{st.finishes ? ` · ${st.finishes} ${metro ? 'stamps' : 'medals'}` : ''}</dd></div>
            </dl>
            <p className="cr-xchoice__note">{o.note}</p>
          </details>
          {cur.mode === 'quiz' && (st.skipsLeft > 0 || st.skips?.some((k) => k.used)) && (() => {
            const last = [...(st.skips || [])].reverse().find((k) => !k.used)
            return (
              <span className="cr-xchoice__back">
                {last && <button type="button" onClick={() => onPick(cur.id, 'giveback')}>↩ Give back a skip <small>{last.from === 'steps' ? `+${QUIZ_STEPS} steps back on the track` : 'the grade 5 goes to e-KRÉTA instead'}</small></button>}
                {st.skips?.some((k) => k.used) && <button type="button" onClick={() => onPick(cur.id, 'unuse')}>↩ Undo the last use <small>the skip is saved again</small></button>}
              </span>
            )
          })()}
          <button type="button" className="cr-xchoice__skip" onClick={() => onClose()}>Not now{queue.length > 1 ? ` · ${queue.length - 1} more waiting` : ''}</button>
        </motion.div>
      </AnimatePresence>
    </motion.div>,
    document.body,
  )
}
