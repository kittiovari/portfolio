import { createContext, useContext, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Avatar from './Avatar.jsx'
import { getPlan, isAbsent, makeGroupsByCount, projName, sortStudents } from './model.js'
import { unitOn, unitsSorted } from './quizlet.js'
import { Finale, useBurst } from './celebrate.jsx'
import { useKept } from './gamesave.jsx'
import './teamscore.css'

// Opcionális Team A / Team B pontszámláló bármelyik osztályjátékhoz.
// - A csapatbeosztás az órához (a nap dátumához) mentődik: a játékok között váltva, és dupla órán is ugyanaz marad,
//   de a „Teams” gombbal bármikor át lehet rendezni / újra lehet sorsolni.
// - Ha aznap még nincs csapat, a gomb felkínálja a sorsolást.
// - A körös játékok (Correct me, Sound Code, Stress patterns, Sentence race, Sentence order…) a soron lévő csapatnak
//   adják a pontot: váltakozva (mint a teniszben) vagy blokkokban (előbb az egyik csapat kérdései, aztán a másiké).
// - A végén a győztes csapat (döntetlennél mindkettő) „Game win +½” lépést kap – ugyanaz, mint a Jeopardy-győzelem.
export const TEAMS = [['Team A', '#D2483E'], ['Team B', '#3D6FC4']]

// a tanári oldal adja: a csoport dokumentuma és a mentés (a csapatok és a „már volt” jelölések ide kerülnek)
export const GameEnv = createContext(null)
export const useGameEnv = () => useContext(GameEnv)

// az óra unitja: az óraterv / tanmenet lecke-kódjából (pl. „4.2” → 4), különben a dátum szerint futó unit,
// különben a legutóbb elkezdett unit
const unitNo = (name) => { const m = String(name || '').match(/(\d{1,2})/); return m ? Number(m[1]) : null }
export function currentUnit(doc, day, lesson) {
  const code = (t) => String(t || '').match(/\b(\d{1,2})\.\d{1,2}\b/)?.[1]
  const key = lesson || day
  const fromLesson = key && (code(getPlan(doc, key)?.title) || String(doc.syllabus?.[key]?.secs?.[0] || '').split('.')[0] || code(doc.syllabus?.[key]?.t))
  const n = Number(fromLesson)
  if (fromLesson && n >= 0 && n <= 8) return n
  const d = String(day || '').slice(0, 10)
  const on = unitNo(unitOn(doc, d)?.name)
  if (on != null && on <= 8) return on
  const past = unitsSorted(doc).filter((u) => u.from && u.from <= d).map((u) => unitNo(u.name)).filter((x) => x != null && x <= 8)
  return past.length ? past[past.length - 1] : 1
}
export function useCurrentUnit(doc, day) {
  const env = useGameEnv()
  return currentUnit(doc, day, env?.lesson)
}

// „már volt ezzel az osztállyal”: doc.used[game][id] = a nap dátuma
export function useUsed(game) {
  const env = useGameEnv()
  const used = env?.doc?.used?.[game] || {}
  const mark = (id) => {
    if (!env?.update || !id) return
    const d = String(env.lesson || '').slice(0, 10) || new Date().toISOString().slice(0, 10)
    if (used[id] === d) return
    env.update((doc) => ({ ...doc, used: { ...(doc.used || {}), [game]: { ...(doc.used?.[game] || {}), [id]: d } } }))
  }
  return [used, mark]
}

const KEEP_DAYS = 40
// az aznapi csapatok: [split, mentés]
export function useLessonTeams(day) {
  const env = useGameEnv()
  const d = String(day || '').slice(0, 10)
  const saved = env?.doc?.teams?.[d] || null
  const save = (split) => {
    if (!env?.update || !d) return
    env.update((doc) => {
      const cut = new Date(`${d}T12:00`); cut.setDate(cut.getDate() - KEEP_DAYS)
      const old = Object.fromEntries(Object.entries(doc.teams || {}).filter(([k]) => k >= cut.toISOString().slice(0, 10)))
      return { ...doc, teams: { ...old, [d]: split } }
    })
  }
  return [saved, save]
}

// a pontozó állapota (a játék kezeli, ha körökben kell pontot adni)
export function useTeamScore(doc, day) {
  const present = useMemo(() => sortStudents(doc.students || []).filter((s) => !isAbsent(doc, s.id, day)), [doc, day])
  const byId = useMemo(() => Object.fromEntries(present.map((s) => [s.id, s])), [present])
  const [saved, save] = useLessonTeams(day)
  // a mentett csapatból csak a ma jelen lévők; az újonnan érkezők a kisebb csapatba kerülnek
  const fromSaved = () => {
    if (!saved) return null
    const ids = new Set(present.map((s) => s.id))
    const out = saved.slice(0, 2).map((t) => t.filter((id) => ids.has(id)))
    while (out.length < 2) out.push([])
    present.forEach((s) => { if (!out.some((t) => t.includes(s.id))) (out[0].length <= out[1].length ? out[0] : out[1]).push(s.id) })
    return out
  }
  const [stage, setStage] = useKept('ts-stage', () => (saved ? 'on' : 'off')) // off | setup | on | end
  const [split, setSplit] = useKept('ts-split', fromSaved)
  const [score, setScore] = useKept('ts-score', [0, 0])
  const [turn, setTurn] = useKept('ts-turn', 0)
  const [rhythm, setRhythm] = useKept('ts-rhythm', 'alt') // alt: váltakozva · block: előbb az egyik csapat, aztán a másik
  const [given, setGiven] = useState(false)
  const [burst, fire] = useBurst()
  const on = stage === 'on' && !!split
  const draw = () => setSplit(makeGroupsByCount(present.map((s) => s.id), 2))
  const add = (t, d, why) => { setScore((s) => s.map((v, i) => (i === t ? Math.max(0, v + d) : v))); if (d > 0) fire('yes', why || `+1 ${TEAMS[t][0].replace('Team ', '')}`) }
  return {
    present, byId, stage, setStage, split, setSplit, score, setScore, turn, setTurn, rhythm, setRhythm, given, setGiven, burst, draw, add, on,
    hasSaved: !!saved,
    open: () => { if (!split) setSplit(fromSaved() || makeGroupsByCount(present.map((s) => s.id), 2)); setStage('setup') },
    start: () => { save(split); setStage('on') },
    // a soron lévő csapat válaszolt: jó → pont
    answer: (ok) => { if (on && ok) add(turn, 1, `+1 ${TEAMS[turn][0]}`) },
    // a következő kérdés (k. a total-ból): váltakozva minden kérdés után, blokkban a felénél vált
    // a k. kérdés (0-tól) csapata: váltakozva páros/páratlan, blokkban az első fele A, a második B
    next: (k, total) => setTurn(rhythm === 'alt' ? k % 2 : k >= Math.ceil(total / 2) ? 1 : 0),
    pass: () => { if (on) setTurn((t) => 1 - t) },
    restart: () => { setScore([0, 0]); setTurn(0); setGiven(false); if (split) setStage('on') },
  }
}

// a soron lévő csapat jelzése a játék tetején (csak ha megy a pontozás)
export function TurnBadge({ ts }) {
  if (!ts?.on) return null
  const [name, color] = TEAMS[ts.turn]
  return (
    <AnimatePresence mode="wait">
      <motion.span key={ts.turn} className="cr-ts__turn" style={{ '--tc': color }} initial={{ y: -10, opacity: 0, scale: 0.9 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 10, opacity: 0 }}>
        {name}’s turn
      </motion.span>
    </AnimatePresence>
  )
}
// a beállító képernyőn: az óra csapatai (vagy felkínált sorsolás) + a körök rendje
export function TeamsSetup({ ts, n, turns = true }) {
  if (!ts.split || ts.stage === 'off') {
    return (
      <div className="cr-cm__row is-how">
        <span className="cr-cm__lbl">Teams</span>
        <button className="cr-cm__chip" onClick={ts.open}>＋ Make two teams for today</button>
        <span className="cr-ts__hint">optional – the winners get +½</span>
      </div>
    )
  }
  return (
    <>
      <div className="cr-cm__row cr-ts__setup is-how">
        <span className="cr-cm__lbl">Teams</span>
        {TEAMS.map(([name, color], t) => (
          <span key={name} className="cr-ts__mini" style={{ '--tc': color }}>
            <b>{name}</b>
            {ts.split[t].filter((id) => ts.byId[id]).map((id) => <Avatar key={id} a={ts.byId[id].avatar} />)}
          </span>
        ))}
        <button className="cr-cm__chip" onClick={() => ts.setStage('setup')}>Change</button>
      </div>
      {turns && <RhythmPick ts={ts} n={n} />}
    </>
  )
}
// váltakozva / blokkokban – a beállításokhoz
export function RhythmPick({ ts, n }) {
  return (
    <div className="cr-cm__row is-how">
      <span className="cr-cm__lbl">Turns</span>
      {[['alt', 'A – B – A – B (like tennis)'], ['block', n ? `${Math.ceil(n / 2)} for A, then ${Math.floor(n / 2)} for B` : 'Half for A, half for B']].map(([v, t]) => (
        <button key={v} className={`cr-cm__chip${ts.rhythm === v ? ' is-on' : ''}`} onClick={() => ts.setRhythm(v)}>{t}</button>
      ))}
    </div>
  )
}

// a játék saját pontozóval (ts) vagy anélkül – ekkor a komponens maga tartja az állapotot
export function TeamScore({ ts, turns = false, ...props }) {
  return ts ? <ScoreView ts={ts} turns={turns} {...props} /> : <OwnScore {...props} />
}
function OwnScore(props) {
  const ts = useTeamScore(props.doc, props.day)
  return <ScoreView ts={ts} {...props} />
}
function ScoreView({ doc, game, onWin, ts, turns = false }) {
  const { byId, stage, setStage, split, setSplit, score, burst, add } = ts
  const move = (id) => setSplit(([a, b]) => (a.includes(id) ? [a.filter((x) => x !== id), [...b, id]] : [[...a, id], b.filter((x) => x !== id)]))
  const top = Math.max(...score)
  const win = top > 0 ? [0, 1].filter((i) => score[i] === top) : []
  const give = () => {
    if (ts.given || !win.length) return
    onWin?.(win.flatMap((i) => split[i]), `${game} · ${win.map((i) => TEAMS[i][0]).join(' & ')}`)
    ts.setGiven(true)
  }

  if (stage === 'off' || !split) return <button className="cr-ts__open" onClick={ts.open}>{ts.hasSaved ? 'Team A / Team B score' : '＋ Make teams for today'}</button>

  if (stage === 'setup') {
    return (
      <div className="cr-ts__sheet" role="dialog" aria-label="Teams">
        <p className="cr-ts__title">Two teams <small>{ts.hasSaved ? 'today’s teams · click a student to move them' : 'click a student to move them'}</small></p>
        <div className="cr-ts__cols">
          {TEAMS.map(([name, color], t) => (
            <div key={name} style={{ '--tc': color }}>
              <b>{name} <small>{split[t].length}</small></b>
              <ul>{split[t].filter((id) => byId[id]).map((id) => <li key={id}><button onClick={() => move(id)}><Avatar a={byId[id].avatar} /><span>{projName(byId[id], doc.students)}</span></button></li>)}</ul>
            </div>
          ))}
        </div>
        <div className="cr-ts__row">
          <button className="cr-ts__go" onClick={ts.start}>{score[0] || score[1] ? 'Back to scoring' : 'Start scoring'}</button>
          <button className="cr-ts__ghost" onClick={ts.draw}>↻ New teams</button>
          <button className="cr-ts__ghost" onClick={() => setStage(score[0] || score[1] || ts.hasSaved ? 'on' : 'off')}>Cancel</button>
        </div>
        <p className="cr-ts__note">The teams stay for the whole lesson – in every game, and in a double lesson too.</p>
      </div>
    )
  }

  if (stage === 'end') {
    return (
      <Finale title={game} teams={TEAMS.map(([name, color], t) => ({ name, color, score: score[t], ids: split[t] }))} byId={byId} nameOf={(st) => projName(st, doc.students)}
        given={ts.given} onGive={give} onNew={ts.restart} onBack={() => setStage('on')} />
    )
  }

  return (
    <div className="cr-ts__bar">
      {TEAMS.map(([name, color], t) => (
        <span key={name} className={`cr-ts__team${turns && ts.on && ts.turn === t ? ' is-turn' : ''}`} style={{ '--tc': color }}>
          <button onClick={() => add(t, -1)} aria-label={`${name} minus one`}>−</button>
          <b title={split[t].map((id) => byId[id] && projName(byId[id], doc.students)).filter(Boolean).join(', ')}>{name.replace('Team ', '')} <em>{score[t]}</em></b>
          <button onClick={() => add(t, 1)} aria-label={`${name} plus one`}>+</button>
        </span>
      ))}
      {turns && <button className="cr-ts__ghost" onClick={ts.pass} title="The other team’s turn">⇄</button>}
      <button className="cr-ts__ghost" onClick={() => setStage('setup')}>Teams</button>
      <button className="cr-ts__go" onClick={() => setStage('end')}>Finish</button>
      {burst}
    </div>
  )
}
