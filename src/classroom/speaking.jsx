import { useEffect, useMemo, useRef, useState } from 'react'
import { useKept, useOnChange } from './gamesave.jsx'
import { motion } from 'framer-motion'
import { FullScreen, play } from './ui.jsx'
import { unitOn, unitsSorted } from './quizlet.js'
import Avatar from './Avatar.jsx'
import { isAbsent, projName, sortStudents } from './model.js'
import { LvTag, WORD_SRC, useWordData } from './wordsrc.jsx'
import { langPick } from './classlangui.jsx'
import { LANG_CATS } from './classlang.js'
import { PlayAs, TeamScore, useTeamScore, useUnits } from './teamscore.jsx'
import { SpeedCircle } from './speedcircle.jsx'
import './speaking.css'

// Beszédidő a kivetítőre, a téma a unit beszédtémáiból (pörgetés vagy választás).
// Pairs (alap): közös visszaszámláló, A beszél → „Swap! B speaks” → B beszél → új pár, rövidebb idő (60 → 45 → 30).
//   Opcionálisan „Try to use:” 6 szó a unit szólistájából.
// Volunteer: egy önként vállaló diák 1 percig beszél, az akadásokat számoljuk. A végén +½ „Be brave” – diákonként óránként legfeljebb egyszer.
//   A kivetítőn csak becenév látszik.
// 4/3/2 és Conversation circles: több kör, új pár.
const MODES = [
  { id: 'pairs', label: 'Pairs' },
  { id: 'volunteer', label: 'Volunteer', rounds: [60], hint: 'one minute – no hesitation, no repetition' },
  { id: 'fluency', label: '4 / 3 / 2', rounds: [120, 90, 60], hint: 'same story, new partner', sw: 'Switch partners!', sub: 'Tell the same story again – faster.' },
  { id: 'circles', label: 'Conversation circles', rounds: [90, 90, 90, 90], hint: 'new partner, new topic', sw: 'Switch partners!', sub: 'Outside circle: one step to your right.' },
]
const PAIR_TIMES = [45, 60, 90, 120]
const shorter = (s) => Math.max(30, Math.round((s * 0.75) / 15) * 15)
const unitNo = (name) => Number(String(name || '').match(/(\d{1,2})/)?.[1]) || null
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const clean = (w) => String(w).replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s+/g, ' ').trim()

export function SpeakingTool({ doc, day, onClose, onWin, braveDone = [], initialMode }) {
  const present = useMemo(() => sortStudents(doc.students || []).filter((s) => !isAbsent(doc, s.id, day)), [doc, day])
  const [brave, setBrave] = useState(() => new Set(braveDone)) // ezen az órán már kapott „Be brave” +½-et
  const [vol, setVol] = useKept('vol', null)
  const giveBrave = () => { if (!vol || brave.has(vol)) return; onWin?.([vol], 'Be brave · Volunteer speaking'); setBrave((b) => new Set([...b, vol])); play('positive') }
  const units = [...new Set(unitsSorted(doc).map((u) => unitNo(u.name)).filter((n) => n >= 1 && n <= 8))]
  const now = unitNo(unitOn(doc, day)?.name)
  const [unit, setUnit] = useUnits(now >= 1 && now <= 8 ? now : units[units.length - 1] || 1)
  const [wsrc, setWsrc] = useKept('wsrc', 'both') // „Try to use” szavai: Book / B1–B2 / Both
  const [lcat, setLcat] = useKept('lcat', 'Giving opinions') // „Try to use” órai nyelvből: a kategória
  const [data] = useWordData(unit, wsrc === 'lang' ? 'book' : wsrc)
  const [own, setOwn] = useKept('own', [])
  const topics = [...(data?.topics || []), ...own]
  const [topic, setTopic] = useKept('topic', '')
  const seen = useRef(new Set())
  const spin = () => {
    const pool = topics.filter((t) => !seen.current.has(t) && t !== topic)
    const list = pool.length ? pool : topics.filter((t) => t !== topic)
    if (!pool.length) seen.current.clear()
    const t = list[Math.floor(Math.random() * list.length)]
    if (t) { seen.current.add(t); setTopic(t); play('pick') }
  }
  useOnChange(unit, () => { setTopic(''); seen.current.clear() })
  useEffect(() => { if (!topic && data?.topics?.length) { const t = data.topics[Math.floor(Math.random() * data.topics.length)]; seen.current.add(t); setTopic(t) } }, [data, topic])

  // „Try to use:” – 6 szó a unit szólistájából
  const [tryOn, setTryOn] = useKept('tryOn', false)
  const [trySeed, setTrySeed] = useState(0)
  const [tryWords, setTryWords] = useKept('tryWords', [])
  const pickTry = () => (wsrc === 'lang' ? langPick(lcat, 4).map((x) => ({ w: x.en, hu: x.hu })) : [...(data?.words || []).filter((w) => !w.x)].sort(() => Math.random() - 0.5).slice(0, 6))
  useEffect(() => { if (data && !tryWords.length) setTryWords(pickTry()) }, [data, tryWords.length]) // eslint-disable-line react-hooks/exhaustive-deps
  useOnChange(trySeed, () => setTryWords(pickTry()))
  useOnChange(unit, () => setTryWords([]))
  useOnChange(wsrc, () => setTryWords(pickTry()))
  useOnChange(lcat, () => setTryWords(pickTry()))

  const srcBtns = tryOn && (
    <>
      {[...WORD_SRC, ['lang', 'Classroom language']].map(([v, t]) => <button key={v} className={wsrc === v ? 'is-on' : ''} onClick={() => setWsrc(v)}>{t}</button>)}
      {wsrc === 'lang' && <select className="cr-sp__cat" value={lcat} onChange={(e) => setLcat(e.target.value)} aria-label="Classroom language topic">{LANG_CATS.map((c) => <option key={c} value={c}>{c}</option>)}</select>}
    </>
  )
  const [mode, setMode] = useKept('mode', () => MODES.find((m) => m.id === initialMode) || MODES[0])
  // munkaforma: a páros feladatoknál a párok az óra legutóbbi beosztásából; az önkéntes beszédnél opcionális csapatpontozás
  const ts = useTeamScore(doc, day, mode.id === 'volunteer' ? { forms: ['class', 'teams'] } : { forms: ['pairs'] })
  const [pairTime, setPairTime] = useKept('pairTime', 60)
  const [round, setRound] = useKept('round', 0)
  const [who, setWho] = useKept('who', 'A') // páros mód: ki beszél
  const [left, setLeft] = useState(60)
  const [running, setRunning] = useState(false)
  const [flash, setFlash] = useState(null) // 'swap' | 'done' | 'switch'
  const [hes, setHes] = useState(0)
  const endAt = useRef(0)
  useEffect(() => {
    if (!running) return
    endAt.current = Date.now() + left * 1000
    const id = setInterval(() => {
      const s = Math.max(0, Math.ceil((endAt.current - Date.now()) / 1000))
      setLeft(s)
      if (s <= 0) { setRunning(false); setFlash(true); play('alarm') }
    }, 200)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running])
  const full = mode.id === 'pairs' ? pairTime : mode.rounds[round]
  const startAt = (s) => { setLeft(s); setTimeout(() => setRunning(true), 0) }
  const pickMode = (m) => { setMode(m); setRound(0); setWho('A'); setLeft(m.id === 'pairs' ? pairTime : m.rounds[0]); setRunning(false); setHes(0); setFlash(null) }
  const last = mode.rounds ? round >= mode.rounds.length - 1 : false
  // a kör vége után
  const next = () => {
    setFlash(null)
    if (mode.id === 'pairs') {
      if (who === 'A') { setWho('B'); startAt(pairTime); return }
      return
    }
    setHes(0)
    if (last) { setRound(0); setLeft(mode.rounds[0]); return }
    setRound(round + 1); setLeft(mode.rounds[round + 1])
    if (mode.id === 'circles') spin()
    setTimeout(() => setRunning(true), 0)
  }
  const newPartner = () => {
    const t = shorter(pairTime)
    setFlash(null); setPairTime(t); setRound(round + 1); setWho('A'); startAt(t)
  }
  const resetPairs = (t = pairTime) => { setFlash(null); setRunning(false); setRound(0); setWho('A'); setPairTime(t); setLeft(t) }

  const [adding, setAdding] = useState('')

  return (
    <FullScreen color="#7A2E57" onClose={onClose} className="cr-sp">
      <div className="cr-sp__wrap">
        <div className="cr-sp__top">
          <div className="cr-sp__modes" role="tablist">
            {MODES.map((m) => <button key={m.id} role="tab" aria-selected={mode.id === m.id} className={mode.id === m.id ? 'is-on' : ''} onClick={() => pickMode(m)}>{m.label}</button>)}
          </div>
          <PlayAs ts={ts} doc={doc} />
          <label className="cr-sp__unit">
            <span className="cr-sp__units" role="group" aria-label="Units">
              <small>Units</small>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <button key={n} type="button" className={unit.includes(n) ? 'is-on' : ''} onClick={() => setUnit(n)}>{n}</button>)}
            </span>
            {data?.title && <span>{data.title}</span>}
          </label>
        </div>

        <div className={`cr-sp__main${mode.id === 'circles' || mode.id === 'fluency' ? ' is-ring' : ''}`}>
          <div className="cr-sp__topic">
            <small>{mode.id === 'pairs' ? 'Talk about' : 'Your topic'}</small>
            <p>{topic || '…'}</p>
            <button className="cr-sp__spin" onClick={spin} disabled={topics.length < 2}>↻ Spin a new topic</button>
            {mode.id === 'pairs' && tryOn && tryWords.length > 0 && (
              <div className="cr-sp__try">
                <b>Try to use:</b>
                <ul>{tryWords.map((w) => <li key={w.w}>{clean(w.w)}<LvTag w={w} /></li>)}</ul>
                <button className="cr-sp__mini" onClick={() => setTrySeed((n) => n + 1)} aria-label="Other words">↻</button>
              </div>
            )}
            {(mode.id === 'circles' || mode.id === 'fluency') && <SpeedCircle present={present} students={doc.students || []} round={round} />}
            {!(mode.id === 'circles' || mode.id === 'fluency') && <ul className="cr-sp__list">
              {topics.map((t) => <li key={t}><button className={t === topic ? 'is-on' : ''} onClick={() => setTopic(t)}>{t}</button></li>)}
              <li>
                <form onSubmit={(e) => { e.preventDefault(); const t = adding.trim(); if (t) { setOwn((o) => [...o, t]); setTopic(t); setAdding('') } }}>
                  <input value={adding} onChange={(e) => setAdding(e.target.value)} placeholder="+ add topic" aria-label="Add a topic" />
                </form>
              </li>
            </ul>}
          </div>

          <div className="cr-sp__clock">
            {mode.id === 'pairs' ? (
              <div className="cr-sp__rounds">
                <span className="is-now">{round ? `Round ${round + 1} · new partner` : 'Round 1'}</span>
                <span className={who === 'A' ? 'is-now is-who' : 'is-done'}>A speaks</span>
                <span className={who === 'B' ? 'is-now is-who' : ''}>B speaks</span>
              </div>
            ) : (
              <div className="cr-sp__rounds">
                {mode.rounds.map((s, i) => <span key={i} className={i < round ? 'is-done' : i === round ? 'is-now' : ''}>{i < round ? '✓ ' : ''}{mode.rounds.length > 1 ? `Round ${i + 1} · ` : ''}{mmss(s)}</span>)}
              </div>
            )}
            <div className={`cr-sp__time${left <= 10 && running ? ' is-low' : ''}`}>{mmss(left)}</div>
            {mode.id === 'pairs'
              ? <p className="cr-sp__hint">{who} speaks, {who === 'A' ? 'B' : 'A'} listens and asks one question at the end</p>
              : <p className="cr-sp__hint">{mode.hint}</p>}
            <div className="cr-sp__btns">
              <button className="cr-sp__go" onClick={() => (left > 0 ? setRunning((r) => !r) : next())}>{running ? 'Pause' : left === full ? 'Start' : left > 0 ? 'Go on' : 'Next'}</button>
              <button className="cr-sp__ghost" onClick={() => (mode.id === 'pairs' ? resetPairs() : (setRunning(false), setLeft(full)))}>Reset</button>
              {mode.id === 'volunteer' && (
                <span className="cr-sp__hes" title="Click + each time the speaker stops, says “ummm” or repeats a word">Hesitations: <b>{hes}</b>
                  <button onClick={() => setHes((h) => Math.max(0, h - 1))} aria-label="One less">−</button>
                  <button onClick={() => setHes((h) => h + 1)} aria-label="One more">+</button>
                </span>
              )}
            </div>
            {mode.id === 'pairs' && !running && left === full && round === 0 && who === 'A' && (
              <div className="cr-sp__opts">
                {PAIR_TIMES.map((t) => <button key={t} className={pairTime === t ? 'is-on' : ''} onClick={() => resetPairs(t)}>{mmss(t)}</button>)}
                <button className={tryOn ? 'is-on' : ''} onClick={() => setTryOn((x) => !x)}>Try to use: words</button>{srcBtns}
              </div>
            )}
            {mode.id === 'pairs' && !(!running && left === full && round === 0 && who === 'A') && (
              <div className="cr-sp__opts"><button className={tryOn ? 'is-on' : ''} onClick={() => setTryOn((x) => !x)}>Try to use: words</button>{srcBtns}</div>
            )}
          </div>
        </div>
      </div>

      {mode.id === 'volunteer' && !flash && <TeamScore ts={ts} doc={doc} day={day} game="Speaking · Volunteer" onWin={onWin} />}
      {flash && (
        <motion.div className="cr-sp__flash" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
          {mode.id === 'pairs' ? (
            who === 'A' ? (
              <>
                <b>Swap!</b>
                <span>B speaks</span>
                <button onClick={next}>Start · B speaks · {mmss(pairTime)}</button>
              </>
            ) : (
              <>
                <b>Time!</b>
                <span>Ask your partner one question. Then find a new partner.</span>
                <button onClick={newPartner}>New partner, shorter time · {mmss(shorter(pairTime))}</button>
                <button className="is-ghost" onClick={() => resetPairs()}>Finish</button>
              </>
            )
          ) : mode.id === 'volunteer' ? (
            <>
              <b>Time!</b>
              <span>{hes} hesitation{hes === 1 ? '' : 's'}</span>
              <div className="cr-sp__vol">
                <span>Who was brave?</span>
                <ul>
                  {present.map((s) => (
                    <li key={s.id}>
                      <button className={vol === s.id ? 'is-on' : ''} disabled={brave.has(s.id)} onClick={() => setVol(s.id)} title={brave.has(s.id) ? 'Already got +½ for being brave this lesson' : undefined}>
                        <Avatar a={s.avatar} /><small>{brave.has(s.id) ? '✓ ' : ''}{projName(s, doc.students)}</small>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              {vol && !brave.has(vol) && <button onClick={giveBrave}>+½ Be brave · {projName(present.find((s) => s.id === vol), doc.students)}</button>}
              <button className="is-ghost" onClick={() => { setFlash(null); setHes(0); setLeft(full); setVol(null) }}>Next volunteer</button>
            </>
          ) : (
            <>
              <b>{mode.sw}</b>
              <span>{last ? 'That was the last round.' : mode.sub}</span>
              <button onClick={next}>{last ? 'Done' : `Start round ${round + 2} · ${mmss(mode.rounds[round + 1])}`}</button>
            </>
          )}
        </motion.div>
      )}
    </FullScreen>
  )
}
