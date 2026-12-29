import { useEffect, useMemo } from 'react'
import { useKept, useOnChange } from './gamesave.jsx'
import { FullScreen } from './ui.jsx'
import { unitOn, unitsSorted } from './quizlet.js'
import { useGameData } from './teamgame.jsx'
import { TeamScore } from './teamscore.jsx'
import { diff } from './textdiff.js'
import { useBurst } from './celebrate.jsx'
import './correctme.css'

// Correct me: a nyelvtani mondatbankból egy mondat a kivetítőn – vagy helyes, vagy hibás.
// Az osztály dönt (👍 / 👎, felállás…), aztán felfedés: a hibásnál a javított mondat, a javított szavak kiemelve.
const unitNo = (name) => Number(String(name || '').match(/(\d{1,2})/)?.[1]) || null
const shuffle = (a) => [...a].sort(() => Math.random() - 0.5)

// szószintű eltérés (LCS): a javított mondat szavai – maradt / új (add) / törölt (del)
export function CorrectMeTool({ doc, day, onClose, onWin }) {
  const units = [...new Set(unitsSorted(doc).map((u) => unitNo(u.name)).filter((n) => n >= 1 && n <= 8))]
  const now = unitNo(unitOn(doc, day)?.name)
  const [unit, setUnit] = useKept('unit', now >= 1 && now <= 8 ? now : units[units.length - 1] || 1)
  const [data] = useGameData(unit)
  const bank = useMemo(() => data?.grammar || [], [data])
  const lessons = [...new Set(bank.map((g) => g.l))]
  const [off, setOff] = useKept('off', []) // kikapcsolt leckék
  const [count, setCount] = useKept('count', 10)
  const [deck, setDeck] = useKept('deck', null) // [{ g, wrong }]
  const [i, setI] = useKept('i', 0)
  // 0: szavazás (Right or wrong?) · 1: válasz · 2: javítás (csak hibásnál)
  const [shown, setShown] = useKept('shown', 0)
  useOnChange(unit, () => setOff([]))

  const start = () => {
    const pool = shuffle(bank.filter((g) => !off.includes(g.l))).slice(0, count)
    // kb. kétharmad hibás, egyharmad helyes – hogy ne lehessen mindig „hibás”-t mondani
    setDeck(pool.map((g) => ({ g, wrong: Math.random() < 0.65 })))
    setI(0); setShown(0)
  }
  // egy lépés előre: válasz → (hibásnál) javítás → következő mondat
  const [burst, fire] = useBurst()
  const step = () => {
    if (!deck) return
    const w = deck[i].wrong
    if (shown === 0) { setShown(1); fire(w ? 'oops' : 'yes', w ? 'Wrong!' : 'Right!'); return }
    if (shown === 1 && w) { setShown(2); return }
    if (i < deck.length - 1) { setI(i + 1); setShown(0) }
  }
  useEffect(() => {
    if (!deck) return
    const k = (e) => {
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return
      if (e.code === 'Space' || e.code === 'ArrowRight') { e.preventDefault(); step() }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deck, i, shown])

  if (!deck) {
    const n = bank.filter((g) => !off.includes(g.l)).length
    return (
      <FullScreen color="#1F5E54" onClose={onClose} className="cr-cm">
        <div className="cr-cm__setup">
          <p className="cr-full__kicker">Correct me!</p>
          <p className="cr-cm__lead">A sentence comes up. Is it right or wrong? Thumbs up or down – then we fix it together.</p>
          <div className="cr-cm__row">
            <span className="cr-cm__lbl">Unit</span>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((u) => <button key={u} className={`cr-cm__chip${unit === u ? ' is-on' : ''}`} onClick={() => setUnit(u)}>{u}</button>)}
          </div>
          {lessons.length > 0 && (
            <div className="cr-cm__row">
              <span className="cr-cm__lbl">Grammar</span>
              {lessons.map((l) => {
                const pts = [...new Set(bank.filter((g) => g.l === l).map((g) => g.pt.replace(/ \+ .*/, '')))].join(', ')
                return <button key={l} className={`cr-cm__chip${off.includes(l) ? '' : ' is-on'}`} onClick={() => setOff((o) => (o.includes(l) ? o.filter((x) => x !== l) : [...o, l]))}>{l} · {pts}</button>
              })}
            </div>
          )}
          <div className="cr-cm__row">
            <span className="cr-cm__lbl">Sentences</span>
            {[5, 10, 15].map((c) => <button key={c} className={`cr-cm__chip${count === c ? ' is-on' : ''}`} onClick={() => setCount(c)}>{c}</button>)}
          </div>
          <button className="cr-cm__go" disabled={!n} onClick={start}>{data ? (n ? `Start · ${Math.min(count, n)} sentences` : 'No sentences for this unit') : 'Loading…'}</button>
        </div>
      </FullScreen>
    )
  }

  const cur = deck[i]
  const text = cur.wrong ? cur.g.bad : cur.g.ok
  return (
    <FullScreen color={shown > 0 ? (cur.wrong ? '#A63A32' : '#2E7D4F') : '#1F5E54'} onClose={onClose} className="cr-cm">
      <div className="cr-cm__play">
        <div className="cr-cm__top">
          <span>Unit {unit} · {cur.g.pt}</span>
          <span className="cr-cm__dots">{deck.map((_, k) => <i key={k} className={k < i ? 'is-done' : k === i ? 'is-now' : ''} />)}</span>
        </div>
        <p className={`cr-cm__sent${shown === 2 ? ' is-wrong' : ''}`}>{text}</p>
        {shown === 0 && <p className="cr-cm__ask">Right or wrong? <span>👍 / 👎</span></p>}
        {shown > 0 && (
          <div className="cr-cm__verdict">
            <b>{cur.wrong ? '✗ Wrong' : '✓ Right!'}</b>
            {cur.wrong && shown === 1 && <p className="cr-cm__ask">Who can correct it?</p>}
            {cur.wrong && shown === 2 && <p className="cr-cm__fix">{diff(cur.g.bad, cur.g.ok).map((t, k) => (t.t === 'del' ? <del key={k}>{t.w}</del> : <span key={k} className={t.t === 'add' ? 'is-fix' : ''}>{t.w}</span>))}</p>}
          </div>
        )}
        <div className="cr-cm__btns">
          {shown === 0
            ? <button className="cr-cm__go" onClick={step}>Show answer <kbd>Space</kbd></button>
            : shown === 1 && cur.wrong
              ? <button className="cr-cm__go" onClick={step}>Show the correction <kbd>Space</kbd></button>
              : i < deck.length - 1
                ? <button className="cr-cm__go" onClick={step}>Next sentence <kbd>Space</kbd></button>
                : <button className="cr-cm__go" onClick={() => setDeck(null)}>Finish</button>}
          <button className="cr-cm__ghost" onClick={() => setDeck(null)}>Settings</button>
        </div>
      </div>
      <TeamScore doc={doc} day={day} game="Correct me!" onWin={onWin} />
      {burst}
    </FullScreen>
  )
}
