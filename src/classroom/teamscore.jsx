import { useMemo, useState } from 'react'
import Avatar from './Avatar.jsx'
import { play } from './ui.jsx'
import { isAbsent, makeGroupsByCount, projName, sortStudents } from './model.js'
import './teamscore.css'

// Opcionális Team A / Team B pontszámláló bármelyik osztályjátékhoz.
// Bekapcsoláskor a jelen lévő diákok két csapatra oszlanak (sorsolás, kattintással át lehet tenni valakit),
// a végén a győztes csapat (döntetlennél mindkettő) „Game win +½” lépést kap – ugyanaz, mint a Jeopardy-győzelem.
const TEAMS = [['Team A', '#D2483E'], ['Team B', '#3D6FC4']]

export function TeamScore({ doc, day, game, onWin }) {
  const present = useMemo(() => sortStudents(doc.students || []).filter((s) => !isAbsent(doc, s.id, day)), [doc, day])
  const byId = Object.fromEntries(present.map((s) => [s.id, s]))
  const [stage, setStage] = useState('off') // off | setup | on | end
  const [split, setSplit] = useState(null)
  const [score, setScore] = useState([0, 0])
  const [given, setGiven] = useState(false)
  const draw = () => setSplit(makeGroupsByCount(present.map((s) => s.id), 2))
  const open = () => { if (!split) draw(); setStage('setup') }
  const move = (id) => setSplit(([a, b]) => (a.includes(id) ? [a.filter((x) => x !== id), [...b, id]] : [[...a, id], b.filter((x) => x !== id)]))
  const add = (t, d) => { setScore((s) => s.map((v, i) => (i === t ? Math.max(0, v + d) : v))); if (d > 0) play('positive') }
  const top = Math.max(...score)
  const win = top > 0 ? [0, 1].filter((i) => score[i] === top) : []
  const give = () => {
    if (given || !win.length) return
    onWin?.(win.flatMap((i) => split[i]), `${game} · ${win.map((i) => TEAMS[i][0]).join(' & ')}`)
    setGiven(true)
  }
  const reset = () => { setScore([0, 0]); setGiven(false); setStage('on') }

  if (stage === 'off') return <button className="cr-ts__open" onClick={open}>Team A / Team B score</button>

  if (stage === 'setup' && split) {
    return (
      <div className="cr-ts__sheet" role="dialog" aria-label="Teams">
        <p className="cr-ts__title">Two teams <small>click a student to move them</small></p>
        <div className="cr-ts__cols">
          {TEAMS.map(([name, color], t) => (
            <div key={name} style={{ '--tc': color }}>
              <b>{name} <small>{split[t].length}</small></b>
              <ul>{split[t].filter((id) => byId[id]).map((id) => <li key={id}><button onClick={() => move(id)}><Avatar a={byId[id].avatar} /><span>{projName(byId[id], doc.students)}</span></button></li>)}</ul>
            </div>
          ))}
        </div>
        <div className="cr-ts__row">
          <button className="cr-ts__go" onClick={() => setStage('on')}>Start scoring</button>
          <button className="cr-ts__ghost" onClick={draw}>↻ Shuffle</button>
          <button className="cr-ts__ghost" onClick={() => setStage(score[0] || score[1] ? 'on' : 'off')}>Cancel</button>
        </div>
      </div>
    )
  }

  if (stage === 'end') {
    return (
      <div className="cr-ts__sheet" role="dialog" aria-label="Result">
        <p className="cr-ts__title">{win.length === 2 ? 'It’s a draw!' : win.length ? `${TEAMS[win[0]][0]} wins!` : 'No points yet'}</p>
        <p className="cr-ts__final">{TEAMS.map(([name, color], t) => <span key={name} style={{ '--tc': color }}>{name} <b>{score[t]}</b></span>)}</p>
        <div className="cr-ts__row">
          {win.length > 0 && <button className="cr-ts__go" onClick={give} disabled={given}>{given ? '✓ +½ given' : `Game win +½ · ${win.flatMap((i) => split[i]).length} students`}</button>}
          <button className="cr-ts__ghost" onClick={reset}>New game</button>
          <button className="cr-ts__ghost" onClick={() => setStage('on')}>Back</button>
        </div>
      </div>
    )
  }

  return (
    <div className="cr-ts__bar">
      {TEAMS.map(([name, color], t) => (
        <span key={name} className="cr-ts__team" style={{ '--tc': color }}>
          <button onClick={() => add(t, -1)} aria-label={`${name} minus one`}>−</button>
          <b title={split[t].map((id) => byId[id] && projName(byId[id], doc.students)).filter(Boolean).join(', ')}>{name.replace('Team ', '')} <em>{score[t]}</em></b>
          <button onClick={() => add(t, 1)} aria-label={`${name} plus one`}>+</button>
        </span>
      ))}
      <button className="cr-ts__ghost" onClick={() => setStage('setup')}>Teams</button>
      <button className="cr-ts__go" onClick={() => setStage('end')}>Finish</button>
    </div>
  )
}
