import { useEffect, useMemo, useRef } from 'react'
import { useKept, useOnChange } from './gamesave.jsx'
import { FullScreen } from './ui.jsx'
import { useGameData } from './teamgame.jsx'
import { GameStart, Hints, Judge, TeamScore, TurnBadge, nextLabel, unitLabel, useCurrentUnit, useTeamScore, useUnits } from './teamscore.jsx'
import { diff } from './textdiff.js'
import { Art } from './art.jsx'
import './correctme.css'
import './gamesetup.css'

// Correct me: a nyelvtani mondatbankból egy mondat a kivetítőn – vagy helyes, vagy hibás.
// Az osztály dönt (👍 / 👎, felállás…), aztán felfedés: a hibásnál a javított mondat, a javított szavak kiemelve.
const shuffle = (a) => [...a].sort(() => Math.random() - 0.5)

// szószintű eltérés (LCS): a javított mondat szavai – maradt / új (add) / törölt (del)
// tippek: hibás mondatnál a hibás rész, aztán a javítás kezdőbetűje; helyes mondatnál csak egy semleges tanács
function hintsFor(cur) {
  if (!cur.wrong) return ['Check the verb forms and the word order carefully.']
  const d = diff(cur.g.bad, cur.g.ok)
  const del = d.filter((t) => t.t === 'del').map((t) => t.w)
  const add = d.filter((t) => t.t === 'add').map((t) => t.w)
  return [
    del.length ? `Look at: “${del.join(' ')}”` : 'Something is missing from this sentence.',
    ...(add.length ? [`The correct form starts with “${add[0][0]}”`] : ['Something here should go.']),
  ]
}

export function CorrectMeTool({ doc, day, onClose, onWin }) {
  const [unit, setUnit] = useUnits(Math.max(1, useCurrentUnit(doc, day)))
  const ts = useTeamScore(doc, day, { forms: ['class', 'teams'], steal: true, convince: true })
  const [data] = useGameData(unit)
  const bank = useMemo(() => data?.grammar || [], [data])
  const lessons = [...new Set(bank.map((g) => g.l))]
  const [off, setOff] = useKept('off', []) // kikapcsolt leckék
  const [count, setCount] = useKept('count', 10)
  const [deck, setDeck] = useKept('deck', null) // [{ g, wrong }]
  const [i, setI] = useKept('i', 0)
  const [shown, setShown] = useKept('shown', false)
  useOnChange(unit, () => setOff([]))

  const start = () => {
    const pool = shuffle(bank.filter((g) => !off.includes(g.l))).slice(0, count)
    // kb. kétharmad hibás, egyharmad helyes – hogy ne lehessen mindig „hibás”-t mondani
    setDeck(pool.map((g) => ({ g, wrong: Math.random() < 0.65 })))
    setI(0); setShown(false); ts.start()
  }
  // a csapat elmondja: jó vagy rossz – és ha rossz, a javítást; a tanár dönt (rossznál a következő csapat lophat),
  // a végén a megoldás (a javított szavak kiemelve)
  const open = deck ? (ts.on ? ts.q.done : shown) : false
  const nextOne = () => { if (i < deck.length - 1) { setI(i + 1); setShown(false); ts.next(i + 1) } }
  const nextRef = useRef(nextOne); nextRef.current = nextOne
  const openRef = useRef(open); openRef.current = open
  useEffect(() => {
    if (!deck) return
    const k = (e) => {
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return
      if ((e.code === 'Space' || e.code === 'ArrowRight') && openRef.current) { e.preventDefault(); nextRef.current() }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [deck])

  if (!deck) {
    const n = bank.filter((g) => !off.includes(g.l)).length
    return (
      <FullScreen color="#1F5E54" onClose={onClose} className="cr-cm">
        <div className="cr-cm__setup">
          <header className="cr-cm__head">
            <span className="cr-tx__art"><Art name="grammar" className="cr-art" /></span>
            <p className="cr-full__kicker">Correct me!</p>
            <p className="cr-cm__lead">A sentence comes up. Right or wrong? If it’s wrong, correct it. With teams: the teams take turns; a wrong answer – the next team can steal.</p>
          </header>
          <div className="cr-cm__row">
            <span className="cr-cm__lbl">Units</span>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((u) => <button key={u} className={`cr-cm__chip${unit.includes(u) ? ' is-on' : ''}`} onClick={() => setUnit(u)}>{u}</button>)}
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
          <GameStart ts={ts} doc={doc} />
          <button className="cr-cm__go" disabled={!n} onClick={start}>{data ? (n ? `Start · ${Math.min(count, n)} sentences` : 'No sentences for this unit') : 'Loading…'}</button>
        </div>
        <TeamScore ts={ts} turns doc={doc} day={day} game="Correct me!" onWin={onWin} />
      </FullScreen>
    )
  }

  const cur = deck[i]
  const text = cur.wrong ? cur.g.bad : cur.g.ok
  return (
    <FullScreen color={open ? (cur.wrong ? '#A63A32' : '#2E7D4F') : ts.on ? ts.color(ts.who) : '#1F5E54'} onClose={onClose} className="cr-cm">
      <div className="cr-cm__play">
        <div className="cr-cm__top">
          <span>{unitLabel(unit)} · {cur.g.pt}</span>
          <span className="cr-cm__dots">{deck.map((_, k) => <i key={k} className={k < i ? 'is-done' : k === i ? 'is-now' : ''} />)}</span>
        </div>
        <TurnBadge ts={ts} />
        <p className={`cr-cm__sent${open && cur.wrong ? ' is-wrong' : ''}`}>{text}</p>
        {!open && <p className="cr-cm__ask">Right or wrong? If it’s wrong – correct it!</p>}
        {open && (
          <div className="cr-cm__verdict">
            <b>{cur.wrong ? '✗ Wrong' : '✓ Right!'}</b>
            {cur.wrong && <p className="cr-cm__fix">{diff(cur.g.bad, cur.g.ok).map((t, k) => (t.t === 'del' ? <del key={k}>{t.w}</del> : <span key={k} className={t.t === 'add' ? 'is-fix' : ''}>{t.w}</span>))}</p>}
          </div>
        )}
        {!ts.on && !shown
          ? <div className="cr-cm__btns">
            <Hints hints={hintsFor(cur)} keyId={i} />
            <button className="cr-cm__vote" onClick={() => { setShown(true); ts.fire(cur.wrong ? 'oops' : 'yes', cur.wrong ? 'Wrong!' : 'Right!') }} aria-label="Right"><Art name="thumb" className="cr-art" /><span>Right</span></button>
            <button className="cr-cm__vote" onClick={() => { setShown(true); ts.fire(cur.wrong ? 'yes' : 'oops', cur.wrong ? 'Wrong!' : 'Right!') }} aria-label="Wrong"><Art name="thumb" className="cr-art is-down" /><span>Wrong</span></button>
          </div>
          : <Judge ts={ts} shown={shown} onShow={() => setShown(true)} hints={hintsFor(cur)} hintKey={i} />}
        <div className="cr-cm__btns">
          {open && (i < deck.length - 1
            ? <button className="cr-cm__go" data-swipe-next onClick={nextOne}>Next sentence{nextLabel(ts, i + 1)} <kbd>Space</kbd></button>
            : ts.on ? <button className="cr-cm__go" onClick={() => ts.setStage('end')}>Finish · who won?</button> : <button className="cr-cm__go" onClick={() => setDeck(null)}>Finish</button>)}
          <button className="cr-cm__ghost" onClick={() => setDeck(null)}>Settings</button>
        </div>
      </div>
      <TeamScore ts={ts} turns doc={doc} day={day} game="Correct me!" onWin={onWin} />
    </FullScreen>
  )
}
