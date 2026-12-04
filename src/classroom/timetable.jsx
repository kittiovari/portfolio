import { useEffect, useState } from 'react'
import { Sheet, Icon } from './ui.jsx'
import { BELLS, WEEKDAYS, uid } from './model.js'

/*
  Tanári órarend: minden osztály heti órái egy rácson.
  - a megnyitott osztály órái szerkeszthetők (arany ✓),
  - a többi osztály órái kitöltve, de inaktívan látszanak (a saját színükkel és az osztály nevével),
    így egy-egy időpontot nem lehet duplán lefoglalni; szerkeszteni az adott osztály nézetében lehet.
*/
const SCHOOL_DAYS = WEEKDAYS.filter((w) => w.id <= 5)
const OTHER_COLORS = ['#9FD3E8', '#C3B0EA', '#F4AFC4', '#A9D18E', '#F2A283', '#8FD6C3']

export const slotMatch = (day, p) => (s) => s.day === day && (s.period === p || (!Number.isInteger(s.period) && s.time === BELLS.normal[p][0]))
export const hasSlot = (schedule, day, p) => (schedule || []).some(slotMatch(day, p))
export const toggleSlot = (doc, day, p) => {
  const list = doc.schedule || []
  const m = slotMatch(day, p)
  return { ...doc, schedule: list.some(m) ? list.filter((s) => !m(s)) : [...list, { id: uid(), day, period: p }] }
}
// ugyanez egy korábbi (archivált) órarendre: doc.schedHist[id].schedule
export const toggleHistSlot = (doc, id, day, p) => {
  const m = slotMatch(day, p)
  return { ...doc, schedHist: (doc.schedHist || []).map((h) => (h.id !== id ? h : { ...h, schedule: (h.schedule || []).some(m) ? h.schedule.filter((s) => !m(s)) : [...(h.schedule || []), { id: uid(), day, period: p }] })) }
}
// A többi osztály órarendje (a szerverről); hiba esetén üres lista
export function useOtherSchedules(cls, enabled = true) {
  const [classes, setClasses] = useState([])
  useEffect(() => {
    if (!enabled) return undefined
    let alive = true
    fetch('/api/schedules', { credentials: 'same-origin', cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { classes: [] }))
      .then((d) => { if (alive) setClasses(Array.isArray(d.classes) ? d.classes : []) })
      .catch(() => {})
    return () => { alive = false }
  }, [enabled])
  return classes.filter((c) => c.id !== cls).map((c, i) => ({ ...c, color: OTHER_COLORS[i % OTHER_COLORS.length], short: c.label }))
}

export function TimetableGrid({ schedule, onToggle, others = [], ownLabel = '' }) {
  // a csengetési rendbe nem illő időpontok (egyedi kezdési idő) a rácson nem látszanak
  const offGrid = others.flatMap((o) => o.schedule.filter((x) => !Number.isInteger(x.period) && !BELLS.normal.some(([t]) => t === x.time)).map((x) => ({ ...x, color: o.color, short: o.short })))
  return (
    <>
      <div className="cr-ttable-wrap">
        <table className="cr-ttable">
          <thead>
            <tr><th /><th />{SCHOOL_DAYS.map((w) => <th key={w.id}>{w.short}</th>)}</tr>
          </thead>
          <tbody>
            {BELLS.normal.map(([from, to], p) => (
              <tr key={p}>
                <th className="cr-ttable__p">{p}.</th>
                <td className="cr-ttable__time">{from}–{to}</td>
                {SCHOOL_DAYS.map((w) => {
                  const on = hasSlot(schedule, w.id, p)
                  const other = others.find((o) => hasSlot(o.schedule, w.id, p))
                  if (other && !on) {
                    return (
                      <td key={w.id}>
                        <span className="cr-ttable__cell is-other" style={{ '--oc': other.color }} title={`${other.label} – change it in that class's timetable`}
                          role="img" aria-label={`${w.label}, period ${p}: ${other.label}`}>{other.short}</span>
                      </td>
                    )
                  }
                  return (
                    <td key={w.id}>
                      <button className={`cr-ttable__cell ${on ? 'is-on' : ''}`} onClick={() => onToggle(w.id, p)} aria-pressed={on}
                        aria-label={`${w.label}, period ${p} (${from})`}>{on ? (ownLabel || '✓') : ''}</button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {offGrid.length > 0 && (
        <p className="cr-ttother"><span>Other times:</span>{offGrid.map((x) => <span key={x.id} className="cr-ttother__chip" style={{ '--oc': x.color }}>{x.short} · {SCHOOL_DAYS.find((w) => w.id === x.day)?.short} {x.time}</span>)}</p>
      )}
      <ul className="cr-ttlegend" aria-label="Legend">
        <li><span className="cr-ttlegend__dot is-own" />{ownLabel || 'This class'} <small>(editable)</small></li>
        {others.map((o) => <li key={o.id}><span className="cr-ttlegend__dot" style={{ background: o.color }} />{o.label} <small>(view only)</small></li>)}
      </ul>
    </>
  )
}

// Fejlécből nyíló, kiemelt tanári órarend
export function TimetableSheet({ doc, update, cls, label, onClose }) {
  const others = useOtherSchedules(cls)
  const count = (doc.schedule || []).length + others.reduce((n, o) => n + o.schedule.length, 0)
  return (
    <Sheet title="My timetable" color="#E0B33A" icon={<Icon.clock />} onClose={onClose} wide className="cr-sheet--darktext cr-ttsheet">
      <p className="cr-hint">All your classes in one week · <b>{count}</b> lesson{count === 1 ? '' : 's'} a week. {label ? <>You can edit <b>{label}</b> here; </> : null}the other classes are view only – open them to change their lessons.</p>
      <TimetableGrid schedule={doc.schedule} onToggle={(d, p) => update((x) => toggleSlot(x, d, p))} others={others} ownLabel={label} />
    </Sheet>
  )
}
