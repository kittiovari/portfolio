import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { getPlan, newItem, lessonLabel, lessonTimeline, nextLessonKey, ROLE_LABELS, withSkeleton } from './model.js'
import { LessonPicker } from './plan.jsx'
import { useBackClose } from '../backstack.js'
import './gamesave.css'

// Játékok mentése az óratervbe: a játék beállításai és aktuális tartalma (szavak, mondatok, hol tartunk) egy lépéshez kerül
// (it.game = { tool, mode, label, state, at }); a tervkártyáról ugyanabban az állapotban nyílik meg újra.
// A játékok a megőrzendő állapotukat useKept-tel tartják (mint a useState), a provider ebből készít pillanatképet.
const Ctx = createContext(null)

// Kilépés előtti kérdés: ha a játékban már történt valami (van visszavonható lépés), rákérdezünk, mielőtt
// a folyamatban lévő kör elveszne (bezárás, „vissza” gomb, böngésző vissza). A már kiosztott pontok megmaradnak.
let leaveGuard = null
// csak a játékmenet számít (pont, kör, felfedett kártya, tipp…) – a beállítások (téma, szint, csapatszám) módosítása nem
const PLAY_KEYS = ['ts-score', 'ts-turn', 'ts-q', 'ts-asked', 'score', 'scored', 'round', 'shown', 'found', 'guess', 'gone', 'covered', 'called', 'hit', 'said', 'spoke', 'judged', 'picked', 'pick', 'chose', 'open', 'i', 't', 'take', 'card', 'reads', 'wsFound', 'used', 'usedL', 'bid', 'check', 'clue', 'conv', 'sel', 'keys', 'ring', 'serve', 'who', 'tryWords']
const played = (c) => {
  if (!c.first) return false
  const now = c.bag.current || {}
  return PLAY_KEYS.some((k) => Object.prototype.hasOwnProperty.call(now, k) && JSON.stringify(now[k]) !== JSON.stringify(c.first[k]))
}
export function okToLeave() { return !leaveGuard || leaveGuard() }

export function GameSave({ doc, update, lessonKey, itemId = null, saved = null, tool, mode, label, onBack, backLabel = 'Games', fix = false, practice = false, children }) {
  const bag = useRef({})
  const value = useRef(null)
  if (!value.current) value.current = makeUndo({ bag, saved })
  const undo = useUndoKeys(value.current)
  useAutoFix({ on: fix && !saved && doc && update && lessonKey && itemId, bag, update, lessonKey, itemId, tool, mode, label })
  useEffect(() => {
    const c = value.current
    const g = () => !played(c) || window.confirm('Leave this game? The round in progress will not be kept. (Points already given stay.)')
    leaveGuard = g
    return () => { if (leaveGuard === g) leaveGuard = null }
  }, [])
  const goBack = () => { if (okToLeave()) onBack?.() }
  // böngésző / telefon „vissza”: a játékból a skill játéklistájára lép (ahonnan jöttünk), nem zárja be az egészet
  useBackClose(goBack, Boolean(onBack))
  return (
    <Ctx.Provider value={value.current}>
      {children}
      {(onBack || (doc && update && lessonKey) || undo.n > 0) && createPortal(
        <div className="cr-gsave">
          {onBack && (
            <button type="button" className="cr-gsave__btn cr-gsave__back" onClick={goBack} title="Back to the games of this skill">
              <svg viewBox="0 0 24 24" aria-hidden><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
              {backLabel}
            </button>
          )}
          {undo.n > 0 && (
            <button type="button" className="cr-gsave__btn cr-gsave__undo" onClick={undo.run} title="Undo the last step (Ctrl+Z)">
              <svg viewBox="0 0 24 24" aria-hidden><path d="M9 7H4V2M4.5 7.5A8.5 8.5 0 1 1 6 18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <span className="cr-gsave__lbl">Undo</span>
            </button>
          )}
          {undo.flash > 0 && <span key={undo.flash} className="cr-gsave__undone">↶ Undone</span>}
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

// Visszavonás (↶ Undo gomb és Ctrl+Z / ⌘Z) minden játékban: a játék megőrzendő állapota (useKept) minden tanári
// koppintás/billentyű előtt pillanatképbe kerül (egy mozdulat = egy lépés), a visszavonás ezt állítja vissza
// (pontok, soron lévő csapat, lopás, felfedett válasz, következő kártya, kör, kiválasztott diák…).
// Ami magától változik (időzítő, betöltődő adat), nem csinál új lépést. Legfeljebb 60 lépés.
const MAX_UNDO = 60
let lastInput = 0
if (typeof window !== 'undefined') {
  const mark = (e) => { if (!e.target?.closest?.('.cr-gsave__undo')) lastInput = performance.now() }
  window.addEventListener('pointerdown', mark, true)
  window.addEventListener('keydown', (e) => { if (!['Control', 'Meta', 'Shift', 'Alt'].includes(e.key) && !((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z')) mark(e) }, true)
}
const copy = (o) => { try { return structuredClone(o) } catch { return JSON.parse(JSON.stringify(o)) } }
function makeUndo(base) {
  const c = { ...base, reg: {}, hist: [], live: null, snapAt: 0, mute: 0, subs: new Set() }
  c.emit = () => c.subs.forEach((f) => f())
  c.snap = () => {
    const now = performance.now()
    if (now - lastInput > 1500 || lastInput <= c.snapAt || now < c.mute) return // nem tanári mozdulat, vagy ehhez a mozdulathoz már van lépés
    c.snapAt = now
    const s = copy(c.bag.current)
    if (!c.first) c.first = s // az első tanári mozdulat előtti állapot
    const top = c.hist[c.hist.length - 1]
    if (top && JSON.stringify(top) === JSON.stringify(s)) return
    c.hist.push(s); if (c.hist.length > MAX_UNDO) c.hist.shift()
    c.live = null
    c.emit()
  }
  c.undo = () => {
    const s = c.hist.pop()
    if (!s) return false
    c.live = s
    c.mute = performance.now() + 400 // a visszaállítás utáni automatikus reakciók ne legyenek új lépések
    for (const [k, set] of Object.entries(c.reg)) if (Object.prototype.hasOwnProperty.call(s, k)) set(s[k])
    c.emit()
    return true
  }
  return c
}
function useUndoKeys(c) {
  const [, force] = useState(0)
  const [flash, setFlash] = useState(0)
  useEffect(() => { const f = () => force((x) => x + 1); c.subs.add(f); return () => c.subs.delete(f) }, [c])
  const run = useCallback(() => { if (c.undo()) setFlash(Date.now()) }, [c])
  useEffect(() => {
    const onKey = (e) => {
      if (!((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z')) return
      const t = e.target
      if (t?.closest?.('input, textarea, select, [contenteditable="true"]')) return // gépelés közben a böngésző saját visszavonása
      e.preventDefault()
      run()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [run])
  useEffect(() => { if (!flash) return; const t = setTimeout(() => setFlash(0), 1100); return () => clearTimeout(t) }, [flash])
  return { n: c.hist.length, run, flash }
}

// mint a useState, de a mentett állapotból indul, bekerül a mentésbe, és visszavonható
const has = (o, k) => o && Object.prototype.hasOwnProperty.call(o, k)
export function useKept(name, init) {
  const c = useContext(Ctx)
  const [v, setV] = useState(() => (has(c?.live, name) ? c.live[name] : has(c?.saved, name) ? c.saved[name] : (typeof init === 'function' ? init() : init)))
  if (c) c.bag.current[name] = v
  useEffect(() => {
    if (!c) return undefined
    c.reg[name] = setV
    return () => { if (c.reg[name] === setV) delete c.reg[name] }
  }, [c, name])
  const set = useCallback((x) => { c?.snap?.(); setV(x) }, [c])
  return [v, set]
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
        <span className="cr-gsave__lbl">Save to plan</span>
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
