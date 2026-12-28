import { useEffect, useMemo, useState } from 'react'
import Avatar from './Avatar.jsx'
import { FullScreen } from './ui.jsx'
import { isAbsent, makeGroupsByCount, projName, sortStudents } from './model.js'
import { unitOn, unitsSorted } from './quizlet.js'
import { GAME_STEP } from './track.js'
import './teamgame.css'

// Csapatjáték (Jeopardy) a kivetítőre: a unit kérdései a szerverről (/api/curriculum?games=n),
// a csapatok a mentett csoportokból vagy most sorsolva. A végén a győztes csapat jelenlévő tagjai +½ lépést kapnak (játékgyőzelem).
const COLORS = [['Red', '#D2483E'], ['Blue', '#3D6FC4'], ['Green', '#3E9A5B'], ['Gold', '#D79B1E'], ['Purple', '#7D55C1'], ['Teal', '#2B9A9A']]
const SECONDS = 30
const unitNo = (name) => Number(String(name || '').match(/(\d{1,2})/)?.[1]) || null

const pick = (arr, n) => [...arr].sort(() => Math.random() - 0.5).slice(0, n)
// „New mix”: a könyvi kategóriákból 3 véletlen + szókérdések (magyar → angol) + „Correct it!” a nyelvtani mondatbankból – minden játék más
export function mixBoard(data) {
  const book = pick([...new Set(data.jeopardy.map((q) => q.cat))], 3)
  const out = data.jeopardy.filter((q) => book.includes(q.cat))
  const core = data.words.filter((w) => !w.x)
  const tiers = [core.filter((w) => !/\s/.test(w.w)), core.filter((w) => /\s/.test(w.w)), data.words.filter((w) => w.x)]
  const used = new Set()
  ;[100, 200, 300].forEach((pts, i) => {
    const pool = (tiers[i].length ? tiers[i] : data.words).filter((w) => !used.has(w.w))
    const w = pick(pool, 1)[0]
    if (!w) return
    used.add(w.w)
    out.push({ cat: 'Say it in English', pts, q: `What’s the English for „${w.hu}”?`, a: w.w })
  })
  pick(data.grammar || [], 3).forEach((g, i) => out.push({ cat: 'Correct it!', pts: (i + 1) * 100, q: `Correct the mistake: “${g.bad}”`, a: g.ok }))
  return out
}

const cache = {}
export function useGameData(n) {
  const [data, setData] = useState(() => (n != null ? cache[n] : null) || null)
  const [err, setErr] = useState('')
  useEffect(() => {
    if (n == null) return
    if (cache[n]) { setData(cache[n]); return }
    let off = false
    setData(null); setErr('')
    fetch(`/api/curriculum?games=${n}`, { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j) => { if (!off) { cache[n] = j.games; setData(j.games) } })
      .catch(() => { if (!off) setErr('Could not load the questions.') })
    return () => { off = true }
  }, [n])
  return [data, err]
}

export function TeamGameTool({ doc, day, onWin, onClose }) {
  const present = useMemo(() => sortStudents(doc.students || []).filter((s) => !isAbsent(doc, s.id, day)), [doc, day])
  const byId = useMemo(() => Object.fromEntries((doc.students || []).map((s) => [s.id, s])), [doc])
  // a unit: a mai unit, ha van; különben a legutóbb elkezdett
  const units = [...new Set(unitsSorted(doc).map((u) => unitNo(u.name)).filter((n) => n >= 1 && n <= 8))]
  const now = unitNo(unitOn(doc, day)?.name)
  const [unit, setUnit] = useState(now >= 1 && now <= 8 ? now : units[units.length - 1] || 1)
  const [data, err] = useGameData(unit)
  // csapatok: a mentett csoportok (ha 2–6 van), különben sorsolás
  const saved = (doc.groups || []).filter((g) => (g.ids || []).length)
  const [source, setSource] = useState(saved.length >= 2 && saved.length <= 6 ? 'saved' : 'draw')
  const [count, setCount] = useState(Math.min(4, Math.max(2, Math.round(present.length / 5))))
  const [drawn, setDrawn] = useState(() => makeGroupsByCount(present.map((s) => s.id), count))
  useEffect(() => { setDrawn(makeGroupsByCount(present.map((s) => s.id), count)) }, [count, present])
  const teamsNow = (source === 'saved' ? saved.map((g) => g.ids) : drawn).slice(0, 6)
    .map((ids, i) => ({ id: i, name: `Team ${COLORS[i][0]}`, color: COLORS[i][1], ids: ids.filter((id) => byId[id] && !isAbsent(doc, id, day)), score: 0 }))

  const [set, setSet] = useState('mix') // book: a könyvi Jeopardy-sor · mix: minden játékra új tábla
  const [game, setGame] = useState(null) // { teams, qs, turn, done, q: {cat, pts, ...}, ended }

  if (!game) {
    return (
      <FullScreen color="#2A2350" onClose={onClose} className="cr-tg">
        <div className="cr-tg__setup">
          <p className="cr-full__kicker">Team game · Jeopardy</p>
          <div className="cr-tg__row">
            <span className="cr-tg__lbl">Unit</span>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <button key={n} className={`cr-tg__chip${unit === n ? ' is-on' : ''}${units.includes(n) ? '' : ' is-dim'}`} onClick={() => setUnit(n)}>{n}</button>
            ))}
          </div>
          <div className="cr-tg__row">
            <span className="cr-tg__lbl">Questions</span>
            <button className={`cr-tg__chip${set === 'mix' ? ' is-on' : ''}`} onClick={() => setSet('mix')}>New mix every game</button>
            <button className={`cr-tg__chip${set === 'book' ? ' is-on' : ''}`} onClick={() => setSet('book')}>Unit questions only</button>
          </div>
          <p className="cr-tg__meta">{err || (!data ? 'Loading questions…' : !data.jeopardy.length ? 'No questions for this unit yet.'
            : set === 'mix' ? `${data.title} · 3 random categories + “Say it in English” (${data.words.length} words) + “Correct it!” (${(data.grammar || []).length} sentences)`
              : `${data.title} · ${[...new Set(data.jeopardy.map((q) => q.cat))].length} categories · ${data.jeopardy.length} questions`)}</p>
          <div className="cr-tg__row">
            <span className="cr-tg__lbl">Teams</span>
            {saved.length >= 2 && <button className={`cr-tg__chip${source === 'saved' ? ' is-on' : ''}`} onClick={() => setSource('saved')}>Today’s groups ({saved.length})</button>}
            {[2, 3, 4].map((n) => (
              <button key={n} className={`cr-tg__chip${source === 'draw' && count === n ? ' is-on' : ''}`} onClick={() => { setSource('draw'); setCount(n) }}>{n} teams</button>
            ))}
            {source === 'draw' && <button className="cr-tg__chip is-ghost" onClick={() => setDrawn(makeGroupsByCount(present.map((s) => s.id), count))}>↻ Shuffle</button>}
          </div>
          <div className="cr-tg__teams">
            {teamsNow.map((t) => (
              <div key={t.id} className="cr-tg__team" style={{ '--tc': t.color }}>
                <b>{t.name}</b>
                <ul>{t.ids.map((id) => <li key={id}><Avatar a={byId[id].avatar} /><span>{projName(byId[id], doc.students)}</span></li>)}</ul>
              </div>
            ))}
          </div>
          <button className="cr-tg__go" disabled={!data?.jeopardy.length || teamsNow.length < 2}
            onClick={() => setGame({ teams: teamsNow, qs: set === 'mix' ? mixBoard(data) : data.jeopardy, turn: 0, done: {}, q: null, ended: false })}>Start the game</button>
        </div>
      </FullScreen>
    )
  }
  return <Board data={data} game={game} setGame={setGame} byId={byId} onWin={onWin} onClose={onClose} />
}

function Board({ data, game, setGame, byId, onWin, onClose }) {
  const { teams, turn, done, q, qs } = game
  const cats = [...new Set(qs.map((x) => x.cat))]
  const pts = [...new Set(qs.map((x) => x.pts))].sort((a, b) => a - b)
  const find = (c, p) => qs.find((x) => x.cat === c && x.pts === p)
  const left = qs.filter((x) => !done[`${x.cat}|${x.pts}`]).length
  const [given, setGiven] = useState(false)

  if (game.ended) {
    const top = Math.max(...teams.map((t) => t.score))
    const win = teams.filter((t) => t.score === top && top > 0)
    const ids = win.flatMap((t) => t.ids)
    return (
      <FullScreen color="#2A2350" onClose={onClose} className="cr-tg">
        <div className="cr-tg__end">
          <p className="cr-full__kicker">Unit {data.n} · Jeopardy</p>
          <p className="cr-tg__winner">{win.length ? `${win.map((t) => t.name).join(' & ')} win${win.length > 1 ? '' : 's'}!` : 'No winner this time'}</p>
          <div className="cr-tg__scores is-final">
            {[...teams].sort((a, b) => b.score - a.score).map((t) => (
              <div key={t.id} className={`cr-tg__score${win.includes(t) ? ' is-win' : ''}`} style={{ '--tc': t.color }}>
                <span>{t.name}</span><b>{t.score}</b>
                <i>{t.ids.map((id) => <Avatar key={id} a={byId[id].avatar} />)}</i>
              </div>
            ))}
          </div>
          {ids.length > 0 && (
            <button className="cr-tg__go" disabled={given}
              onClick={() => { onWin(ids, `Jeopardy · Unit ${data.n}`); setGiven(true) }}>
              {given ? `✓ +½ given to ${ids.length}` : `Give +${GAME_STEP === 0.5 ? '½' : GAME_STEP} game win to ${ids.length} student${ids.length > 1 ? 's' : ''}`}
            </button>
          )}
          <button className="cr-tg__link" onClick={() => setGame({ ...game, ended: false })}>Back to the board</button>
        </div>
      </FullScreen>
    )
  }
  if (q) return <Question q={q} game={game} setGame={setGame} />
  return (
    <FullScreen color="#2A2350" onClose={onClose} className="cr-tg">
      <div className="cr-tg__board">
        <header className="cr-tg__head">
          <div>
            <p className="cr-tg__kick">Unit {data.n} · {data.title}</p>
            <p className="cr-tg__turn" style={{ '--tc': teams[turn].color }}>{left ? <>Pick a square, <b>{teams[turn].name}</b>!</> : 'All questions done'}</p>
          </div>
          <div className="cr-tg__acts">
            <button className="cr-tg__link" onClick={() => setGame({ ...game, turn: (turn + 1) % teams.length })}>Skip turn</button>
            <button className="cr-tg__end-btn" onClick={() => setGame({ ...game, ended: true })}>End game</button>
          </div>
        </header>
        <div className="cr-tg__grid" style={{ gridTemplateColumns: `repeat(${cats.length}, 1fr)` }}>
          {cats.map((c) => <div key={c} className="cr-tg__cat">{c}</div>)}
          {pts.map((p) => cats.map((c) => {
            const x = find(c, p)
            const k = `${c}|${p}`
            if (!x) return <div key={k} />
            const by = done[k]
            return (
              <button key={k} className={`cr-tg__cell${by != null ? ' is-done' : ''}${by >= 0 ? ' is-won' : ''}`} disabled={by != null}
                style={by != null && by >= 0 ? { '--tc': teams[by].color } : undefined}
                onClick={() => setGame({ ...game, q: { ...x, team: turn, tried: [] } })}>
                {by != null ? (by >= 0 ? `✓ ${teams[by].name.replace('Team ', '')}` : 'nobody') : p}
              </button>
            )
          }))}
        </div>
        <Scores teams={teams} turn={turn} />
      </div>
    </FullScreen>
  )
}

function Scores({ teams, turn }) {
  return (
    <div className="cr-tg__scores">
      {teams.map((t, i) => (
        <div key={t.id} className={`cr-tg__score${i === turn ? ' is-turn' : ''}`} style={{ '--tc': t.color }}>
          <span>{t.name}{i === turn ? ' ▲' : ''}</span><b>{t.score}</b>
        </div>
      ))}
    </div>
  )
}

function Question({ q, game, setGame }) {
  const { teams } = game
  const [shown, setShown] = useState(false)
  const [left, setLeft] = useState(SECONDS)
  const [stealing, setStealing] = useState(false)
  useEffect(() => {
    if (left <= 0 || shown) return
    const t = setTimeout(() => setLeft((x) => x - 1), 1000)
    return () => clearTimeout(t)
  }, [left, shown])
  useEffect(() => {
    const k = (e) => { if (e.code === 'Space' && !/INPUT|TEXTAREA|BUTTON/.test(e.target.tagName)) { e.preventDefault(); setShown(true) } }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])
  const key = `${q.cat}|${q.pts}`
  const next = (game.turn + 1) % teams.length
  const close = (winner) => setGame({
    ...game, q: null, turn: next, done: { ...game.done, [key]: winner },
    teams: winner >= 0 ? teams.map((t, i) => (i === winner ? { ...t, score: t.score + q.pts } : t)) : teams,
  })
  // lopás: a következő, még nem próbálkozott csapat
  const tried = [...q.tried, q.team]
  const thief = teams.map((_, i) => (q.team + 1 + i) % teams.length).find((i) => !tried.includes(i))
  const team = teams[q.team]
  return (
    <FullScreen color={team.color} onClose={() => setGame({ ...game, q: null })} className="cr-tg cr-tg--q">
      <div className="cr-tg__q">
        <p className="cr-tg__kick">{q.cat} · {q.pts}</p>
        <div className="cr-tg__qhead">
          <span className="cr-tg__who">{stealing ? 'Steal! ' : ''}{team.name} answers</span>
          {!shown && <span className={`cr-tg__time${left <= 5 ? ' is-low' : ''}`}>0:{String(Math.max(0, left)).padStart(2, '0')}</span>}
        </div>
        <p className="cr-tg__text">{q.q}</p>
        {shown
          ? <p className="cr-tg__ans">{q.a}</p>
          : <button className="cr-tg__reveal" onClick={() => setShown(true)}>Show the answer <kbd>Space</kbd></button>}
        <div className="cr-tg__btns">
          <button className="cr-tg__ok" onClick={() => close(q.team)}>✓ Correct · +{q.pts} {team.name.replace('Team ', '')}</button>
          {thief != null
            ? <button className="cr-tg__no" onClick={() => { setStealing(true); setShown(false); setLeft(Math.round(SECONDS / 2)); setGame({ ...game, q: { ...q, team: thief, tried } }) }}>✗ Wrong · {teams[thief].name} can steal</button>
            : <button className="cr-tg__no" onClick={() => close(-1)}>✗ Wrong · nobody gets it</button>}
          {thief != null && <button className="cr-tg__link" onClick={() => close(-1)}>Nobody gets it</button>}
        </div>
      </div>
    </FullScreen>
  )
}
