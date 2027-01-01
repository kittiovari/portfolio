import { Art } from './art.jsx'
import { useMemo } from 'react'
import { motion } from 'framer-motion'
import Avatar from './Avatar.jsx'
import { useKept } from './gamesave.jsx'
import { projName } from './model.js'

// „Speed dating” kör: a jelen lévők két csoportja (1s & 2s vagy Bananas & Avocados).
// Az 1-esek belső kört alkotnak (kifelé néznek), a 2-esek kívül, szemben velük. Körönként a 2-esek egyet lépnek jobbra.
// Páratlan létszámnál a tanár áll be a külső körbe.
const LABELS = {
  num: [{ n: '1s', icon: '1' }, { n: '2s', icon: '2' }],
  fruit: [{ n: 'Bananas', icon: <Art name="banana" className="cr-art cr-art--xs" /> }, { n: 'Avocados', icon: <Art name="avocado" className="cr-art cr-art--xs" /> }],
}
const shuffle = (a) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]] } return x }
const split = (ids) => { const s = shuffle(ids); const k = Math.ceil(s.length / 2); return { inner: s.slice(0, k), outer: s.slice(k) } }

export function SpeedCircle({ present, students, round = 0 }) {
  const ids = present.map((s) => s.id)
  const [ring, setRing] = useKept('ring', () => split(ids))
  const [lab, setLab] = useKept('ringLab', 'fruit')
  // csak a ma jelen lévők (ha közben valaki hiányzónak lett jelölve, kimarad)
  const inner = ring.inner.filter((id) => ids.includes(id))
  const outer0 = ring.outer.filter((id) => ids.includes(id))
  const fresh = ids.filter((id) => !inner.includes(id) && !outer0.includes(id))
  const outer = [...outer0, ...fresh]
  while (outer.length < inner.length) outer.push('teacher')
  const n = inner.length
  const byId = useMemo(() => Object.fromEntries(students.map((s) => [s.id, s])), [students])
  const L = LABELS[lab]
  if (n < 2) return null
  const shift = round % n
  const pos = (i, r) => { const a = (i / n) * 2 * Math.PI - Math.PI / 2; return { left: `${50 + r * Math.cos(a)}%`, top: `${50 + r * Math.sin(a)}%` } }
  const who = (id) => (id === 'teacher' ? <><span className="cr-sc__teacher"><Art name="teacher" className="cr-art" /></span><b>Teacher</b></> : <><Avatar a={byId[id]?.avatar} /><b>{projName(byId[id], students)}</b></>)
  return (
    <div className="cr-sc">
      <div className="cr-sc__head">
        <span className="cr-sc__key is-in">{L[0].icon} {L[0].n} <small>inner circle</small></span>
        <span className="cr-sc__key is-out">{L[1].icon} {L[1].n} <small>outside, facing them</small></span>
        <span className="cr-sc__tools">
          <button type="button" className={lab === 'fruit' ? 'is-on' : ''} onClick={() => setLab('fruit')}><Art name="banana" className="cr-art cr-art--xs" /> / <Art name="avocado" className="cr-art cr-art--xs" /></button>
          <button type="button" className={lab === 'num' ? 'is-on' : ''} onClick={() => setLab('num')}>1 / 2</button>
          <button type="button" onClick={() => setRing(split(ids))}>↻ New split</button>
        </span>
      </div>
      <div className="cr-sc__stage" style={{ '--n': n }}>
        <div className="cr-sc__ring" aria-hidden />
        {inner.map((id, i) => (
          <div key={id} className="cr-sc__p is-in" style={pos(i, 26)}><i>{L[0].icon}</i>{who(id)}</div>
        ))}
        {outer.map((id, j) => {
          const at = (j + shift) % n
          return (
            <motion.div key={id + j} className="cr-sc__p is-out" initial={false} animate={pos(at, 44)} transition={{ type: 'spring', stiffness: 120, damping: 18 }}>
              <i>{L[1].icon}</i>{who(id)}
            </motion.div>
          )
        })}
        <div className="cr-sc__mid">{round > 0 ? <>Round {round + 1}<small>{L[1].n}: one step to your right ↻</small></> : <>Round 1<small>face your partner</small></>}</div>
      </div>
    </div>
  )
}
