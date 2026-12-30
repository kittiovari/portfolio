import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import { FullScreen, play } from './ui.jsx'
import { useGameData } from './teamgame.jsx'
import { useCurrentUnit } from './teamscore.jsx'
import './dice.css'

// Dobókocka a dockról – élethű 3D kocka a filcasztalon. Sima számkocka (1–3 db) vagy „tartalmas” kocka
// a unit anyagából: beszédtémák (+ időkocka), rendhagyó igék, a unit szavai, kérdőszó (+ szókocka), kvízkérdések.
// Semmi kitalált tartalom: a hat oldal a meglévő unit-adatból sorsolódik, és a kockán mind a hat ott van.

const TYPES = [
  { id: 'number', label: 'Numbers', mini: '⚂' },
  { id: 'topic', label: 'Topics', mini: '💬' },
  { id: 'verb', label: 'Verbs', mini: 'go' },
  { id: 'word', label: 'Words', mini: 'Aa' },
  { id: 'wh', label: 'Questions', mini: '?' },
  { id: 'quiz', label: 'Quiz', mini: '★' },
]
const WH = ['Who', 'What', 'Where', 'When', 'Why', 'How']
const SECS = ['30 s', '45 s', '60 s', '30 s', '45 s', '60 s']
const UNITS = [1, 2, 3, 4, 5, 6, 7, 8]
const shuffle = (a) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]] } return x }
const six = (pool) => { if (!pool.length) return []; let out = []; while (out.length < 6) out = [...out, ...shuffle(pool)]; return out.slice(0, 6) }

// egy oldal: { n } számkocka · { t, a?, sub? } szöveg, megoldás, kis felirat
function facesFor(kind, data) {
  if (kind === 'number') return [1, 2, 3, 4, 5, 6].map((n) => ({ n }))
  if (kind === 'wh') return WH.map((t) => ({ t }))
  if (kind === 'time') return SECS.map((t) => ({ t }))
  if (!data) return []
  if (kind === 'topic') return six((data.topics || []).map((t) => ({ t })))
  if (kind === 'verb') return six((data.irregular || []).map((v) => ({ t: v.v, a: `${v.ps} · ${v.pp}`, sub: 'Past simple · past participle' })))
  if (kind === 'word') return six((data.words || []).filter((w) => w.w.length < 22).map((w) => ({ t: w.w, a: w.d || w.hu, sub: 'Meaning' })))
  if (kind === 'quiz') return six((data.jeopardy || []).map((j) => ({ t: j.q, a: j.a, sub: j.cat })))
  return []
}

// az oldalak helye a kockán, és a kocka forgatása, hogy az adott oldal nézzen felénk
const PLACE = ['rotateY(0deg)', 'rotateY(90deg)', 'rotateY(180deg)', 'rotateY(-90deg)', 'rotateX(90deg)', 'rotateX(-90deg)']
const SHOW = [[0, 0], [0, -90], [0, 180], [0, 90], [-90, 0], [90, 0]]
const PIPS = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }

function FaceBody({ f }) {
  if (f?.n) return <span className="cr-dice__pips">{Array.from({ length: 9 }, (_, k) => <i key={k} className={PIPS[f.n].includes(k) ? 'is-on' : ''} />)}</span>
  const t = f?.t || ''
  return <span className={`cr-dice__txt${t.length > 55 ? ' is-xl' : t.length > 22 ? ' is-long' : ''}`}>{t}</span>
}

// egy 3D kocka; a dobást a szülő indítja (roll: { v, turn, from })
function Cube({ faces, roll, tint, idx, onLand }) {
  const ctl = useAnimationControls()
  const shadow = useAnimationControls()
  const last = useRef([0, 0])
  useEffect(() => {
    if (!roll) return
    const [bx, by] = SHOW[roll.v]
    const spinX = 360 * (2 + Math.floor(Math.random() * 2)), spinY = 360 * (2 + Math.floor(Math.random() * 2))
    // mindig előre forogjon tovább: a célt a mostani forgatás fölé visszük
    const up = (cur, base, spin) => { const k = Math.ceil((cur - base) / 360); return base + 360 * k + spin }
    const rx = up(last.current[0], bx, spinX), ry = up(last.current[1], by, spinY)
    last.current = [rx, ry]
    const dir = idx % 2 ? -1 : 1
    const dur = 1.15 + idx * 0.12
    ctl.start({
      rotateX: [null, rx], rotateY: [null, ry],
      x: [dir * -160, dir * -40, dir * 18, 0], y: [-120, 0, -34, 0],
      transition: { duration: dur, ease: [0.2, 0.7, 0.3, 1], times: [0, 0.45, 0.72, 1] },
    }).then(() => onLand?.())
    shadow.start({ scale: [0.5, 1, 0.75, 1], opacity: [0.2, 0.55, 0.35, 0.55], x: [dir * -160, dir * -40, dir * 18, 0], transition: { duration: dur, times: [0, 0.45, 0.72, 1] } })
  }, [roll?.turn]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="cr-dice__spot">
      <motion.i className="cr-dice__shadow" animate={shadow} initial={{ opacity: 0.55 }} />
      <motion.div className={`cr-dice__cube${faces[0]?.n ? ' is-num' : ''}`} style={{ '--dt': tint }} animate={ctl} initial={{ rotateX: -18, rotateY: 24 }}>
        {faces.map((f, k) => <div key={k} className="cr-dice__face" style={{ transform: `${PLACE[k]} translateZ(calc(var(--ds) / 2))` }}><FaceBody f={f} /></div>)}
      </motion.div>
    </div>
  )
}

export function DiceTool({ doc, day, onClose }) {
  const cur = useCurrentUnit(doc, day)
  const [unit, setUnit] = useState(cur >= 1 && cur <= 8 ? cur : 1)
  const [unitOpen, setUnitOpen] = useState(false)
  const [kind, setKind] = useState('number')
  const [count, setCount] = useState(2)
  const [extra, setExtra] = useState(true) // téma + időkocka · kérdőszó + szókocka
  const needsData = kind !== 'number' && (kind !== 'wh' || extra)
  const [data] = useGameData(needsData ? unit : null)
  const [seed, setSeed] = useState(0)
  const dice = useMemo(() => {
    void seed
    if (kind === 'number') return Array.from({ length: count }, () => facesFor('number'))
    const main = facesFor(kind, data)
    if (kind === 'topic' && extra) return [main, facesFor('time')]
    if (kind === 'wh' && extra) return [main, facesFor('word', data)]
    return [main]
  }, [kind, data, count, extra, seed])
  const [roll, setRoll] = useState(null) // { vals, turn }
  const [landed, setLanded] = useState(0)
  const [shown, setShown] = useState(false)
  const ready = dice.length > 0 && dice.every((d) => d.length === 6)
  const sig = `${kind}-${unit}-${seed}-${count}-${extra}`
  const live = roll && roll.sig === sig ? roll : null // a beállítás váltása után a régi dobás már nem érvényes
  const rolling = live && landed < dice.length
  useEffect(() => { setRoll(null); setShown(false) }, [kind, unit, seed, count, extra])

  const go = () => {
    if (!ready || rolling) return
    setShown(false); setLanded(0)
    setRoll((r) => ({ vals: dice.map(() => Math.floor(Math.random() * 6)), turn: (r?.turn || 0) + 1, sig }))
    play('tick'); setTimeout(() => play('tick'), 260); setTimeout(() => play('tick'), 520)
  }
  const land = () => setLanded((n) => { if (n + 1 >= dice.length) play('pick'); return n + 1 })

  // szóköz · megrázás (telefonon)
  const goRef = useRef(go); goRef.current = go
  useEffect(() => {
    const k = (e) => { if (e.key === ' ' && !e.target.closest?.('input, textarea')) { e.preventDefault(); goRef.current() } }
    let lastShake = 0
    const m = (e) => {
      const a = e.accelerationIncludingGravity; if (!a) return
      const f = Math.abs(a.x || 0) + Math.abs(a.y || 0) + Math.abs(a.z || 0)
      if (f > 38 && Date.now() - lastShake > 1500) { lastShake = Date.now(); goRef.current() }
    }
    window.addEventListener('keydown', k); window.addEventListener('devicemotion', m)
    return () => { window.removeEventListener('keydown', k); window.removeEventListener('devicemotion', m) }
  }, [])

  const done = Boolean(live) && !rolling
  const v = (k) => dice[k]?.[live?.vals[k]] || {}
  const sum = kind === 'number' && done ? live.vals.reduce((s, x) => s + x + 1, 0) : null
  const main = done ? v(0) : null
  const tints = ['#FFFFFF', '#FFE7A3', '#CFEBD6']
  const type = TYPES.find((t) => t.id === kind)

  return (
    <FullScreen color="#1E6B57" onClose={onClose} className="cr-dice">
      <div className="cr-dice__wrap">
        {/* felső sáv: unit és a kis kapcsolók */}
        <header className="cr-dice__bar">
          <b className="cr-dice__title">{type.label} dice</b>
          {kind === 'number' && (
            <span className="cr-dice__step" aria-label="Number of dice">
              <button type="button" onClick={() => setCount((c) => Math.max(1, c - 1))} disabled={count <= 1} aria-label="One die less">−</button>
              <span>{count} {count > 1 ? 'dice' : 'die'}</span>
              <button type="button" onClick={() => setCount((c) => Math.min(3, c + 1))} disabled={count >= 3} aria-label="One more die">+</button>
            </span>
          )}
          {kind === 'topic' && <button type="button" className={`cr-dice__pill${extra ? ' is-on' : ''}`} aria-pressed={extra} onClick={() => setExtra((x) => !x)}>⏱ Time die</button>}
          {kind === 'wh' && <button type="button" className={`cr-dice__pill${extra ? ' is-on' : ''}`} aria-pressed={extra} onClick={() => setExtra((x) => !x)}>Aa Word die</button>}
          {needsData && (
            <span className="cr-dice__unitwrap">
              <button type="button" className="cr-dice__pill is-unit" aria-expanded={unitOpen} onClick={() => setUnitOpen((o) => !o)}>Unit {unit} ▾</button>
              <AnimatePresence>
                {unitOpen && (
                  <motion.span className="cr-dice__units" initial={{ opacity: 0, y: -6, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6 }}>
                    {UNITS.map((u) => <button key={u} type="button" className={u === unit ? 'is-on' : ''} onClick={() => { setUnit(u); setUnitOpen(false) }}>{u}</button>)}
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
          )}
          {needsData && <button type="button" className="cr-dice__pill" onClick={() => setSeed((s) => s + 1)} title="Draw six new faces from the unit">↻ New faces</button>}
        </header>

        {/* az asztal */}
        <button type="button" className="cr-dice__table" onClick={go} disabled={!ready} aria-label="Roll the dice">
          {ready
            ? dice.map((faces, k) => <Cube key={`${kind}-${k}-${seed}-${count}`} idx={k} faces={faces} tint={tints[k]} roll={live ? { v: live.vals[k], turn: live.turn } : null} onLand={land} />)
            : <span className="cr-dice__wait">Loading Unit {unit}…</span>}
          {!live && ready && <span className="cr-dice__hint">Tap the table{typeof window !== 'undefined' && 'ondevicemotion' in window ? ' or shake your phone' : ''}</span>}
        </button>

        {/* eredmény – nagyban, hogy a hosszú téma is olvasható legyen */}
        <div className="cr-dice__result" aria-live="polite">
          <AnimatePresence mode="wait">
            {done && (
              <motion.div key={live.turn} className="cr-dice__card" initial={{ opacity: 0, y: 14, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }}>
                {sum != null && (count > 1 ? <p className="cr-dice__big is-row">{live.vals.map((x) => x + 1).join(' + ')} = <b>{sum}</b></p> : <p className="cr-dice__big is-row"><b>{sum}</b></p>)}
                {kind === 'wh' && extra && <p className="cr-dice__big">Make a question: <b>{v(0).t} … {v(1).t}?</b></p>}
                {kind === 'wh' && !extra && <p className="cr-dice__big">Ask a <b>{v(0).t}</b> question</p>}
                {kind === 'topic' && <p className="cr-dice__big">{v(0).t}{extra && <small>Talk for <b>{v(1).t}</b></small>}</p>}
                {(kind === 'verb' || kind === 'word' || kind === 'quiz') && <p className="cr-dice__big">{main.t}</p>}
                {main?.a && (shown
                  ? <p className="cr-dice__ans"><small>{main.sub}</small>{main.a}</p>
                  : <button type="button" className="cr-dice__show" onClick={() => setShown(true)}>Show the answer</button>)}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* kockatálca + dobás */}
        <footer className="cr-dice__foot">
          <nav className="cr-dice__tray" aria-label="Dice type">
            {TYPES.map((t) => (
              <button key={t.id} type="button" className={kind === t.id ? 'is-on' : ''} aria-pressed={kind === t.id} onClick={() => setKind(t.id)}>
                <span className="cr-dice__mini">{t.id === 'number' ? <span className="cr-dice__pips is-mini">{[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => <i key={k} className={PIPS[5].includes(k) ? 'is-on' : ''} />)}</span> : t.mini}</span><small>{t.label}</small>
              </button>
            ))}
          </nav>
          <button type="button" className="cr-dice__roll" onClick={go} disabled={!ready || rolling}>Roll</button>
        </footer>
      </div>
    </FullScreen>
  )
}
