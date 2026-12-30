import { useMemo } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useKept, useOnChange } from './gamesave.jsx'
import { FullScreen } from './ui.jsx'
import { useGameData } from './teamgame.jsx'
import { TeamScore, TeamsSetup, TurnBadge, useCurrentUnit, useLessonTeams, useTeamScore } from './teamscore.jsx'
import { useBurst } from './celebrate.jsx'
import { Art } from './art.jsx'
import Avatar from './Avatar.jsx'
import { isAbsent, makeGroupsByCount, projName, sortStudents } from './model.js'
import './correctme.css'
import './gamesetup.css'
import './textgames.css'
import './boardgames.css'

// Táblajátékok a unit meglévő anyagából (semmi kitalált tartalom):
//  taboo   – Taboo: a szó + tiltott szavak (a meghatározás kulcsszavai)
//  swat    – Board swatting: a szavak a táblán, a jelentés / magyar alapján csapni kell
//  odd     – Odd one out: négy szó, egy más szófajú – miért?
//  quiz    – Quiz deck: Jeopardy-kérdések + „Correct it!” + „Say it in English” (hógolyó / mini tábla)
//  snake   – Board snake: kígyó-pálya, a mezőn a feladat (szó · mondat · kérdés), kockával lépnek a csapatok
export const BOARD_MODES = [
  { id: 'taboo', label: 'Taboo', art: 'act', color: '#8A3B5E', lead: 'One student explains the word – without the forbidden words. Their team guesses. With teams: Team A and Team B take turns; a good guess scores a point.' },
  { id: 'swat', label: 'Board swatting', art: 'fastest', color: '#2F5D8A', lead: 'The words are on the board. Two students come out; read the clue – the first to touch the right word wins the point for their team.' },
  { id: 'odd', label: 'Odd one out', art: 'question', color: '#5B3A8C', lead: 'Four words – one of them doesn’t belong. Which one, and why? With teams: the team whose turn it is answers.' },
  { id: 'quiz', label: 'Quiz deck', art: 'quiz', color: '#1F5E54', lead: 'One question at a time. Everybody writes the answer (mini whiteboard or a snowball), then show the answer.' },
  { id: 'snake', label: 'Board snake', art: 'directions', color: '#3E6B2F', lead: 'Teams roll the dice and move along the snake. The square sets the task: explain a word, correct a sentence or answer a question. Wrong answer: back to where you were. First to the end wins.' },
]
const shuffle = (a) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]] } return x }
const STOP = new Set('a an the of to in on at for with and or but is are be been was were it its this that these those you your someone something somebody when what who which where how very more most about from by as into out up not no do does did can could have has had who whom them they their there than then so if very usually often often thing things way kind sort part piece one ones'.split(' '))
// tiltott szavak: a meghatározás tartalmas szavai (a célszó és alakjai nélkül)
const forbidden = (w) => {
  const own = new Set(w.w.toLowerCase().split(/\W+/).filter(Boolean))
  const seen = new Set()
  return (w.d || '').toLowerCase().replace(/[^a-z\s'-]/g, ' ').split(/\s+/)
    .filter((t) => t.length > 2 && !STOP.has(t) && ![...own].some((o) => t.startsWith(o.slice(0, 4)) || o.startsWith(t.slice(0, 4))))
    .filter((t) => (seen.has(t) ? false : seen.add(t)))
    .slice(0, 4)
}
const CLASS = { noun: 'nouns', verb: 'verbs', adj: 'adjectives', 'phrasal verb': 'phrasal verbs' }
const one = { noun: 'a noun', verb: 'a verb', adj: 'an adjective', 'phrasal verb': 'a phrasal verb' }

// a mód kártyái a unit adatából
function deckFor(mode, data, count) {
  if (!data) return []
  const words = (data.words || []).filter((w) => w.w && w.d)
  if (mode === 'taboo') return shuffle(words.filter((w) => forbidden(w).length >= 2)).slice(0, count).map((w) => ({ w: w.w, ban: forbidden(w), d: w.d, hu: w.hu }))
  if (mode === 'odd') {
    const by = {}
    words.filter((w) => CLASS[w.c]).forEach((w) => { (by[w.c] = by[w.c] || []).push(w) })
    const big = Object.keys(by).filter((c) => by[c].length >= 3)
    const out = []
    for (let k = 0; k < count * 3 && out.length < count; k++) {
      const c = big[Math.floor(Math.random() * big.length)]
      const others = Object.keys(by).filter((x) => x !== c)
      if (!c || !others.length) break
      const oc = others[Math.floor(Math.random() * others.length)]
      const three = shuffle(by[c]).slice(0, 3), odd = shuffle(by[oc])[0]
      const key = [...three, odd].map((w) => w.w).sort().join('|')
      if (out.some((o) => o.key === key)) continue
      out.push({ key, words: shuffle([...three, odd]).map((w) => w.w), odd: odd.w, why: `${three.map((w) => w.w).join(', ')} are ${CLASS[c]} – “${odd.w}” is ${one[oc]}.` })
    }
    return out
  }
  if (mode === 'quiz' || mode === 'snake') {
    const qs = (data.jeopardy || []).map((j) => ({ kind: 'Q', q: j.q, a: j.a, tag: j.cat }))
    const gs = (data.grammar || []).map((g) => ({ kind: 'G', q: g.bad, a: g.ok, tag: `Correct it! · ${g.pt}` }))
    const ws = words.map((w) => ({ kind: 'V', q: `What’s the English for „${w.hu}”?`, a: w.w, tag: 'Say it in English' }))
    if (mode === 'snake') return { Q: shuffle(qs), G: shuffle(gs), V: shuffle(words.map((w) => ({ kind: 'V', q: w.w, a: w.d, tag: 'Explain the word' }))) }
    // keverve: harmadonként
    const n = Math.ceil(count / 3)
    return shuffle([...shuffle(qs).slice(0, n), ...shuffle(gs).slice(0, n), ...shuffle(ws).slice(0, n)]).slice(0, count)
  }
  if (mode === 'swat') return shuffle(words.filter((w) => w.w.length <= 20)).slice(0, count).map((w) => ({ w: w.w, d: w.d, hu: w.hu }))
  return []
}

export function BoardGameTool({ mode = 'taboo', doc, day, onClose, onWin }) {
  const m = BOARD_MODES.find((x) => x.id === mode) || BOARD_MODES[0]
  const [unit, setUnit] = useKept('unit', Math.max(1, useCurrentUnit(doc, day)))
  const [data] = useGameData(unit)
  const [count, setCount] = useKept('count', mode === 'swat' ? 12 : 10)
  const [deck, setDeck] = useKept('deck', null)
  const [round, setRound] = useKept('round', 0) // új pakli = a lépegetés elölről
  const ts = useTeamScore(doc, day)
  useOnChange(unit, () => setDeck(null))
  if (mode === 'snake') return <Snake m={m} unit={unit} setUnit={setUnit} data={data} doc={doc} day={day} onClose={onClose} onWin={onWin} />
  const avail = deckFor(mode, data, 99).length
  const start = () => { const d = deckFor(mode, data, count); setRound(round + 1); setDeck(d); ts.next(0, d.length) }
  if (!deck) {
    return (
      <FullScreen color={m.color} onClose={onClose} className="cr-cm cr-bg">
        <div className="cr-cm__setup">
          <header className="cr-cm__head">
            <span className="cr-tx__art"><Art name={m.art} className="cr-art" /></span>
            <p className="cr-full__kicker">{m.label}</p>
            <p className="cr-cm__lead">{m.lead}</p>
          </header>
          <div className="cr-cm__row">
            <span className="cr-cm__lbl">Unit</span>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((u) => <button key={u} className={`cr-cm__chip${unit === u ? ' is-on' : ''}`} onClick={() => setUnit(u)}>{u}</button>)}
          </div>
          <div className="cr-cm__row">
            <span className="cr-cm__lbl">{mode === 'swat' ? 'Words on the board' : 'Cards'}</span>
            {(mode === 'swat' ? [8, 12, 16] : [6, 10, 16]).map((c) => <button key={c} className={`cr-cm__chip${count === c ? ' is-on' : ''}`} onClick={() => setCount(c)}>{c}</button>)}
          </div>
          <TeamsSetup ts={ts} n={Math.min(count, avail)} />
          <button className="cr-cm__go" disabled={!avail} onClick={start}>{data ? (avail ? `Start · ${Math.min(count, avail)}` : 'Nothing for this unit yet') : 'Loading…'}</button>
        </div>
        <TeamScore ts={ts} turns doc={doc} day={day} game={m.label} onWin={onWin} />
      </FullScreen>
    )
  }
  const Play = { taboo: Taboo, swat: Swat, odd: Odd, quiz: Quiz }[mode]
  return (
    <FullScreen color={m.color} onClose={onClose} className="cr-cm cr-bg">
      <Play key={round} round={round} deck={deck} setDeck={setDeck} ts={ts} unit={unit} label={m.label} />
      <TeamScore ts={ts} turns doc={doc} day={day} game={m.label} onWin={onWin} />
    </FullScreen>
  )
}

// közös lépegetés: i. kártya, felfedve-e
function useStep(deck, ts, round) {
  const [i, setI] = useKept(`i${round}`, 0)
  const [shown, setShown] = useKept(`shown${round}`, false)
  const [burst, fire] = useBurst()
  const next = () => { if (i < deck.length - 1) { setI(i + 1); setShown(false); ts.next(i + 1, deck.length) } }
  const last = i >= deck.length - 1
  const judge = (ok) => { if (ts.on) { ts.answer(ok); if (!ok) fire('oops', 'Not this time!') } else fire(ok ? 'yes' : 'oops', ok ? 'Yes!' : 'Not this time!'); setShown(true) }
  return { i, shown, setShown, next, last, judge, burst }
}
function Foot({ s, ts, setDeck, deck }) {
  return (
    <div className="cr-cm__btns">
      {s.shown && (!s.last
        ? <button className="cr-cm__go" onClick={s.next}>Next{ts.on ? ` · ${['Team A', 'Team B'][ts.rhythm === 'alt' ? (s.i + 1) % 2 : s.i + 1 >= Math.ceil(deck.length / 2) ? 1 : 0]}` : ''}</button>
        : ts.on ? <button className="cr-cm__go" onClick={() => ts.setStage('end')}>Finish · who won?</button> : <button className="cr-cm__go" onClick={() => setDeck(null)}>Finish</button>)}
      <button className="cr-cm__ghost" onClick={() => setDeck(null)}>Settings</button>
    </div>
  )
}
const Dots = ({ deck, i }) => <span className="cr-cm__dots">{deck.map((_, k) => <i key={k} className={k < i ? 'is-done' : k === i ? 'is-now' : ''} />)}</span>
function Judge({ s }) {
  if (s.shown) return null
  return (
    <div className="cr-cm__btns">
      <button className="cr-cm__go" onClick={() => s.judge(true)}>✓ Got it</button>
      <button className="cr-cm__soft" onClick={() => s.judge(false)}>✗ Missed</button>
    </div>
  )
}

function Taboo({ deck, setDeck, ts, unit, label, round }) {
  const s = useStep(deck, ts, round)
  const c = deck[s.i]
  return (
    <div className="cr-cm__play">
      <div className="cr-cm__top"><span>Unit {unit} · {label}</span><Dots deck={deck} i={s.i} /></div>
      <TurnBadge ts={ts} />
      <div className="cr-bg__card">
        <b className="cr-bg__word">{c.w}</b>
        <span className="cr-bg__banlbl">Don’t say</span>
        <ul className="cr-bg__ban">{c.ban.map((b) => <li key={b}>{b}</li>)}</ul>
      </div>
      {s.shown && <p className="cr-cm__said">{c.d}</p>}
      <Judge s={s} />
      <Foot s={s} ts={ts} setDeck={setDeck} deck={deck} />
      {s.burst}
    </div>
  )
}

function Odd({ deck, setDeck, ts, unit, label, round }) {
  const s = useStep(deck, ts, round)
  const [pick, setPick] = useKept(`pick${round}`, null)
  const c = deck[s.i]
  const choose = (w) => { if (s.shown) return; setPick(w); s.judge(w === c.odd) }
  const go = () => { setPick(null); s.next() }
  return (
    <div className="cr-cm__play">
      <div className="cr-cm__top"><span>Unit {unit} · {label}</span><Dots deck={deck} i={s.i} /></div>
      <TurnBadge ts={ts} />
      <p className="cr-cm__ask">Which one is the odd one out – and why?</p>
      <div className="cr-bg__four">
        {c.words.map((w) => (
          <button key={w} className={`cr-bg__tile${s.shown && w === c.odd ? ' is-odd' : ''}${s.shown && pick === w && w !== c.odd ? ' is-miss' : ''}`} onClick={() => choose(w)}>{w}</button>
        ))}
      </div>
      {s.shown ? <p className="cr-bg__why">{c.why}</p> : <button className="cr-cm__ghost" onClick={() => s.setShown(true)}>Show the answer</button>}
      <Foot s={{ ...s, next: go }} ts={ts} setDeck={setDeck} deck={deck} />
      {s.burst}
    </div>
  )
}

function Quiz({ deck, setDeck, ts, unit, label, round }) {
  const s = useStep(deck, ts, round)
  const c = deck[s.i]
  return (
    <div className="cr-cm__play">
      <div className="cr-cm__top"><span>Unit {unit} · {label} · {c.tag}</span><Dots deck={deck} i={s.i} /></div>
      <TurnBadge ts={ts} />
      <p className={`cr-cm__sent cr-bg__q${c.q.length > 70 ? ' is-long' : ''}`}>{c.q}</p>
      {c.kind === 'G' && !s.shown && <p className="cr-cm__ask">Write it correctly!</p>}
      {s.shown
        ? <p className="cr-cm__fix">{c.a}</p>
        : ts.on ? <Judge s={s} /> : <button className="cr-cm__go" onClick={() => s.setShown(true)}>Show the answer</button>}
      <Foot s={s} ts={ts} setDeck={setDeck} deck={deck} />
      {s.burst}
    </div>
  )
}

function Swat({ deck, setDeck, ts, unit, label, round }) {
  // deck: a táblán lévő szavak; a hívás sorrendje véletlen; a megtalált szó eltűnik
  const [order] = useKept(`order${round}`, () => shuffle(deck.map((w) => w.w)))
  const [k, setK] = useKept(`k${round}`, 0)
  const [gone, setGone] = useKept(`gone${round}`, [])
  const [clue, setClue] = useKept('clue', 'd') // d: meghatározás · hu: magyarul
  const [miss, setMiss] = useKept(`miss${round}`, null)
  const [burst, fire] = useBurst()
  const target = deck.find((w) => w.w === order[k])
  const done = k >= order.length
  const hit = (w) => {
    if (done || gone.includes(w.w)) return
    if (w.w === target.w) {
      if (ts.on) ts.answer(true); else fire('yes', 'Yes!')
      setGone((g) => [...g, w.w]); setMiss(null); setK(k + 1); if (ts.on) ts.pass()
    } else { setMiss(w.w); setTimeout(() => setMiss(null), 600) }
  }
  return (
    <div className="cr-cm__play cr-bg__swatplay">
      <div className="cr-cm__top"><span>Unit {unit} · {label} · {gone.length}/{order.length}</span></div>
      <TurnBadge ts={ts} />
      <div className="cr-bg__clue">
        {done ? <b>All the words are gone!</b> : <><small>{clue === 'hu' ? 'Hungarian' : 'Meaning'}</small><b>{clue === 'hu' ? target.hu : target.d}</b></>}
      </div>
      <div className="cr-bg__grid">
        <AnimatePresence>
          {deck.filter((w) => !gone.includes(w.w)).map((w, n) => (
            <motion.button key={w.w} layout exit={{ scale: 0, rotate: 20, opacity: 0 }} className={`cr-bg__swat${miss === w.w ? ' is-miss' : ''}`} style={{ '--r': `${((n * 37) % 7) - 3}deg` }} onClick={() => hit(w)}>{w.w}</motion.button>
          ))}
        </AnimatePresence>
      </div>
      <div className="cr-cm__btns">
        {!done && <button className="cr-cm__ghost" onClick={() => { setK(k + 1); setGone((g) => [...g, target.w]) }}>Skip</button>}
        <button className="cr-cm__ghost" onClick={() => setClue(clue === 'hu' ? 'd' : 'hu')}>Clue: {clue === 'hu' ? 'Hungarian' : 'meaning'}</button>
        {done && ts.on ? <button className="cr-cm__go" onClick={() => ts.setStage('end')}>Finish · who won?</button> : null}
        <button className="cr-cm__ghost" onClick={() => setDeck(null)}>Settings</button>
      </div>
      {burst}
    </div>
  )
}

// ── Board snake ──
const LEN = 24
// a mezők: V szó · G mondat · Q kérdés; minden 6. mező csillag (+2), a 10. és 19. csúszda (−3)
const squareKind = (k) => (k === 0 ? 'start' : k === LEN - 1 ? 'end' : k % 6 === 0 ? 'star' : k === 10 || k === 19 ? 'slide' : ['V', 'G', 'Q'][k % 3])
const KIND = { V: { t: 'Word', art: 'vocabulary' }, G: { t: 'Correct it', art: 'grammar' }, Q: { t: 'Question', art: 'question' }, star: { t: '+2', art: 'star' }, slide: { t: '−3', art: 'warning' } }
const TEAMC = [['Team A', '#D2483E'], ['Team B', '#3D6FC4'], ['Team C', '#2E9A5B'], ['Team D', '#C98A12']]

function Snake({ m, unit, setUnit, data, doc, day, onClose, onWin }) {
  const present = useMemo(() => sortStudents(doc.students || []).filter((s) => !isAbsent(doc, s.id, day)), [doc, day])
  const lt = useLessonTeams(day)
  const [n, setN] = useKept('n', 2)
  const [game, setGame] = useKept('snake', null) // { teams: [ids], pos: [], turn, roll, task, from, cards, winner }
  const [burst, fire] = useBurst()
  const byId = Object.fromEntries(present.map((s) => [s.id, s]))
  const teamsNow = lt.fit(n, present.map((s) => s.id)) || makeGroupsByCount(present.map((s) => s.id), n)
  const start = () => {
    lt.save(teamsNow)
    setGame({ teams: teamsNow, pos: teamsNow.map(() => 0), turn: 0, roll: null, task: null, from: 0, cards: deckFor('snake', data), used: { V: 0, G: 0, Q: 0 }, winner: null })
  }
  if (!game) {
    return (
      <FullScreen color={m.color} onClose={onClose} className="cr-cm cr-bg">
        <div className="cr-cm__setup">
          <header className="cr-cm__head">
            <span className="cr-tx__art"><Art name={m.art} className="cr-art" /></span>
            <p className="cr-full__kicker">{m.label}</p>
            <p className="cr-cm__lead">{m.lead}</p>
          </header>
          <div className="cr-cm__row">
            <span className="cr-cm__lbl">Unit</span>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((u) => <button key={u} className={`cr-cm__chip${unit === u ? ' is-on' : ''}`} onClick={() => setUnit(u)}>{u}</button>)}
          </div>
          <div className="cr-cm__row">
            <span className="cr-cm__lbl">Teams</span>
            {[2, 3, 4].map((k) => <button key={k} className={`cr-cm__chip${n === k ? ' is-on' : ''}`} onClick={() => setN(k)}>{k}</button>)}
          </div>
          <div className="cr-bg__teams">
            {teamsNow.map((ids, t) => (
              <div key={t} style={{ '--tc': TEAMC[t][1] }}><b>{TEAMC[t][0]}</b><span>{ids.map((id) => byId[id] && <Avatar key={id} a={byId[id].avatar} title={projName(byId[id], doc.students)} />)}</span></div>
            ))}
          </div>
          <button className="cr-cm__go" disabled={!data || present.length < 2} onClick={start}>{data ? 'Start' : 'Loading…'}</button>
        </div>
      </FullScreen>
    )
  }
  const g = game
  const draw = (kind) => { const list = g.cards[kind] || []; return list.length ? list[(g.used[kind] || 0) % list.length] : null }
  const roll = () => {
    if (g.task || g.winner != null) return
    const r = 1 + Math.floor(Math.random() * 6)
    const from = g.pos[g.turn]
    let to = Math.min(LEN - 1, from + r)
    const kind = squareKind(to)
    let task = null
    if (kind === 'star') to = Math.min(LEN - 1, to + 2)
    if (kind === 'slide') to = Math.max(0, to - 3)
    const k2 = squareKind(to)
    if (['V', 'G', 'Q'].includes(k2)) task = { kind: k2, card: draw(k2), shown: false }
    const pos = g.pos.map((p, t) => (t === g.turn ? to : p))
    if (to === LEN - 1) {
      setGame({ ...g, pos, roll: r, task: null, winner: g.turn }); fire('yes', `${TEAMC[g.turn][0]} wins!`)
      onWin?.(g.teams[g.turn].filter((id) => byId[id]), `${m.label} – ${TEAMC[g.turn][0]}`)
      return
    }
    setGame({ ...g, pos, roll: r, from, task, turn: task ? g.turn : (g.turn + 1) % g.teams.length })
  }
  const answer = (ok) => {
    const t = g.turn
    const used = { ...g.used, [g.task.kind]: (g.used[g.task.kind] || 0) + 1 }
    fire(ok ? 'yes' : 'oops', ok ? 'Stay there!' : 'Back you go!')
    setGame({ ...g, used, task: null, pos: ok ? g.pos : g.pos.map((p, k) => (k === t ? g.from : p)), turn: (t + 1) % g.teams.length })
  }
  // kígyó: 6 mező soronként, váltakozó irány
  const cells = Array.from({ length: LEN }, (_, k) => k)
  const rows = []; for (let r = 0; r < LEN / 6; r++) { const row = cells.slice(r * 6, r * 6 + 6); rows.push(r % 2 ? row.reverse() : row) }
  return (
    <FullScreen color={m.color} onClose={onClose} className="cr-cm cr-bg">
      <div className="cr-bg__snakeplay">
        <div className="cr-bg__board">
          {rows.map((row, r) => row.map((k, c) => {
            const kind = squareKind(k)
            return (
              <div key={k} className={`cr-bg__sq is-${kind}`} style={{ gridRow: r + 1, gridColumn: c + 1 }}>
                <small>{k === 0 ? 'Start' : k === LEN - 1 ? 'Finish' : k}</small>
                {KIND[kind] && <span className="cr-bg__sqk"><Art name={KIND[kind].art} className="cr-art" /><em>{KIND[kind].t}</em></span>}
                <span className="cr-bg__tokens">{g.pos.map((p, t) => p === k && <motion.i key={t} layoutId={`tok-${t}`} style={{ '--tc': TEAMC[t][1] }} />)}</span>
              </div>
            )
          }))}
        </div>
        <aside className="cr-bg__side">
          {g.winner != null
            ? <p className="cr-bg__turn" style={{ '--tc': TEAMC[g.winner][1] }}>{TEAMC[g.winner][0]} wins! 🏁</p>
            : <p className="cr-bg__turn" style={{ '--tc': TEAMC[g.turn][1] }}>{TEAMC[g.turn][0]}{g.task ? '' : ' · roll!'}</p>}
          {g.roll && <p className="cr-bg__rolled">Rolled <b>{g.roll}</b></p>}
          {g.task && g.task.card && (
            <div className="cr-bg__task">
              <small>{g.task.card.tag}</small>
              <b>{g.task.card.q}</b>
              {g.task.shown ? <p className="cr-bg__ans">{g.task.card.a}</p> : <button className="cr-cm__ghost" onClick={() => setGame({ ...g, task: { ...g.task, shown: true } })}>Show the answer</button>}
              <div className="cr-cm__btns">
                <button className="cr-cm__go" onClick={() => answer(true)}>✓ Right</button>
                <button className="cr-cm__soft" onClick={() => answer(false)}>✗ Wrong</button>
              </div>
            </div>
          )}
          {!g.task && g.winner == null && <button className="cr-cm__go cr-bg__roll" onClick={roll}>🎲 Roll</button>}
          <div className="cr-bg__legend">{g.teams.map((ids, t) => <span key={t} style={{ '--tc': TEAMC[t][1] }}><i />{TEAMC[t][0]} · {g.pos[t]}</span>)}</div>
          <button className="cr-cm__ghost" onClick={() => setGame(null)}>Settings</button>
        </aside>
      </div>
      {burst}
    </FullScreen>
  )
}
