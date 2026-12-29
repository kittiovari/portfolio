import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { fmtSteps, JOKER_CAP, QUIZ_STEPS } from './track.js'

/*
  Egérrel fölé víve (érintőképernyőn koppintásra) egy buborék: mikor és miért lépett előre a diák
  az aktuális futamban. Csak a tanári oldalon és a diák saját lapján – a közös nézetben nem.
*/

const fmtDay = (x) => {
  const d = x.l ? new Date(`${String(x.l).slice(0, 10)}T12:00:00`) : new Date(x.t)
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
}
const LABEL = { lesson: 'Classwork 👍', hw: 'Homework done', joker: 'Extra work joker', game: 'Class game win', bonus: 'Excellence', card: 'Yellow card', nohw: 'Missing homework', spend: '🎟 Mini test retake' }

// az aktuális futam bejegyzései (legújabb elöl); only: csak egy fajta (pl. 'joker')
// jokernél az egész év (a korábbi futamokéi is, jelölve), különben csak az aktuális futam
export function tripLines(st, only = null) {
  const from = only === 'joker' ? 0 : (st?.runFrom || 0)
  const ft = st?.finishTimes || []
  const list = (st?.history || []).slice(from).filter((x) => (only ? x.kind === only : x.kind !== 'nohw'))
    .map((x, i) => ({ ...x, trip: 1 + ft.filter((t) => t < x.t || (t === x.t && i + from < (st.runFrom || 0))).length }))
  return list.reverse()
}

export function TrackHistory({ st, only = null, metro = true, max = 14 }) {
  const lines = tripLines(st, only)
  const trip = 'level'
  const shown = lines.slice(0, max)
  return (
    <div className="cr-thist">
      <b className="cr-thist__h">{only === 'joker' ? `Jokers · this ${trip}: ${fmtSteps(st.jokers)}/${JOKER_CAP}` : `This ${trip} · ${fmtSteps(st.pos)} ${metro ? 'stops' : 'km'}`}</b>
      {!shown.length && !(st.carry && !only) && <small className="cr-thist__empty">{only === 'joker' ? 'No extra work yet.' : 'Nothing yet on this ' + trip + '.'}</small>}
      <ul>
        {shown.map((x, i) => (
          <li key={i} className={`is-${x.kind}`}>
            <span className="cr-thist__d">{fmtDay(x)}</span>
            <span className="cr-thist__w">{LABEL[x.kind] || x.kind}{x.why && !/^(extra (work|task)|classwork)$/i.test(x.why) ? <small>{x.why}</small> : null}{only === 'joker' && x.trip < (st.finishes || 0) + 1 ? <small>{metro ? 'Trip' : 'Race'} {x.trip} (finished)</small> : null}{x.cancels ? <small>cancelled a yellow card</small> : null}{x.short ? <small>only {fmtSteps(QUIZ_STEPS - x.short)} of {QUIZ_STEPS} counted after a correction</small> : null}{x.kind === 'joker' && x.gain < x.v ? <small>{x.gain ? `limit reached – counts ${fmtSteps(x.gain)}` : 'limit reached – does not count'}</small> : null}</span>
            <em>{x.gain > 0 ? `+${fmtSteps(x.gain)}` : x.gain < 0 ? `−${fmtSteps(-x.gain)}` : '–'}</em>
          </li>
        ))}
        {lines.length > max && <li className="cr-thist__more">+{lines.length - max} earlier</li>}
        {!only && st.carry > 0 && (
          <li className="is-carry"><span className="cr-thist__d">start</span><span className="cr-thist__w">Carried over from the last {trip}</span><em>+{fmtSteps(st.carry)}</em></li>
        )}
      </ul>
    </div>
  )
}

// a buborék: fölé víve / fókuszra / koppintásra nyílik, a képernyőn belül marad
export function HoverInfo({ content, children, className = '', as: Tag = 'span', hoverOnly = false }) {
  const ref = useRef(null)
  const tip = useRef(null)
  const [at, setAt] = useState(null)
  const [pos, setPos] = useState(null)
  const open = () => { const r = ref.current?.getBoundingClientRect(); if (r) setAt(r) }
  const close = () => { setAt(null); setPos(null) }
  useLayoutEffect(() => {
    if (!at || !tip.current) return
    const t = tip.current.getBoundingClientRect()
    const vw = window.innerWidth, vh = window.innerHeight
    let left = at.left + at.width / 2 - t.width / 2
    left = Math.max(8, Math.min(vw - t.width - 8, left))
    let top = at.bottom + 8
    if (top + t.height > vh - 8) top = Math.max(8, at.top - t.height - 8)
    setPos({ left, top })
  }, [at])
  return (
    <Tag ref={ref} className={`cr-hoverinfo ${className}`} tabIndex={hoverOnly ? undefined : 0}
      onMouseEnter={open} onMouseLeave={close} onFocus={open} onBlur={close}
      onClick={hoverOnly ? undefined : (e) => { e.stopPropagation(); at ? close() : open() }}>
      {children}
      {at && createPortal(
        <div ref={tip} role="tooltip" className="cr-tip" style={pos ? { left: pos.left, top: pos.top } : { left: -9999, top: 0 }}>{content}</div>,
        document.body,
      )}
    </Tag>
  )
}
