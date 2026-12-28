import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { FullScreen, play } from './ui.jsx'
import { unitOn, unitsSorted } from './quizlet.js'
import { useGameData } from './teamgame.jsx'
import './speaking.css'

// Beszédidő a kivetítőre: téma a unit beszédtémáiból (pörgetés), és három forma:
// 4/3/2 – ugyanaz a történet egyre rövidebb idő alatt, új párral · Just a minute – 1 perc, akadások számolva ·
// Conversation circles – körönként új pár és új téma. Az idő végén csengő és „Switch partners!”.
const MODES = [
  { id: 'fluency', label: '4 / 3 / 2', rounds: [120, 90, 60], hint: 'same story, new partner', sw: 'Switch partners!', sub: 'Tell the same story again – faster.' },
  { id: 'jam', label: 'Just a minute', rounds: [60], hint: 'no hesitation, no repetition', sw: 'Time!', sub: 'How many hesitations?' },
  { id: 'circles', label: 'Conversation circles', rounds: [90, 90, 90, 90], hint: 'new partner, new topic', sw: 'Switch partners!', sub: 'Inner circle: one step to the right.' },
]
const unitNo = (name) => Number(String(name || '').match(/(\d{1,2})/)?.[1]) || null
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export function SpeakingTool({ doc, day, onClose }) {
  const units = [...new Set(unitsSorted(doc).map((u) => unitNo(u.name)).filter((n) => n >= 1 && n <= 8))]
  const now = unitNo(unitOn(doc, day)?.name)
  const [unit, setUnit] = useState(now >= 1 && now <= 8 ? now : units[units.length - 1] || 1)
  const [data] = useGameData(unit)
  const [own, setOwn] = useState([])
  const topics = [...(data?.topics || []), ...own]
  const [topic, setTopic] = useState('')
  const seen = useRef(new Set())
  const spin = () => {
    const pool = topics.filter((t) => !seen.current.has(t) && t !== topic)
    const list = pool.length ? pool : topics.filter((t) => t !== topic)
    if (!pool.length) seen.current.clear()
    const t = list[Math.floor(Math.random() * list.length)]
    if (t) { seen.current.add(t); setTopic(t); play('pick') }
  }
  useEffect(() => { setTopic(''); seen.current.clear() }, [unit])
  useEffect(() => { if (!topic && data?.topics?.length) { const t = data.topics[Math.floor(Math.random() * data.topics.length)]; seen.current.add(t); setTopic(t) } }, [data, topic])

  const [mode, setMode] = useState(MODES[0])
  const [round, setRound] = useState(0)
  const [left, setLeft] = useState(MODES[0].rounds[0])
  const [running, setRunning] = useState(false)
  const [flash, setFlash] = useState(false)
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
  const pickMode = (m) => { setMode(m); setRound(0); setLeft(m.rounds[0]); setRunning(false); setHes(0) }
  const last = round >= mode.rounds.length - 1
  const next = () => {
    setFlash(false); setHes(0)
    if (last) { setRound(0); setLeft(mode.rounds[0]); return }
    setRound(round + 1); setLeft(mode.rounds[round + 1])
    if (mode.id === 'circles') spin()
    setTimeout(() => setRunning(true), 0)
  }
  const [adding, setAdding] = useState('')

  return (
    <FullScreen color="#7A2E57" onClose={onClose} className="cr-sp">
      <div className="cr-sp__wrap">
        <div className="cr-sp__top">
          <div className="cr-sp__modes" role="tablist">
            {MODES.map((m) => <button key={m.id} role="tab" aria-selected={mode.id === m.id} className={mode.id === m.id ? 'is-on' : ''} onClick={() => pickMode(m)}>{m.label}</button>)}
          </div>
          <label className="cr-sp__unit">
            <select value={unit} onChange={(e) => setUnit(Number(e.target.value))} aria-label="Unit">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>Unit {n}</option>)}
            </select>
            {data?.title && <span>{data.title}</span>}
          </label>
        </div>

        <div className="cr-sp__main">
          <div className="cr-sp__topic">
            <small>Your topic</small>
            <p>{topic || '…'}</p>
            <button className="cr-sp__spin" onClick={spin} disabled={topics.length < 2}>↻ Spin a new topic</button>
            <ul className="cr-sp__list">
              {topics.map((t) => <li key={t}><button className={t === topic ? 'is-on' : ''} onClick={() => setTopic(t)}>{t}</button></li>)}
              <li>
                <form onSubmit={(e) => { e.preventDefault(); const t = adding.trim(); if (t) { setOwn((o) => [...o, t]); setTopic(t); setAdding('') } }}>
                  <input value={adding} onChange={(e) => setAdding(e.target.value)} placeholder="+ add topic" aria-label="Add a topic" />
                </form>
              </li>
            </ul>
          </div>

          <div className="cr-sp__clock">
            <div className="cr-sp__rounds">
              {mode.rounds.map((s, i) => <span key={i} className={i < round ? 'is-done' : i === round ? 'is-now' : ''}>{i < round ? '✓ ' : ''}{mode.rounds.length > 1 ? `Round ${i + 1} · ` : ''}{mmss(s)}</span>)}
            </div>
            <div className={`cr-sp__time${left <= 10 && running ? ' is-low' : ''}`}>{mmss(left)}</div>
            <p className="cr-sp__hint">{mode.hint}</p>
            <div className="cr-sp__btns">
              <button className="cr-sp__go" onClick={() => (left > 0 ? setRunning((r) => !r) : next())}>{running ? 'Pause' : left === mode.rounds[round] ? 'Start' : left > 0 ? 'Go on' : 'Next round'}</button>
              <button className="cr-sp__ghost" onClick={() => { setRunning(false); setLeft(mode.rounds[round]) }}>Reset</button>
              {mode.id === 'jam' && (
                <span className="cr-sp__hes" title="Click + each time the speaker stops, says “ummm” or repeats a word">Hesitations: <b>{hes}</b>
                  <button onClick={() => setHes((h) => Math.max(0, h - 1))} aria-label="One less">−</button>
                  <button onClick={() => setHes((h) => h + 1)} aria-label="One more">+</button>
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {flash && (
          <motion.div className="cr-sp__flash" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} onClick={next}>
            <b>{mode.sw}</b>
            <span>{mode.id === 'jam' ? `${hes} hesitation${hes === 1 ? '' : 's'}` : last ? 'That was the last round.' : mode.sub}</span>
            <button onClick={(e) => { e.stopPropagation(); next() }}>{last ? 'Done' : `Start round ${round + 2} · ${mmss(mode.rounds[round + 1])}`}</button>
          </motion.div>
      )}
    </FullScreen>
  )
}
