// Classroom language: a kifejezések kategóriánként kártyákon (angol + magyar, szint szerint szűrhető).
// Diákoldalon lap, a tanárnál kivetíthető teljes képernyő, ahol a „Phrase of the week” (max. 3) kiválasztható.
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FullScreen, Sheet } from './ui.jsx'
import { Art } from './art.jsx'
import { CLASS_LANG, LANG_CATS, langById } from './classlang.js'
import './classlang.css'

const CAT_ART = {
  'Asking for help': 'question', 'Not understanding': 'headphones', 'Asking about language': 'vocabulary',
  'Permission and organisation': 'ticket', 'Pair and group work': 'directions', 'Giving opinions': 'brain',
  'Agreeing and disagreeing': 'speaking', 'Buying time': 'relax', 'Checking answers': 'perfect_task',
  'Games and competition': 'trophy', 'Feedback to classmates': 'creative',
}
const CAT_BG = ['#FFF4D6', '#E7F0FA', '#F6E7EE', '#EAF4EC', '#F1EAF8', '#FDEBDD', '#E6F2F2']
const LEVELS = [['all', 'All levels'], ['A2', 'A2'], ['B1', 'B1'], ['B2', 'B2']]
export const MAX_POTW = 3

function Body({ potw = [], onToggle, big }) {
  const [lv, setLv] = useState('all')
  const [hu, setHu] = useState(true)
  const [cat, setCat] = useState('all')
  const list = CLASS_LANG.filter((x) => (lv === 'all' || x.lv === lv) && (cat === 'all' || x.cat === cat))
  const week = potw.map((id) => langById[id]).filter(Boolean)
  return (
    <div className={`cr-cl${big ? ' is-big' : ''}`}>
      {week.length > 0 && (
        <section className="cr-cl__week" aria-label="Phrases of the week">
          <span className="cr-cl__weektag">★ Phrase{week.length > 1 ? 's' : ''} of the week</span>
          <div>{week.map((x) => <p key={x.id}><b>{x.en}</b>{hu && <small>{x.hu}</small>}</p>)}</div>
        </section>
      )}
      <div className="cr-cl__filters">
        <div className="cr-cl__chips">{LEVELS.map(([v, t]) => <button key={v} type="button" className={lv === v ? 'is-on' : ''} onClick={() => setLv(v)}>{t}</button>)}</div>
        <div className="cr-cl__chips">
          <button type="button" className={cat === 'all' ? 'is-on' : ''} onClick={() => setCat('all')}>All topics</button>
          {LANG_CATS.map((c) => <button key={c} type="button" className={cat === c ? 'is-on' : ''} onClick={() => setCat(c)}>{c}</button>)}
        </div>
        <button type="button" className={`cr-cl__hu${hu ? ' is-on' : ''}`} onClick={() => setHu((h) => !h)}>{hu ? 'Hungarian: on' : 'Hungarian: off'}</button>
      </div>
      {onToggle && <p className="cr-cl__tip">Tap ☆ to choose up to {MAX_POTW} phrases of the week – they show in the corner of the board and on the class page.</p>}
      <div className="cr-cl__cats">
        {LANG_CATS.map((c, i) => {
          const items = list.filter((x) => x.cat === c)
          if (!items.length) return null
          return (
            <section key={c} className="cr-cl__cat" style={{ '--cb': CAT_BG[i % CAT_BG.length] }}>
              <h3><span className="cr-cl__ic"><Art name={CAT_ART[c] || 'speaking'} className="cr-art" /></span>{c}</h3>
              <ul>
                {items.map((x) => {
                  const on = potw.includes(x.id)
                  return (
                    <li key={x.id} className={on ? 'is-week' : ''}>
                      <span className="cr-cl__txt"><b>{x.en}</b>{hu && <small>{x.hu}</small>}</span>
                      <span className="cr-cl__lv">{x.lv}</span>
                      {onToggle && (
                        <button type="button" className={`cr-cl__star${on ? ' is-on' : ''}`} disabled={!on && potw.length >= MAX_POTW}
                          aria-pressed={on} aria-label={on ? 'Remove from phrases of the week' : 'Make it a phrase of the week'} title={on ? 'Phrase of the week' : potw.length >= MAX_POTW ? `Up to ${MAX_POTW}` : 'Phrase of the week'}
                          onClick={() => onToggle(x.id)}>{on ? '★' : '☆'}</button>
                      )}
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>
    </div>
  )
}

// diákoldal: lap
export function ClassLanguageSheet({ potw, onClose }) {
  return (
    <Sheet title="Classroom language" color="#2F6F73" wide onClose={onClose} className="cr-clsheet"
      icon={<span className="cr-herotile"><Art name="speaking" className="cr-art" /></span>}>
      <Body potw={potw} />
    </Sheet>
  )
}

// tanár: kivetíthető teljes képernyő + Phrase of the week kiválasztása
export function ClassLanguageScreen({ potw, onToggle, onClose }) {
  return (
    <FullScreen color="#24525A" onClose={onClose} className="cr-clscreen">
      <div className="cr-clscreen__wrap">
        <header className="cr-skg__head">
          <motion.span className="cr-skg__art" initial={{ scale: 0.6, rotate: -12 }} animate={{ scale: 1, rotate: -6 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }}><Art name="speaking" className="cr-art" /></motion.span>
          <div><h2>Classroom language</h2><p>Say it in English!</p></div>
        </header>
        <Body potw={potw} onToggle={onToggle} big />
      </div>
    </FullScreen>
  )
}

// a kivetítő sarkában: csak egy kis ★ gomb – kattintásra előjön a hét kifejezése, 20 mp múlva magától elbújik
export function PhraseCorner({ ids = [] }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => setOpen(false), 20000)
    return () => clearTimeout(t)
  }, [open])
  const week = ids.map((id) => langById[id]).filter(Boolean)
  if (!week.length) return null
  return (
    <div className={`cr-pcorner${open ? ' is-open' : ''}`}>
      <button type="button" className="cr-pcorner__tag" onClick={() => setOpen((o) => !o)} aria-expanded={open} title={open ? 'Hide' : 'Show the phrases of the week'}>
        {open ? '★ Phrases of the week' : '★'}
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul initial={{ opacity: 0, y: -8, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.95 }} onClick={() => setOpen(false)}>
            {week.map((x) => <li key={x.id}>{x.en}</li>)}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}

// diákoldal: kiemelt blokk
export function PhraseWeek({ ids = [], onMore }) {
  const week = ids.map((id) => langById[id]).filter(Boolean)
  if (!week.length) return null
  return (
    <section className="cr-pweek" aria-label="Phrases of the week">
      <div className="cr-pweek__top">
        <span className="cr-pweek__art"><Art name="speaking" className="cr-art" /></span>
        <span className="cr-pweek__tag">★ Phrase{week.length > 1 ? 's' : ''} of the week<small>use {week.length > 1 ? 'them' : 'it'} in class!</small></span>
      </div>
      <div className="cr-pweek__body">
        {week.map((x) => <p key={x.id}><b>{x.en}</b><small>{x.hu}</small></p>)}
      </div>
      {onMore && <button type="button" className="cr-pweek__more" onClick={onMore}>All phrases</button>}
    </section>
  )
}

// „Try to use” forrásaként (Speaking, Act it out): egy kategória néhány kifejezése
export const langPick = (cat, n = 3, not = []) => {
  const pool = CLASS_LANG.filter((x) => x.cat === cat && !not.includes(x.id))
  return [...pool].sort(() => Math.random() - 0.5).slice(0, n)
}
