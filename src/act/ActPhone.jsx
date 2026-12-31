// Act it out – a tanár telefonja (/act/KÓD): titkos kártya + vezérlőgombok, belépés nélkül.
// ?peek=1: a laptop külön kis ablaka („Show card to actors”) – 5 mp-ig mutatja a kártyát, aztán bezárul.
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useAct, useLeft } from './actapi.js'
import { Actors } from './actors.jsx'
import './act.css'

const TEAMS = [['Red', '#D2483E'], ['Blue', '#3D6FC4'], ['Green', '#2E9A5B'], ['Gold', '#C98A12'], ['Purple', '#7D55C1'], ['Teal', '#2B9A9A']]
const teamsOf = (st) => (st.score.length > 1 ? TEAMS.slice(0, st.score.length).map(([n, c], t) => [st.names?.[t] || n, c]) : [])
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

// a képernyő ne aludjon el játék közben
function useWakeLock() {
  useEffect(() => {
    let lock = null
    const get = () => navigator.wakeLock?.request('screen').then((l) => { lock = l }).catch(() => {})
    get()
    const vis = () => { if (document.visibilityState === 'visible') get() }
    document.addEventListener('visibilitychange', vis)
    return () => { document.removeEventListener('visibilitychange', vis); lock?.release?.() }
  }, [])
}

function CodeForm() {
  const nav = useNavigate()
  const [v, setV] = useState('')
  const ok = /^[A-Za-z2-9]{6}$/.test(v.trim())
  return (
    <main className="actp actp--join">
      <form className="actp__join" onSubmit={(e) => { e.preventDefault(); if (ok) nav(`/act/${v.trim().toUpperCase()}`) }}>
        <Actors n={3} />
        <h1>Act it out</h1>
        <p>Type the code from the board.</p>
        <input value={v} onChange={(e) => setV(e.target.value.toUpperCase())} maxLength={6} autoCapitalize="characters" autoComplete="off" spellCheck="false" inputMode="text" aria-label="Game code" placeholder="ABC123" />
        <button className="actp__go" disabled={!ok}>Join</button>
      </form>
    </main>
  )
}

export default function ActPhone() {
  const { code: raw } = useParams()
  const code = String(raw || '').toUpperCase()
  if (!/^[A-HJ-NP-Z2-9]{6}$/.test(code)) return <CodeForm />
  const peek = new URLSearchParams(window.location.search).has('peek')
  return peek ? <Peek code={code} /> : <Controller code={code} />
}

function Peek({ code }) {
  const { st } = useAct(code, 'peek', 1000)
  const [left, setLeft] = useState(5)
  useEffect(() => {
    const id = setInterval(() => setLeft((l) => { if (l <= 1) { window.close(); return 0 } return l - 1 }), 1000)
    return () => clearInterval(id)
  }, [])
  const c = st?.card
  return (
    <main className="actp actp--peek">
      <p className="actp__peekhint">Actors only · closes in {left}</p>
      {c?.s ? <div className="actp__secret"><Actors n={c.n} /><p className="actp__scene">{c.s}</p></div> : <p className="actp__wait">{left > 0 ? 'Loading the card…' : ''}</p>}
    </main>
  )
}

function Controller({ code }) {
  const { st, err, act, offset } = useAct(code, 'phone', 1500)
  const left = useLeft(st, offset)
  useWakeLock()
  const [hide, setHide] = useState(false) // a kártya eltakarható, ha a diákok a válla fölött néznek

  if (err === 'gone') return <main className="actp"><div className="actp__msg"><h1>Game over</h1><p>This game has ended. Start a new one on the board.</p></div></main>
  if (!st) return <main className="actp"><div className="actp__msg"><p>{err ? 'Cannot reach the game – check the code and the connection.' : 'Connecting…'}</p></div></main>
  const c = st.card
  const solved = st.solvedBy != null
  return (
    <main className="actp">
      <header className="actp__head">
        <span className="actp__title">Act it out <small>{code}</small></span>
        <span className="actp__score">
          {teamsOf(st).map(([name, color], t) => <b key={name} style={{ '--tc': color }}>{name} <em>{st.score[t]}</em></b>)}
        </span>
      </header>
      {st.done ? (
        <div className="actp__msg"><h1>That’s all the cards!</h1><p>Press “Finish · who won?” on the board to give the winners their +½.</p></div>
      ) : (
        <>
          <p className="actp__meta">{st.rest === 1 ? 'Last card' : `${st.rest} cards left`} · Unit {c.u} · {c.d} · {c.n} actor{c.n > 1 ? 's' : ''}</p>
          <AnimatePresence mode="wait">
            <motion.section key={st.pos} className={`actp__card${hide ? ' is-hidden' : ''}`} initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -40, opacity: 0 }} onClick={() => setHide((h) => !h)}>
              {hide ? <p className="actp__tap">Tap to show the card</p> : (
                <>
                  <small className="actp__lbl">Secret scene · show it to the actors</small>
                  <p className="actp__scene">{c.s}</p>
                  <small className="actp__lbl">Answer</small>
                  <p className="actp__answer">{c.a}</p>
                  <p className="actp__keys"><span>Accept:</span> {c.k}</p>
                  <p className="actp__keys"><span>Grammar:</span> {c.g}</p>
                </>
              )}
            </motion.section>
          </AnimatePresence>
          <div className={`actp__clock${st.endsAt && left <= 10 ? ' is-low' : ''}${st.endsAt ? ' is-run' : ''}`}>
            <b>{mmss(left)}</b>
            {!st.revealed && (st.endsAt
              ? <button onClick={() => act('pause')}>Pause</button>
              : <button className="is-go" onClick={() => act('start')}>▶ Start timer</button>)}
          </div>
          {solved && <p className="actp__solved" style={{ '--tc': st.score.length > 1 ? TEAMS[st.solvedBy][1] : '#2E9A5B' }}>✓ {st.score.length > 1 ? `${st.names?.[st.solvedBy] || TEAMS[st.solvedBy][0]} got it` : 'Got it!'}</p>}
          <div className="actp__btns">
            {!solved && st.score.length === 1 && <button className="actp__ok" style={{ '--tc': '#2E9A5B' }} onClick={() => act('correct', { team: 0 })}>✓ Correct</button>}
            {!solved && teamsOf(st).map(([name, color], t) => <button key={name} className="actp__ok" style={{ '--tc': color }} onClick={() => act('correct', { team: t })}>✓ Correct · {name}</button>)}
            {!st.revealed && <button className="actp__soft" onClick={() => act('skip')}>Skip</button>}
            {!st.revealed && <button className="actp__soft" onClick={() => act('reveal')}>Reveal</button>}
            {st.revealed && <button className="actp__go" onClick={() => { setHide(false); act('next') }}>Next card →</button>}
          </div>
          <p className="actp__foot">Only a full sentence with the grammar counts. Skip puts the card back at the end.</p>
        </>
      )}
      {err === 'offline' && <p className="actp__offline">Reconnecting…</p>}
    </main>
  )
}
