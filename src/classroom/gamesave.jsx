import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { getPlan, newItem, lessonLabel, lessonTimeline, nextLessonKey, ROLE_LABELS, withSkeleton } from './model.js'
import { LessonPicker } from './plan.jsx'
import './gamesave.css'

// Játékok mentése az óratervbe: a játék beállításai és aktuális tartalma (szavak, mondatok, hol tartunk) egy lépéshez kerül
// (it.game = { tool, mode, label, state, at }); a tervkártyáról ugyanabban az állapotban nyílik meg újra.
// A játékok a megőrzendő állapotukat useKept-tel tartják (mint a useState), a provider ebből készít pillanatképet.
const Ctx = createContext(null)

export function GameSave({ doc, update, lessonKey, itemId = null, saved = null, tool, mode, label, onBack, backLabel = 'Games', fix = false, practice = false, children }) {
  const bag = useRef({})
  const value = useRef(null)
  if (!value.current) value.current = { bag, saved }
  useAutoFix({ on: fix && !saved && doc && update && lessonKey && itemId, bag, update, lessonKey, itemId, tool, mode, label })
  return (
    <Ctx.Provider value={value.current}>
      {children}
      {(onBack || (doc && update && lessonKey)) && createPortal(
        <div className="cr-gsave">
          {onBack && (
            <button type="button" className="cr-gsave__btn cr-gsave__back" onClick={onBack} title="Back to the games of this skill">
              <svg viewBox="0 0 24 24" aria-hidden><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
              {backLabel}
            </button>
          )}
          {practice && <span className="cr-gsave__practice" title="Before the lesson starts: no points are given and nothing is marked as used">Practice run · no points</span>}
          {doc && update && lessonKey && <SaveButton doc={doc} update={update} lessonKey={lessonKey} itemId={itemId} tool={tool} mode={mode} label={label} bag={bag} />}
        </div>,
        document.body,
      )}
    </Ctx.Provider>
  )
}

// Rögzített tartalom: a tervkártyáról (▶ Play) először megnyitott játék a tartalmát (szavak, kérdések, mondatok)
// magától a kártyára menti, abban a pillanatban, amikor elkészül (egy kulcs üresből tartalmasra vált) – így
// óra előtt és óra közben is pontosan ugyanazzal, az elejéről indul. A haladás (hol tartunk) nem kerül bele.
const isEmpty = (v) => v == null || v === '' || (Array.isArray(v) && !v.length) || (typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length)
function useAutoFix({ on, bag, update, lessonKey, itemId, tool, mode, label }) {
  const args = useRef(null); args.current = { update, lessonKey, itemId, tool, mode, label }
  useEffect(() => {
    if (!on) return undefined
    let base = null
    const id = setInterval(() => {
      const cur = bag.current
      const has = Object.values(cur).some((v) => v && typeof v === 'object' && !isEmpty(v))
      if (!base) { base = JSON.parse(JSON.stringify(cur)); if (!has) return }
      const grew = Object.keys(cur).filter((k) => cur[k] && typeof cur[k] === 'object' && !isEmpty(cur[k]) && isEmpty(base[k]))
      if (!grew.length && !(has && !base.__fixed)) return
      const st = JSON.parse(JSON.stringify(cur))
      base = { ...st, __fixed: true }
      // csak a tartalom rögzül: a csapatokat és a soron lévőt élesben mindig az aznap jelen lévőkből állítja össze
      for (const k of Object.keys(st)) if (/^ts-/.test(k) || ['split', 'drawn', 'who', 'spoke', 'actors', 'team', 'vol'].includes(k)) delete st[k]
      const a = args.current
      const m = (st.mode && typeof st.mode === 'object' ? st.mode.id : null) || a.mode || null
      const name = (typeof a.label === 'function' ? a.label(m, st) : a.label) || 'Game'
      a.update((d) => {
        const cur2 = getPlan(d, a.lessonKey)
        const items = withSkeleton(cur2).items.map((it) => (it.id === a.itemId ? { ...it, game: { tool: a.tool, mode: m, label: name, state: st, at: Date.now(), fixed: true } } : it))
        return { ...d, plans: { ...(d.plans || {}), [a.lessonKey]: { ...cur2, items } } }
      })
    }, 600)
    return () => clearInterval(id)
  }, [on, bag])
}

// mint a useState, de a mentett állapotból indul, és bekerül a mentésbe
export function useKept(name, init) {
  const c = useContext(Ctx)
  const [v, setV] = useState(() => (c?.saved && Object.prototype.hasOwnProperty.call(c.saved, name) ? c.saved[name] : (typeof init === 'function' ? init() : init)))
  if (c) c.bag.current[name] = v
  return [v, setV]
}
export const useRestored = () => Boolean(useContext(Ctx)?.saved)

// mint egy [value]-függő useEffect, de csak valódi változáskor fut (indításkor nem – különben a visszatöltött állapotot felülírná;
// a dupla effektfuttatás sem indítja el)
export function useOnChange(value, fn) {
  const prev = useRef(value)
  const f = useRef(fn); f.current = fn
  useEffect(() => {
    if (Object.is(prev.current, value)) return
    prev.current = value
    f.current()
  }, [value])
}

const titleOf = (it, i) => (it.aim || '').trim() || ROLE_LABELS[it.role] || `Task ${i + 1}`
const minsOf = { story3: 5, writing: 20 }
const toolMins = { quiz: 15 }

function SaveButton({ doc, update, lessonKey: boardKey, itemId, tool, mode, label, bag }) {
  const [open, setOpen] = useState(false)
  // bármelyik órára előre elmenthető (alapból a táblán kiválasztott óra)
  const [lessonKey, setLessonKey] = useState(boardKey)
  const timeline = lessonTimeline(doc)
  if (lessonKey !== boardKey) itemId = null
  const [done, setDone] = useState('')
  const items = withSkeleton(getPlan(doc, lessonKey)).items.filter((it) => !it.moved && it.role !== 'extra' && it.role !== 'hwreview')
  const save = ({ to = null, own = false }) => {
    const st = JSON.parse(JSON.stringify(bag.current))
    const m = (st.mode && typeof st.mode === 'object' ? st.mode.id : null) || mode || null
    const name = (typeof label === 'function' ? label(m, st) : label) || 'Game'
    const game = { tool, mode: m, label: name, state: st, at: Date.now() }
    let where = ''
    update((d) => {
      const cur = getPlan(d, lessonKey)
      let list
      if (own) { where = name; list = [...cur.items, { ...newItem(), aim: name, minutes: minsOf[m] || toolMins[tool] || 10, game }] }
      else list = withSkeleton(cur).items.map((it, i) => { if (it.id !== to) return it; where = titleOf(it, i); return { ...it, game } })
      return { ...d, plans: { ...(d.plans || {}), [lessonKey]: { ...cur, items: list } } }
    })
    setOpen(false)
    setDone(`${own ? 'Saved as a new step' : `Saved to “${where || 'the task'}”`} · ${lessonLabel(lessonKey, undefined, doc)}`)
    setTimeout(() => setDone(''), 2600)
  }
  return (
    <div className="cr-gsave__save">
      <button type="button" className="cr-gsave__btn" onClick={() => setOpen((o) => !o)} aria-expanded={open} title="Save this game – settings and content – to the lesson plan">
        <svg viewBox="0 0 24 24" aria-hidden><path d="M6 3h9l4 4v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 1-2z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /><path d="M8 3v5h7V3M8 21v-6h8v6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
        Save to plan
      </button>
      {open && (
        <div className="cr-gsave__menu" role="menu">
          <b>Save to</b>
          {timeline.length > 0 && <LessonPicker doc={doc} value={lessonKey} nextKey={nextLessonKey(doc)} options={timeline.includes(lessonKey) ? timeline : [lessonKey, ...timeline]} planned={(k) => Boolean(doc.plans?.[k])} onChange={setLessonKey} />}
          {!timeline.length && <b>{lessonLabel(lessonKey, undefined, doc)}</b>}
          <small>The game opens again from the plan card exactly like this.</small>
          {itemId && items.some((it) => it.id === itemId) && (
            <button type="button" role="menuitem" className="is-main" onClick={() => save({ to: itemId })}>✓ Update “{titleOf(items.find((it) => it.id === itemId), items.findIndex((it) => it.id === itemId))}”</button>
          )}
          <button type="button" role="menuitem" onClick={() => save({ own: true })}>＋ As its own step</button>
          {items.length > 0 && <small>or attach to a task:</small>}
          <div className="cr-gsave__opts">
            {items.map((it, i) => it.id !== itemId && (
              <button key={it.id} type="button" role="menuitem" onClick={() => save({ to: it.id })}>
                <i>{i + 1}</i><span>{titleOf(it, i)}</span>{it.game && <em title={`Already has a game: ${it.game.label}`}>replaces</em>}
              </button>
            ))}
          </div>
        </div>
      )}
      {done && <p className="cr-gsave__done" role="status">✓ {done}</p>}
    </div>
  )
}
