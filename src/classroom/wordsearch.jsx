// Word search a kivetítőre: a unit szavai egy betűrácsban. A tanár (vagy egy diák a táblánál) az első és az utolsó
// betűre kattint – vagy végighúzza –, a megtalált szó kiszíneződik. Nehézség: irányok és rácsméret.
import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useKept } from './gamesave.jsx'
import { Art } from './art.jsx'
import { play } from './ui.jsx'
import { LvTag } from './wordsrc.jsx'
import { TurnBadge } from './teamscore.jsx'

export const WS_LEVELS = [
  { id: 'easy', label: 'Easy', size: 10, n: 8, dirs: [[0, 1], [1, 0]], note: '→ ↓' },
  { id: 'medium', label: 'Medium', size: 12, n: 10, dirs: [[0, 1], [1, 0], [1, 1], [-1, 1]], note: '→ ↓ ↘ ↗' },
  { id: 'hard', label: 'Hard', size: 14, n: 12, dirs: [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]], note: 'all 8 directions, also backwards' },
]
const COLORS = ['#FFD25A', '#A9D18E', '#9FD3E8', '#F4AFC4', '#F7A35C', '#C3B0EA', '#8FD6C3', '#F28B82', '#E9D772', '#B5C7D9', '#F6C1A0', '#C9DE7A']
// a kitöltő betűk: nagyjából az angol betűgyakoriság szerint
const FILL = 'EEEEEEAAAAARRRRIIIIOOOOTTTTNNNNSSSLLLCCCUUDDPPMMHHGGBBFYWKVXZJQ'
export const letters = (w) => String(w).replace(/\(.*?\)/g, '').toUpperCase().replace(/[^A-Z]/g, '')
const clean = (w) => String(w).replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s+/g, ' ').trim()

export function makeGrid(words, lv) {
  const { size, dirs } = lv
  for (let attempt = 0; attempt < 30; attempt++) {
    const g = Array.from({ length: size }, () => Array(size).fill(''))
    const placed = []
    const order = [...words].sort((a, b) => letters(b.w).length - letters(a.w).length)
    for (const w of order) {
      const s = letters(w.w)
      let ok = false
      for (let t = 0; t < 300 && !ok; t++) {
        const [dr, dc] = dirs[Math.floor(Math.random() * dirs.length)]
        const r0 = Math.floor(Math.random() * size); const c0 = Math.floor(Math.random() * size)
        const r1 = r0 + dr * (s.length - 1); const c1 = c0 + dc * (s.length - 1)
        if (r1 < 0 || r1 >= size || c1 < 0 || c1 >= size) continue
        let fits = true
        for (let i = 0; i < s.length; i++) { const ch = g[r0 + dr * i][c0 + dc * i]; if (ch && ch !== s[i]) { fits = false; break } }
        if (!fits) continue
        for (let i = 0; i < s.length; i++) g[r0 + dr * i][c0 + dc * i] = s[i]
        placed.push({ w: w.w, r: r0, c: c0, dr, dc, len: s.length }); ok = true
      }
    }
    if (placed.length >= Math.min(words.length, Math.max(3, words.length - 1))) {
      for (const row of g) for (let c = 0; c < size; c++) if (!row[c]) row[c] = FILL[Math.floor(Math.random() * FILL.length)]
      return { g: g.map((row) => row.join('')), placed }
    }
  }
  return null
}

const cellsOf = (p) => Array.from({ length: p.len }, (_, i) => `${p.r + p.dr * i}:${p.c + p.dc * i}`)
function lineBetween(a, b) {
  const dr = Math.sign(b.r - a.r); const dc = Math.sign(b.c - a.c)
  const n = Math.max(Math.abs(b.r - a.r), Math.abs(b.c - a.c))
  if (!(a.r === b.r || a.c === b.c || Math.abs(b.r - a.r) === Math.abs(b.c - a.c))) return null
  return Array.from({ length: n + 1 }, (_, i) => `${a.r + dr * i}:${a.c + dc * i}`)
}

export function WordSearch({ words, level, setLevel, clue, setClue, onNew, fire, ts }) {
  const lv = WS_LEVELS.find((l) => l.id === level) || WS_LEVELS[1]
  const sig = `${lv.id}|${words.map((w) => w.w).join(',')}`
  const [puzzle, setPuzzle] = useKept('wsPuzzle', null)
  const [found, setFound] = useKept('wsFound', [])
  const [showAll, setShowAll] = useKept('wsAll', false)
  useEffect(() => {
    if (puzzle?.sig === sig || !words.length) return
    const made = makeGrid(words, lv)
    setPuzzle(made ? { ...made, sig } : null); setFound([]); setShowAll(false)
  }, [sig]) // eslint-disable-line react-hooks/exhaustive-deps
  const [start, setStart] = useState(null)
  const [hover, setHover] = useState(null)
  const [drag, setDrag] = useState(false)
  const [miss, setMiss] = useState(false)
  const placed = useMemo(() => puzzle?.placed || [], [puzzle])
  const colorOf = useMemo(() => {
    const m = {}
    placed.forEach((p, i) => { if (found.includes(p.w) || showAll) for (const k of cellsOf(p)) m[k] = found.includes(p.w) ? COLORS[i % COLORS.length] : 'ans' })
    return m
  }, [placed, found, showAll])
  const sel = start && hover ? lineBetween(start, hover) || [`${start.r}:${start.c}`] : start ? [`${start.r}:${start.c}`] : []
  if (!puzzle) return <p className="cr-ws__msg">Not enough words for a grid – switch more lessons on.</p>
  const size = puzzle.g.length

  const finish = (end) => {
    const line = lineBetween(start, end)
    setStart(null); setHover(null); setDrag(false)
    if (!line || line.length < 2) return
    const key = line.join('|')
    const hit = placed.find((p) => !found.includes(p.w) && (cellsOf(p).join('|') === key || [...cellsOf(p)].reverse().join('|') === key))
    if (hit) {
      const all = [...found, hit.w]
      setFound(all); play('pick')
      if (ts.on) { ts.answer(true); ts.pass() }
      // a nagy felirat csak a végén – közben a rácsot nem takarjuk el
      if (all.length === placed.length) fire('yes', 'All found!')
      else if (ts.on) fire('yes', `+1 ${['Team A', 'Team B'][ts.turn]}`)
    } else { setMiss(true); setTimeout(() => setMiss(false), 450) }
  }
  const down = (r, c) => {
    if (start && (start.r !== r || start.c !== c)) { finish({ r, c }); return }
    setStart({ r, c }); setHover({ r, c }); setDrag(true)
  }
  const up = (r, c) => { if (drag && start && (start.r !== r || start.c !== c)) finish({ r, c }); else setDrag(false) }

  return (
    <div className="cr-wsr">
      <div className="cr-ws__bar">
        <span className="cr-ws__seg" role="group" aria-label="Level">
          {WS_LEVELS.map((l) => <button key={l.id} className={lv.id === l.id ? 'is-on' : ''} title={l.note} onClick={() => setLevel(l.id)}>{l.label}</button>)}
        </span>
        <span className="cr-ws__seg" role="group" aria-label="Word list">
          {[['def', 'Definitions'], ['hu', 'Hungarian meanings'], ['en', 'English words']].map(([v, t]) => <button key={v} className={clue === v ? 'is-on' : ''} onClick={() => setClue(v)}>{t}</button>)}
        </span>
      </div>
      <div className="cr-wsr__main">
        <motion.div className={`cr-wsr__grid${miss ? ' is-miss' : ''}`} style={{ '--n': size }} animate={miss ? { x: [0, -8, 8, -4, 0] } : { x: 0 }} transition={{ duration: 0.35 }}
          onPointerLeave={() => drag && setDrag(false)}>
          {puzzle.g.map((row, r) => row.split('').map((ch, c) => {
            const k = `${r}:${c}`
            return (
              <button key={k} type="button" className={`cr-wsr__cell${sel.includes(k) ? ' is-sel' : ''}${colorOf[k] === 'ans' ? ' is-ans' : colorOf[k] ? ' is-found' : ''}`} style={colorOf[k] && colorOf[k] !== 'ans' ? { '--fc': colorOf[k] } : undefined}
                onPointerDown={(e) => { e.preventDefault(); e.currentTarget.releasePointerCapture?.(e.pointerId); down(r, c) }}
                onPointerEnter={() => start && setHover({ r, c })} onPointerUp={() => up(r, c)} aria-label={`Row ${r + 1}, column ${c + 1}: ${ch}`}>{ch}</button>
            )
          }))}
        </motion.div>
        <div className="cr-wsr__side">
          <TurnBadge ts={ts} />
          <p className="cr-wsr__count"><Art name="search" className="cr-art" /><b>{found.length}</b> / {placed.length} found</p>
          <ol className="cr-wsr__list">
            {placed.map((p, i) => {
              const w = words.find((x) => x.w === p.w); const done = found.includes(p.w)
              const text = clue === 'en' ? clean(p.w) : clue === 'hu' ? w?.hu : w?.d || w?.hu
              return (
                <li key={p.w} className={done ? 'is-done' : showAll ? 'is-missed' : ''} style={done ? { '--fc': COLORS[i % COLORS.length] } : undefined}>
                  <span>{text}{clue !== 'en' && (done || showAll) && <b>{'\u00a0= '}{clean(p.w)}</b>}</span>
                  {clue === 'en' && <LvTag w={w || {}} />}
                </li>
              )
            })}
          </ol>
          {clue !== 'en' && <p className="cr-wsr__tip">Find the English words in the grid!</p>}
        </div>
      </div>
      <div className="cr-ws__btns">
        <button className="cr-ws__go" onClick={onNew}>↻ New puzzle</button>
        <button className={`cr-ws__ghost${showAll ? ' is-on' : ''}`} onClick={() => setShowAll((s) => !s)}>{showAll ? 'Hide answers' : 'Show answers'}</button>
      </div>
    </div>
  )
}
