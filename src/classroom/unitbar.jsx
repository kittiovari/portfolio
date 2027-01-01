import { Art } from './art.jsx'
import { UnitSlidesButton } from './slides.jsx'
import { useEffect, useState } from 'react'
import './unitbar.css'

/*
  Az aktuális unit kiemelt sávja (tanári és diákoldal):
    „Unit 4 · The world around us” + időszak; lenyitva a leckék (4.1 …), a témazáró anyaga és a kapcsolódó anyagok.
  A tananyagot a szerver adja (/api/curriculum a tanárnak, a classview unitNow.info a diáknak).
*/
const fmt = (d) => new Date(`${d}T12:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
// a feladatkártyák címkeszínei (model.js TAGS)
const SKILL_COLOR = { Reading: '#5B8DB8', Listening: '#8A6BBE', Speaking: '#D9774F', Writing: '#4E9A6A', Grammar: '#B5527A', Vocabulary: '#8F5A9E' }
const KIND = { game: 'dice', video: 'video', worksheet: 'doc', project: 'creative', test: 'quiz', plan: 'calendar' }
const kindIcon = (k) => (KIND[k] ? <Art name={KIND[k]} className="cr-art cr-art--xs" /> : '•')

// tanári oldal: a unit név alapján lekéri a tananyagot (egyszer unitonként)
const cache = new Map()
export function useUnitInfo(name) {
  const [info, setInfo] = useState(() => cache.get(name) ?? null)
  useEffect(() => {
    if (!name) { setInfo(null); return }
    if (cache.has(name)) { setInfo(cache.get(name)); return }
    let alive = true
    fetch(`/api/curriculum?unit=${encodeURIComponent(name)}`, { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.json() : { info: null })).then((d) => { cache.set(name, d.info); if (alive) setInfo(d.info) }).catch(() => {})
    return () => { alive = false }
  }, [name])
  return info
}

// unit: { name, from, to? }, info: a tananyag (vagy null), current: a mai / kiválasztott lecke kódja („4.5”), ha ismert
export function UnitBar({ unit, info, current = '', className = '', teacher = false }) {
  const [open, setOpen] = useState(false)
  if (!unit) return null
  const title = info ? info.title : unit.name
  return (
    <div role="region" className={`cr-unit ${open ? 'is-open' : ''} ${className}`} aria-label="Current unit">
      <button type="button" className="cr-unit__head" onClick={() => setOpen((o) => !o)} aria-expanded={open} disabled={!info}>
        <span className="cr-unit__no">{info ? `Unit ${info.n}` : 'Unit'}</span>
        <span className="cr-unit__txt">
          <b>{title}</b>
          <small>{unit.from ? (unit.to ? `${fmt(unit.from)} – ${fmt(unit.to)}` : `from ${fmt(unit.from)}`) : ''}{info?.test?.length ? ` · unit test: ${info.test.join(', ')}` : ''}</small>
        </span>
        {info && <span className="cr-unit__more">{open ? 'Less' : 'What we learn'}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5" /></svg></span>}
      </button>
      {open && info && (
        <div className="cr-unit__body">
          <ol className="cr-unit__sections">
            {info.sections.map((s) => (
              <li key={s.code} className={current === s.code ? 'is-now' : ''}>
                <em>{s.code}</em><span className="cr-tag" style={{ '--tg': SKILL_COLOR[s.skill] || '#8A7A86' }}>{s.skill}</span><span>{s.title}</span>
              </li>
            ))}
          </ol>
          {info.materials?.length > 0 && (
            <div className="cr-unit__mats">
              <small>Materials</small>
              {info.materials.map((m) => (m.url
                ? <a key={m.title} href={m.url} target="_blank" rel="noopener noreferrer" className={m.teacher ? 'is-teacher' : ''}>{kindIcon(m.kind)} {m.title}{m.teacher ? ' · only you' : ''}</a>
                : <span key={m.title}>{kindIcon(m.kind)} {m.title}</span>))}
            </div>
          )}
          {teacher && <div className="cr-unit__slides"><UnitSlidesButton unit={info.n} /></div>}
          <p className="cr-unit__book">{info.book}</p>
        </div>
      )}
    </div>
  )
}
