import { useEffect, useMemo, useState } from 'react'
import { useKept, useOnChange } from './gamesave.jsx'
import { Hints, TEAMS, unitLabel, useLessonTeams, useUnits, wordHints } from './teamscore.jsx'
import Avatar from './Avatar.jsx'
import { FullScreen } from './ui.jsx'
import { isAbsent, makeGroupsByCount, projName, sortStudents } from './model.js'
import { Finale, useBurst } from './celebrate.jsx'
import { unitOn, unitsSorted } from './quizlet.js'
import './teamgame.css'

// Csapatjáték (Jeopardy) a kivetítőre: a unit kérdései a szerverről (/api/curriculum?games=n),
// a csapatok a mentett csoportokból vagy most sorsolva. A végén a győztes csapat jelenlévő tagjai +½ lépést kapnak (játékgyőzelem).
const COLORS = TEAMS
const SECONDS = 30
const unitNo = (name) => Number(String(name || '').match(/(\d{1,2})/)?.[1]) || null

const pick = (arr, n) => [...arr].sort(() => Math.random() - 0.5).slice(0, n)
// „New mix”: a könyvi kategóriákból 3 véletlen + szókérdések (magyar → angol) + „Correct it!” a nyelvtani mondatbankból – minden játék más
// a könyvi kérdések; több unitnál legfeljebb 6 véletlen kategória, hogy elférjen a táblán
function bookBoard(data) {
  const cats = [...new Set(data.jeopardy.map((q) => q.cat))]
  if (cats.length <= 6) return data.jeopardy
  const keep = pick(cats, 6)
  return data.jeopardy.filter((q) => keep.includes(q.cat))
}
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
// egy vagy több unit adata (n: szám vagy unitok tömbje). Több unitnál a listák összefűzve; a közös anyagok
// (rendhagyó igék, hangok, írásfeladatok) az elsőből. A Jeopardy azonos nevű kategóriái unit-jelet kapnak.
const SHARED = ['irregular', 'phonemic', 'pairs', 'writing', 'rubric', 'linkerHu']
function mergeUnits(list) {
  if (list.length === 1) return list[0]
  const out = { ...list[0], n: list[0].n, units: list.map((d) => d.n), title: list.map((d) => d.title).join(' + ') }
  const cats = {}
  list.forEach((d) => (d.jeopardy || []).forEach((q) => { (cats[q.cat] = cats[q.cat] || new Set()).add(d.n) }))
  for (const k of Object.keys(list[0])) {
    if (SHARED.includes(k) || !Array.isArray(list[0][k])) continue
    out[k] = list.flatMap((d) => (k === 'jeopardy' ? (d.jeopardy || []).map((q) => (cats[q.cat].size > 1 ? { ...q, cat: `${q.cat} · U${d.n}` } : q)) : d[k] || []))
  }
  return out
}
export function useGameData(n) {
  const list = n == null ? [] : (Array.isArray(n) ? n : [n]).filter((x) => x != null)
  const key = list.join(',')
  const ready = () => (list.length && list.every((u) => cache[u]) ? mergeUnits(list.map((u) => cache[u])) : null)
  const [data, setData] = useState(ready)
  const [err, setErr] = useState('')
  useEffect(() => {
    if (!list.length) return
    const now = ready()
    if (now) { setData(now); return }
    let off = false
    setData(null); setErr('')
    Promise.all(list.map((u) => (cache[u] ? Promise.resolve(cache[u]) : fetch(`/api/curriculum?games=${u}`, { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j) => { cache[u] = j.games; return j.games }))))
      .then((all) => { if (!off) setData(all.every(Boolean) ? mergeUnits(all) : null) })
      .catch(() => { if (!off) setErr('Could not load the questions.') })
    return () => { off = true }
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  return [data, err]
}

export function TeamGameTool({ doc, day, onWin, onClose }) {
  const present = useMemo(() => sortStudents(doc.students || []).filter((s) => !isAbsent(doc, s.id, day)), [doc, day])
  const byId = useMemo(() => Object.fromEntries((doc.students || []).map((s) => [s.id, s])), [doc])
  // a unit: a mai unit, ha van; különben a legutóbb elkezdett
  const units = [...new Set(unitsSorted(doc).map((u) => unitNo(u.name)).filter((n) => n >= 1 && n <= 8))]
  const now = unitNo(unitOn(doc, day)?.name)
  const [unit, setUnit] = useUnits(now >= 1 && now <= 8 ? now : units[units.length - 1] || 1)
  const [data, err] = useGameData(unit)
  // csapatok: a mentett csoportok (ha 2–6 van), különben sorsolás
  // az óra legutóbbi beosztása (csapatok / csoportok; párokból 4 csapat, a párok egyben)
  const lt = useLessonTeams(day)
  const presentIds = present.map((s) => s.id)
  const lastN = lt.arr ? Math.min(6, Math.max(2, lt.arr.kind === 'pairs' ? 4 : lt.arr.groups.length)) : 0
  const saved = (lt.arr && lt.fit(lastN, presentIds)) || []
  const [source, setSource] = useKept('source', saved.length >= 2 ? 'saved' : 'draw')
  const [count, setCount] = useKept('count', Math.min(4, Math.max(2, Math.round(present.length / 5))))
  const [drawn, setDrawn] = useKept('drawn', () => makeGroupsByCount(present.map((s) => s.id), count))
  useOnChange(count, () => setDrawn(makeGroupsByCount(present.map((s) => s.id), count)))
  const teamsNow = (source === 'saved' && saved.length >= 2 ? saved : drawn).slice(0, 6)
    .map((ids, i) => ({ id: i, name: COLORS[i][0], color: COLORS[i][1], ids: ids.filter((id) => byId[id] && !isAbsent(doc, id, day)), score: 0 }))

  const [set, setSet] = useKept('set', 'mix') // book: a könyvi Jeopardy-sor · mix: minden játékra új tábla
  const [game, setGame] = useKept('game', null) // { teams, qs, turn, done, q: {cat, pts, ...}, ended }

  if (!game) {
    return (
      <FullScreen color="#2A2350" onClose={onClose} className="cr-tg">
        <div className="cr-tg__setup">
          <p className="cr-full__kicker">Team game · Jeopardy</p>
          <div className="cr-tg__row">
            <span className="cr-tg__lbl">Units</span>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <button key={n} className={`cr-tg__chip${unit.includes(n) ? ' is-on' : ''}${units.includes(n) ? '' : ' is-dim'}`} onClick={() => setUnit(n)}>{n}</button>
            ))}
          </div>
          <div className="cr-tg__row">
            <span className="cr-tg__lbl">Questions</span>
            <button className={`cr-tg__chip${set === 'mix' ? ' is-on' : ''}`} onClick={() => setSet('mix')}>New mix every game</button>
            <button className={`cr-tg__chip${set === 'book' ? ' is-on' : ''}`} onClick={() => setSet('book')}>{(data?.units || []).length > 1 ? 'Book questions only' : 'Unit questions only'}</button>
          </div>
          <p className="cr-tg__meta">{err || (!data ? 'Loading questions…' : !data.jeopardy.length ? 'No questions for this unit yet.'
            : set === 'mix' ? `${data.title} · 3 random categories + “Say it in English” (${data.words.length} words) + “Correct it!” (${(data.grammar || []).length} sentences)`
              : `${data.title} · ${[...new Set(data.jeopardy.map((q) => q.cat))].length} categories · ${data.jeopardy.length} questions`)}</p>
          <div className="cr-tg__row">
            <span className="cr-tg__lbl">Teams</span>
            {saved.length >= 2 && <button className={`cr-tg__chip${source === 'saved' ? ' is-on' : ''}`} onClick={() => setSource('saved')}>Last teams of this lesson ({saved.length})</button>}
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
            onClick={() => { lt.save(teamsNow.map((t) => t.ids)); setGame({ teams: teamsNow, qs: set === 'mix' ? mixBoard(data) : bookBoard(data), turn: 0, done: {}, q: null, ended: false }) }}>Start the game</button>
        </div>
      </FullScreen>
    )
  }
  return <Board data={data || { n: unit[0], units: unit, title: '' }} game={game} setGame={setGame} byId={byId} here={(id) => !isAbsent(doc, id, day)} students={doc.students} onWin={onWin} onClose={onClose} />
}

function Board({ data, game, setGame, byId, here, students, onWin, onClose }) {
  const { turn, done, q, qs } = game
  // mentett/rögzített játéknál is csak a ma jelen lévők számítanak a csapatokban
  const teams = game.teams.map((t) => ({ ...t, ids: t.ids.filter((id) => byId[id] && here(id)) }))
  const cats = [...new Set(qs.map((x) => x.cat))]
  const pts = [...new Set(qs.map((x) => x.pts))].sort((a, b) => a - b)
  const find = (c, p) => qs.find((x) => x.cat === c && x.pts === p)
  const left = qs.filter((x) => !done[`${x.cat}|${x.pts}`]).length
  const [given, setGiven] = useState(false)
  const [burst, fire] = useBurst() // „Yes!” / „Oops!” jelenet a válasz után

  if (game.ended) {
    return (
      <Finale title={`${unitLabel(data.units || data.n)} · Jeopardy`} teams={teams} byId={byId} nameOf={(st) => projName(st, students)}
        given={given} onGive={(ids) => { onWin(ids, `Jeopardy · ${unitLabel(data.units || data.n)}`); setGiven(true) }}
        onBack={() => setGame({ ...game, ended: false })} onClose={onClose} />
    )
  }
  if (q) return <Question q={q} game={game} setGame={setGame} fire={fire} burst={burst} />
  return (
    <FullScreen color="#2A2350" onClose={onClose} className="cr-tg">
      <div className="cr-tg__board">
        <header className="cr-tg__head">
          <div>
            <p className="cr-tg__kick">{unitLabel(data.units || data.n)} · {data.title}</p>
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
        <Scores teams={teams} turn={turn} byId={byId} />
      </div>
      {burst}
    </FullScreen>
  )
}

// pontsor: a csapat színével kitöltött kártya, mini avatarokkal; a soron lévő csapat kiemelkedik és „Your turn” jelvényt kap
function Scores({ teams, turn, byId = {} }) {
  return (
    <div className="cr-tg__scores">
      {teams.map((t, i) => (
        <div key={t.id} className={`cr-tg__score${i === turn ? ' is-turn' : ''}`} style={{ '--tc': t.color }}>
          {i === turn && <span className="cr-tg__yourturn">Your turn!</span>}
          <span className="cr-tg__faces">{t.ids.slice(0, 4).filter((id) => byId[id]).map((id) => <Avatar key={id} a={byId[id].avatar} />)}{t.ids.length > 4 && <em>+{t.ids.length - 4}</em>}</span>
          <span className="cr-tg__tname">{t.name.replace('Team ', '')}</span>
          <b>{t.score}</b>
        </div>
      ))}
    </div>
  )
}

function Question({ q, game, setGame, fire, burst }) {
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
          : <><Hints hints={wordHints(q.a)} keyId={`${q.cat}-${q.pts}`} /><button className="cr-tg__reveal" onClick={() => setShown(true)}>Show answer <kbd>Space</kbd></button></>}
        <div className="cr-tg__btns">
          <button className="cr-tg__ok" onClick={() => { fire('yes', `+${q.pts}!`); close(q.team) }}>✓ Correct · +{q.pts} {team.name.replace('Team ', '')}</button>
          {thief != null
            ? <button className="cr-tg__no" onClick={() => { fire('oops'); setStealing(true); setShown(false); setLeft(Math.round(SECONDS / 2)); setGame({ ...game, q: { ...q, team: thief, tried } }) }}>✗ Wrong · {teams[thief].name} can steal</button>
            : <button className="cr-tg__no" onClick={() => { fire('oops'); close(-1) }}>✗ Wrong · nobody gets it</button>}
          {thief != null && <button className="cr-tg__link" onClick={() => close(-1)}>Nobody gets it</button>}
        </div>
      </div>
      {burst}
    </FullScreen>
  )
}
