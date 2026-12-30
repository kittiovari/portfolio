import { useEffect, useMemo, useRef } from 'react'
import { useKept, useOnChange } from './gamesave.jsx'
import { FullScreen } from './ui.jsx'
import { useGameData } from './teamgame.jsx'
import { TeamScore, TeamsSetup, TurnBadge, useCurrentUnit, useTeamScore } from './teamscore.jsx'
import { diff } from './textdiff.js'
import { useBurst } from './celebrate.jsx'
import { Art } from './art.jsx'
import './correctme.css'
import './gamesetup.css'

// Correct me: a nyelvtani mondatbankból egy mondat a kivetítőn – vagy helyes, vagy hibás.
// Az osztály dönt (👍 / 👎, felállás…), aztán felfedés: a hibásnál a javított mondat, a javított szavak kiemelve.
const shuffle = (a) => [...a].sort(() => Math.random() - 0.5)

// szószintű eltérés (LCS): a javított mondat szavai – maradt / új (add) / törölt (del)
export function CorrectMeTool({ doc, day, onClose, onWin }) {
  const [unit, setUnit] = useKept('unit', Math.max(1, useCurrentUnit(doc, day)))
  const ts = useTeamScore(doc, day)
  const [data] = useGameData(unit)
  const bank = useMemo(() => data?.grammar || [], [data])
  const lessons = [...new Set(bank.map((g) => g.l))]
  const [off, setOff] = useKept('off', []) // kikapcsolt leckék
  const [count, setCount] = useKept('count', 10)
  const [deck, setDeck] = useKept('deck', null) // [{ g, wrong }]
  const [i, setI] = useKept('i', 0)
  // 0: szavazás (Right or wrong?) · 1: válasz · 2: javítás (csak hibásnál)
  const [shown, setShown] = useKept('shown', 0)
  // a soron lévő csapat (vagy az osztály) tippje: 'up' | 'down'; javításnál: 'fix' jó / 'nofix'
  const [said, setSaid] = useKept('said', null)
  const [, setFixed] = useKept('fixed', null)
  useOnChange(unit, () => setOff([]))

  const start = () => {
    const pool = shuffle(bank.filter((g) => !off.includes(g.l))).slice(0, count)
    // kb. kétharmad hibás, egyharmad helyes – hogy ne lehessen mindig „hibás”-t mondani
    setDeck(pool.map((g) => ({ g, wrong: Math.random() < 0.65 })))
    setI(0); setShown(0); setSaid(null); setFixed(null); ts.next(0, pool.length)
  }
  // egy lépés előre: válasz → (hibásnál) javítás → következő mondat
  const [burst, fire] = useBurst()
  // a csapat (osztály) tippje 👍 / 👎 → kiderül; jó tipp = pont, rossz tipp = a következő csapat jön
  const vote = (v) => {
    if (!deck || shown) return
    const w = deck[i].wrong
    const ok = (v === 'down') === w
    setSaid(v); setShown(1)
    if (ts.on) { ts.answer(ok); if (!ok) fire('oops', 'Not this time!') }
    else fire(ok ? 'yes' : 'oops', w ? 'Wrong!' : 'Right!')
  }
  // a hibás mondat javítása: a csapat elmondja, a tanár dönt (jó javítás = még egy pont), aztán a javított mondat
  const fix = (ok) => { setFixed(ok); setShown(2); if (ts.on && ok) ts.answer(true) }
  const nextOne = () => { if (i < deck.length - 1) { setI(i + 1); setShown(0); setSaid(null); setFixed(null); ts.next(i + 1, deck.length) } }
  const step = () => {
    if (!deck) return
    const w = deck[i].wrong
    if (shown === 0) return
    if (shown === 1 && w && said === 'down') { fix(null); return }
    if (shown === 1 && w) { setShown(2); return }
    nextOne()
  }
  const stepRef = useRef(step); stepRef.current = step
  const voteRef = useRef(vote); voteRef.current = vote
  useEffect(() => {
    if (!deck) return
    const k = (e) => {
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return
      if (e.code === 'Space' || e.code === 'ArrowRight') { e.preventDefault(); stepRef.current() }
      if (e.code === 'ArrowUp') { e.preventDefault(); voteRef.current('up') }
      if (e.code === 'ArrowDown') { e.preventDefault(); voteRef.current('down') }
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
          <header className="cr-cm__head">
            <span className="cr-tx__art"><Art name="grammar" className="cr-art" /></span>
            <p className="cr-full__kicker">Correct me!</p>
            <p className="cr-cm__lead">A sentence comes up. Is it right or wrong? With teams: Team A and Team B take turns. A good guess scores a point – and fixing a wrong sentence scores one more. A bad guess: the other team comes.</p>
          </header>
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
            {[6, 10, 16, 20].map((c) => <button key={c} className={`cr-cm__chip${count === c ? ' is-on' : ''}`} onClick={() => setCount(c)}>{c}</button>)}
          </div>
          <TeamsSetup ts={ts} n={Math.min(count, n)} />
          <button className="cr-cm__go" disabled={!n} onClick={start}>{data ? (n ? `Start · ${Math.min(count, n)} sentences` : 'No sentences for this unit') : 'Loading…'}</button>
        </div>
        <TeamScore ts={ts} turns doc={doc} day={day} game="Correct me!" onWin={onWin} />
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
        <TurnBadge ts={ts} />
        <p className={`cr-cm__sent${shown === 2 ? ' is-wrong' : ''}`}>{text}</p>
        {shown === 0 && <p className="cr-cm__ask">{ts.on ? `${['Team A', 'Team B'][ts.turn]}: right or wrong?` : 'Right or wrong?'}</p>}
        {shown > 0 && (
          <div className="cr-cm__verdict">
            <b>{cur.wrong ? '✗ Wrong' : '✓ Right!'}</b>
            {said && <p className="cr-cm__said">{((said === 'down') === cur.wrong) ? `${ts.on ? ['Team A', 'Team B'][ts.turn] : 'You'} said ${said === 'up' ? '👍' : '👎'} – correct!` : `${ts.on ? ['Team A', 'Team B'][ts.turn] : 'You'} said ${said === 'up' ? '👍' : '👎'} – not this time.`}</p>}
            {cur.wrong && shown === 1 && <p className="cr-cm__ask">{said === 'down' && ts.on ? `${['Team A', 'Team B'][ts.turn]}: correct it!` : 'Who can correct it?'}</p>}
            {cur.wrong && shown === 2 && <p className="cr-cm__fix">{diff(cur.g.bad, cur.g.ok).map((t, k) => (t.t === 'del' ? <del key={k}>{t.w}</del> : <span key={k} className={t.t === 'add' ? 'is-fix' : ''}>{t.w}</span>))}</p>}
          </div>
        )}
        <div className="cr-cm__btns">
          {shown === 0 && <>
            <button className="cr-cm__vote" onClick={() => vote('up')} aria-label="Right">👍<span>Right</span></button>
            <button className="cr-cm__vote" onClick={() => vote('down')} aria-label="Wrong">👎<span>Wrong</span></button>
          </>}
          {shown === 1 && cur.wrong && said === 'down' && ts.on && <>
            <button className="cr-cm__go" onClick={() => fix(true)}>✓ Fixed it (+1)</button>
            <button className="cr-cm__soft" onClick={() => fix(false)}>✗ Not quite</button>
          </>}
          {shown === 1 && cur.wrong && !(said === 'down' && ts.on) && <button className="cr-cm__go" onClick={step}>Show the correction <kbd>Space</kbd></button>}
          {(shown === 2 || (shown === 1 && !cur.wrong)) && (i < deck.length - 1
            ? <button className="cr-cm__go" data-swipe-next onClick={nextOne}>Next sentence{ts.on ? ` · ${['Team A', 'Team B'][ts.rhythm === 'alt' ? (i + 1) % 2 : i + 1 >= Math.ceil(deck.length / 2) ? 1 : 0]}` : ''} <kbd>Space</kbd></button>
            : ts.on ? <button className="cr-cm__go" onClick={() => ts.setStage('end')}>Finish · who won?</button> : <button className="cr-cm__go" onClick={() => setDeck(null)}>Finish</button>)}
          <button className="cr-cm__ghost" onClick={() => setDeck(null)}>Settings</button>
        </div>
      </div>
      <TeamScore ts={ts} turns doc={doc} day={day} game="Correct me!" onWin={onWin} />
      {burst}
    </FullScreen>
  )
}
