// Act it out – kivetítő nézet. A jelenet szövege SOHA nem látszik rajta, csak felfedéskor.
// Látszik: a szereplők száma, a visszaszámláló, a nyelvtani súgó és a pontszámláló.
// A tanár telefonja a QR-kóddal csatlakozik (belépés nélkül, rövid kóddal) – az a vezérlő;
// telefon nélkül a laptopról is vezérelhető, a kártya pedig egy külön ablakban 5 mp-re megnézhető.
import { Art } from '../classroom/art.jsx'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FullScreen, play } from '../classroom/ui.jsx'
import { Convince, GameStart, TeamScore, TEAMS, useCurrentUnit, useTeamScore } from '../classroom/teamscore.jsx'
import { useKept } from '../classroom/gamesave.jsx'
import { Chips, Clock, Head } from '../classroom/textgames.jsx'
import { actUrl, createAct, qrSvg, useAct, useLeft } from './actapi.js'
import { Actors } from './actors.jsx'
import { langPick } from '../classroom/classlangui.jsx'
import { LANG_CATS } from '../classroom/classlang.js'
import './act.css'

const UNIT_ITEMS = [1, 2, 3, 4, 5, 6, 7, 8].map((u) => [u, String(u)])
const DIFF = [['mixed', 'Mixed'], ['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard']]
const ACTORS = [[1, '1 actor'], [2, '2 actors'], [3, '3 actors']]
const SECS = [[60, '60 s'], [90, '90 s'], [120, '2 min'], [180, '3 min']]
const toggle = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v].sort((a, b) => a - b))

function Qr({ text, size = 220 }) {
  const [q, setQ] = useState(null)
  useEffect(() => { let live = true; qrSvg(text).then((x) => live && setQ(x)); return () => { live = false } }, [text])
  return (
    <svg className="act-qr" width={size} height={size} viewBox={q ? `0 0 ${q.size} ${q.size}` : '0 0 10 10'} shapeRendering="crispEdges" aria-label="QR code for the teacher’s phone">
      <rect width="100%" height="100%" fill="#fff" />
      {q && <path d={q.d} fill="#241422" />}
    </svg>
  )
}

export default function ActItOut({ doc, day, onClose, onWin }) {
  const unitNow = useCurrentUnit(doc, day)
  const [units, setUnits] = useKept('units', () => [Math.min(8, Math.max(1, unitNow || 1))])
  const [diff, setDiff] = useKept('diff', 'mixed')
  const [actors, setActors] = useKept('actors', [])
  const [secs, setSecs] = useKept('secs', 90)
  const [tryCat, setTryCat] = useKept('tryCat', 'off') // „Try to use” a találgatóknak: órai nyelv kategória
  const [code, setCode] = useKept('code', null)
  const [busy, setBusy] = useState(false)
  const [fail, setFail] = useState('')
  const ts = useTeamScore(doc, day, { forms: ['class', 'teams'], convince: true })

  const start = async () => {
    setBusy(true); setFail('')
    try { const n = ts.on ? ts.split.length : 1; const d = await createAct({ units, diff, actors, secs, teams: n, names: ts.on ? ts.split.map((_, t) => ts.name(t)) : [] }); setCode(d.code); ts.start() }
    catch (e) { setFail(e.message === 'empty' ? 'No cards match these filters – choose more units or another difficulty.' : 'Could not start the game – check the connection.') }
    setBusy(false)
  }

  if (!code) {
    return (
      <FullScreen color="#8C3F6B" onClose={onClose} className="cr-cm cr-tx act">
        <div className="cr-cm__setup">
          <Head art="act" title="Act it out" lead="A small team acts out a secret scene – no words! The class guesses in a full sentence, with the grammar of the unit. Control it from your phone: scan the QR code after Start." />
          <Chips label="Units" items={UNIT_ITEMS} on={units} set={(u) => setUnits((l) => (l.includes(u) && l.length === 1 ? l : toggle(l, u)))} />
          <Chips label="Level" items={DIFF} on={diff} set={setDiff} />
          <Chips label="Actors" items={[...ACTORS, ['all', 'Any']]} on={actors.length ? actors : ['all']} set={(n) => setActors((l) => (n === 'all' ? [] : toggle(l, n)))} />
          <Chips label="Timer" items={SECS} on={secs} set={setSecs} />
          <Chips label="Try to use" wide items={[['off', 'Off'], ...LANG_CATS.map((c) => [c, c])]} on={tryCat} set={setTryCat} />
          <GameStart ts={ts} doc={doc} />
          {fail && <p className="cr-tx__none">{fail}</p>}
          <button className="cr-cm__go" disabled={busy} onClick={start}>{busy ? 'Shuffling the cards…' : 'Start'}</button>
        </div>
        <TeamScore ts={ts} turns doc={doc} day={day} game="Act it out" onWin={onWin} />
      </FullScreen>
    )
  }
  return <ActStage key={code} code={code} doc={doc} day={day} ts={ts} tryCat={tryCat} onWin={onWin} onClose={onClose} onSettings={() => setCode(null)} />
}

function ActStage({ code, doc, day, ts, tryCat, onWin, onClose, onSettings }) {
  const { st, err, act, offset } = useAct(code, 'screen', 1000)
  const left = useLeft(st, offset)
  const [join, setJoin] = useState(true) // a QR-kód nagyban az elején
  const [tryList, setTryList] = useState(() => (tryCat && tryCat !== 'off' ? langPick(tryCat, 3) : []))
  const url = actUrl(code)

  // a pontszám a munkamenetben él: a telefonon adott pont itt is megjelenik (örömjelenettel), a laptopon állított pont a telefonra is
  const server = useRef(null)
  useEffect(() => {
    if (!st) return
    const prev = server.current
    server.current = st.score
    if (!ts.on) return
    const mine = st.score.map((_, t) => ts.score[t] || 0)
    if (!prev) { if (String(mine) !== String(st.score)) ts.setScore(st.score); return }
    const d = st.score.map((v, t) => v - mine[t])
    if (d.some((x) => x > 0)) d.forEach((x, t) => { if (x > 0) ts.add(t, x, `+${x} ${ts.name(t)}`) })
    else if (d.some(Boolean)) ts.setScore(st.score)
  }, [String(st?.score)]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const s = server.current
    if (!ts.on || !s) return
    const mine = s.map((_, t) => ts.score[t] || 0)
    if (String(s) !== String(mine)) { server.current = mine; act('score', { score: mine }) }
  }, [String(ts.score)]) // eslint-disable-line react-hooks/exhaustive-deps

  // új kártya: új kérdés („You got me!” újra adható)
  useEffect(() => { ts.next(0) }, [st?.rest]) // eslint-disable-line react-hooks/exhaustive-deps
  // csipogás az utolsó másodpercekben, gong a végén
  const last = useRef(null)
  useEffect(() => {
    if (!st?.endsAt) { last.current = null; return }
    if (last.current != null && left !== last.current) { if (left === 0) play('alarm'); else if (left <= 3) play('tick') }
    last.current = left
  }, [left, st?.endsAt])

  // „Show card to actors”: külön kis ablakban 5 mp-re (a kivetítő ezalatt „Actors only” képet mutat)
  const peek = () => {
    const w = window.open(`${url}?peek=1`, 'act-peek', 'popup,width=520,height=620')
    act('peek')
    if (!w) alert('Allow pop-ups for this site to show the card on the laptop only.')
  }

  if (err === 'gone') {
    return (
      <FullScreen color="#8C3F6B" onClose={onClose} className="cr-cm cr-tx act">
        <div className="cr-tx__play"><p className="cr-tx__none">This game has ended (games last 3 hours).</p><button className="cr-cm__go" onClick={onSettings}>New game</button></div>
      </FullScreen>
    )
  }
  const c = st?.card
  const solved = st?.solvedBy != null
  return (
    <FullScreen color="#8C3F6B" onClose={onClose} className="cr-cm cr-tx act">
      <button className="act-join" onClick={() => setJoin(true)} title="Connect your phone">
        <Qr text={url} size={46} /><span><small>Phone</small><b>{code}</b></span>
      </button>
      <div className="cr-tx__play act-play">
        {!st ? <p className="cr-tx__none">Loading…</p> : st.done ? (
          <div className="act-over">
            <p className="cr-full__kicker">That’s all the cards!</p>
            <div className="cr-cm__btns">
              <button className="cr-cm__go" onClick={() => (ts.on ? ts.setStage('end') : onSettings())}>{ts.on ? 'Finish · who won?' : 'Finish'}</button>
              <button className="cr-tx__soft" onClick={onSettings}>New round</button>
            </div>
          </div>
        ) : (
          <>
            <div className="cr-cm__top"><span>Act it out · Unit {c?.u}</span><span>{st.rest === 1 ? 'Last card' : `${st.rest} cards left`}</span></div>
            <AnimatePresence mode="wait">
              {st.peeking && !st.revealed ? (
                <motion.div key="peek" className="act-card act-card--peek" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }}>
                  <span className="act-eyes" aria-hidden="true"><Art name="blush" className="cr-art" /></span>
                  <b>Actors only – look at the laptop!</b>
                  <small>Everyone else: eyes on your desk.</small>
                </motion.div>
              ) : st.revealed ? (
                <motion.div key={`rev-${st.pos}`} className="act-card act-card--open" initial={{ rotateY: 90, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 16 }}>
                  {solved && <span className="act-solved" style={{ '--tc': st.score.length > 1 ? TEAMS[st.solvedBy][1] : '#2E9A5B' }}>{st.score.length > 1 ? `${ts.name(st.solvedBy)} got it!` : 'Got it!'}</span>}
                  <small className="act-lbl">The scene</small>
                  <p className="act-scene">{c.s}</p>
                  <small className="act-lbl">The sentence</small>
                  <p className="act-answer">“{c.a}”</p>
                </motion.div>
              ) : (
                <motion.div key={`back-${st.pos}`} className="act-card act-card--back" initial={{ y: 30, opacity: 0, rotate: -3 }} animate={{ y: 0, opacity: 1, rotate: 0 }} exit={{ y: -20, opacity: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 16 }}>
                  <Actors n={c.n} />
                  <b className="act-who">{c.n === 1 ? 'One actor' : c.n === 2 ? 'Two actors' : 'Three actors'} – no words!</b>
                  <span className="act-diff">{c.d}</span>
                </motion.div>
              )}
            </AnimatePresence>
            {!ts.on && st.score.length > 1 && <div className="act-score">{st.score.map((v, t) => <b key={t} style={{ '--tc': TEAMS[t][1] }}>{ts.name(t)} <em>{v}</em></b>)}</div>}
            <div className="act-hint">
              <span className="cr-cm__lbl">Guess with</span>
              <b>{c.g}</b>
              <small>in a full sentence</small>
            </div>
            {tryList.length > 0 && (
              <div className="act-try">
                <span className="cr-cm__lbl">Try to use</span>
                {tryList.map((x) => <b key={x.id}>{x.en}</b>)}
                <button type="button" onClick={() => setTryList(langPick(tryCat, 3))} aria-label="Other phrases" title="Other phrases">↻</button>
              </div>
            )}
            <div className="act-clockrow">
              <Clock left={left} total={st.secs} size="lg" />
            </div>
            {/* a laptopról is vezérelhető (telefon nélkül) */}
            <div className="cr-cm__btns act-ctl">
              {!st.revealed && <button className="cr-tx__soft" onClick={peek}>Show card to actors</button>}
              {!st.revealed && (st.endsAt ? <button className="cr-tx__soft" onClick={() => act('pause')}>Pause</button> : <button className="cr-cm__go" onClick={() => act('start')}>▶ Start timer</button>)}
              {(solved || st.revealed) && <Convince ts={ts} />}
              {!solved && (st.score.length > 1 ? st.score.map((_, t) => <button key={t} className="act-ok" style={{ '--tc': TEAMS[t][1] }} onClick={() => act('correct', { team: t })}>✓ {ts.name(t)}</button>) : <button className="act-ok" style={{ '--tc': '#2E9A5B' }} onClick={() => act('correct', { team: 0 })}>✓ Got it</button>)}
              {!st.revealed && <button className="cr-tx__soft" onClick={() => act('reveal')}>Reveal</button>}
              {!st.revealed && <button className="cr-tx__soft" onClick={() => act('skip')}>Skip</button>}
              {st.revealed && <button className="cr-cm__go" onClick={() => act('next')}>Next card →</button>}
              <button className="cr-cm__ghost" onClick={onSettings}>Settings</button>
            </div>
          </>
        )}
        {err === 'offline' && <p className="act-offline">Reconnecting…</p>}
      </div>
      <AnimatePresence>
        {join && (
          <motion.div className="act-joinsheet" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="act-joinsheet__card" initial={{ scale: 0.85, y: 20 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 240, damping: 18 }}>
              <p className="cr-full__kicker">Teacher’s phone</p>
              <Qr text={url} size={260} />
              <p className="act-joinsheet__code">or open <b>{window.location.host}/act</b> · code <b>{code}</b></p>
              <p className="act-joinsheet__note">Your phone shows the secret card and the buttons – the board never shows the scene until you reveal it.</p>
              <div className="cr-cm__btns">
                <button className="cr-cm__go" onClick={() => setJoin(false)}>Ready – play!</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <TeamScore ts={ts} turns doc={doc} day={day} game="Act it out" onWin={onWin} />
    </FullScreen>
  )
}
