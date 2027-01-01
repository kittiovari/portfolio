import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Art } from './art.jsx'
import { useBackClose } from '../backstack.js'
import { getPlan, newItem } from './model.js'

// FigJam-szerű szabad réteg a vision boardon: cetlik (+ gombbal a következő, nyíllal), szakaszok (elrejthető a
// kivetítésen, lezárható), toll / kiemelő / washi tape / radír, pecsétek, matricák (saját art ikonjaink) és
// tanári megjegyzés (csak szerkesztő nézetben látszik). Óránként mentve: doc.vision.boards[lessonKey].
// Koordináták „board egységben”: a sáv szélessége mindig 1600 egység, így kivetítőn és laptopon ugyanott marad.
export const VW = 1600
const uid = () => Math.random().toString(36).slice(2, 10)
export const NOTE_COLORS = ['#FFE27A', '#FFC2D1', '#BDE8C8', '#BFDDFF', '#FFD3A8', '#DCCBFF', '#FFFFFF']
const SECTION_COLORS = ['#FFF6D6', '#FDE7EE', '#E3F4E8', '#E4EFFF', '#EFE6FF', '#FFFDF8']
// a címke washi tape-je a lap színéhez illő, erősebb pasztell
const SEC_TAPE = { '#FFF6D6': '#F7D774', '#FDE7EE': '#F4AFC4', '#E3F4E8': '#A9D9B5', '#E4EFFF': '#A9C8F0', '#EFE6FF': '#C9B4F0', '#FFFDF8': '#F2C4A0', '#FFFFFF': '#F7D774' }
const INK = ['#241422', '#E0533D', '#F29A3A', '#F5C63C', '#5DBB6A', '#4C8FE0', '#8A5CE0']
const HL = ['#FFE45C', '#FF9EC4', '#9BE8A8', '#9CCBFF', '#FFC48A']
export const TAPES = [
  { id: 'stars', label: 'Stars' }, { id: 'dots', label: 'Dots' }, { id: 'stripes', label: 'Stripes' },
  { id: 'check', label: 'Checks' }, { id: 'grid', label: 'Grid' }, { id: 'confetti', label: 'Confetti' }, { id: 'hearts', label: 'Hearts' },
]
const FONTS = [{ id: 'simple', label: 'Simple' }, { id: 'scribble', label: 'Scribbled' }, { id: 'book', label: 'Bookish' }]
const SIZES = [{ id: 's', label: 'S', px: 22 }, { id: 'm', label: 'M', px: 30 }, { id: 'l', label: 'L', px: 40 }, { id: 'xl', label: 'XL', px: 54 }, { id: 'xxl', label: 'Huge', px: 72 }]
export const STAMPS = [
  { id: 'check', label: 'Done' }, { id: 'star', label: 'Important' }, { id: 'question', label: 'Come back to it' },
  { id: 'thumb', label: 'Good job' }, { id: 'heart', label: 'Love it' }, { id: 'plus', label: 'Plus one' }, { id: 'eyes', label: 'Look!' }, { id: 'bulb', label: 'Idea' },
]
const STICKERS = ['trophy', 'star', 'party', 'bulb', 'energy', 'happy', 'thumb', 'medal', 'fire', 'clap', 'brain', 'chat', 'reading', 'writing', 'speaking', 'listening', 'grammar', 'vocabulary', 'homework', 'headphones', 'dice', 'quiz', 'teacher', 'wand', 'banana', 'avocado', 'snow', 'holiday', 'calendar', 'flag']

function StampSvg({ k }) {
  const p = { fill: 'none', stroke: 'currentColor', strokeWidth: 7, strokeLinecap: 'round', strokeLinejoin: 'round' }
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      {k === 'check' && <path {...p} d="M17 33l10 10 20-22" />}
      {k === 'star' && <path d="M32 11l6.3 13.2 14.4 1.8-10.6 9.9 2.7 14.3L32 43.2l-12.8 7 2.7-14.3-10.6-9.9 14.4-1.8z" fill="currentColor" />}
      {k === 'question' && <><path {...p} d="M23 24a9 9 0 1 1 13 8c-3 1.6-4 3.4-4 6.5" /><circle cx="32" cy="48" r="3.6" fill="currentColor" /></>}
      {k === 'thumb' && <path d="M22 29h-7v21h7zm4 21h18a5 5 0 0 0 5-4l3-13a5 5 0 0 0-5-6H37l2-7a5 5 0 0 0-9-4l-4 10z" fill="currentColor" />}
      {k === 'heart' && <path d="M32 50S13 38.5 13 25a9.5 9.5 0 0 1 19-3 9.5 9.5 0 0 1 19 3c0 13.5-19 25-19 25z" fill="currentColor" />}
      {k === 'plus' && <><path {...p} d="M14 32h16M22 24v16" /><path {...p} d="M38 25l6-4v25" /></>}
      {k === 'eyes' && <><ellipse cx="23" cy="32" rx="8" ry="11" fill="#fff" stroke="currentColor" strokeWidth="4" /><ellipse cx="41" cy="32" rx="8" ry="11" fill="#fff" stroke="currentColor" strokeWidth="4" /><circle cx="25" cy="35" r="4" fill="currentColor" /><circle cx="43" cy="35" r="4" fill="currentColor" /></>}
      {k === 'bulb' && <><path d="M32 12a14 14 0 0 0-8 25.5V43h16v-5.5A14 14 0 0 0 32 12z" fill="currentColor" /><path {...p} strokeWidth="5" d="M26 50h12" /></>}
    </svg>
  )
}

// a sáv mérete → méretarány (1600 egység = a sáv szélessége)
// derékszögű nyíl útvonala lekerekített sarkokkal
function orthoPath(pts, r) {
  let d = `M ${pts[0][0]} ${pts[0][1]}`
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1], [cx, cy] = pts[i], [nx, ny] = pts[i + 1]
    const r1 = Math.min(r, Math.hypot(cx - px, cy - py) / 2, Math.hypot(nx - cx, ny - cy) / 2)
    const ax = cx - Math.sign(cx - px) * r1, ay = cy - Math.sign(cy - py) * r1
    const bx = cx + Math.sign(nx - cx) * r1, by = cy + Math.sign(ny - cy) * r1
    d += ` L ${ax} ${ay} Q ${cx} ${cy} ${bx} ${by}`
  }
  const l = pts[pts.length - 1]
  return `${d} L ${l[0]} ${l[1]}`
}
export function useBoardScale(ref) {
  const [s, setS] = useState(1)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const m = () => setS(el.clientWidth / VW || 1)
    m()
    const ro = new ResizeObserver(m)
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return s
}

const emptyBoard = { items: [] }
const inside = (it, s) => {
  const b = bbox(it)
  return b && b.x >= s.x - 2 && b.y >= s.y - 2 && b.x + b.w <= s.x + s.w + 2 && b.y + b.h <= s.y + s.h + 2
}
function bbox(it) {
  if (it.t === 'sticky' || it.t === 'section') return { x: it.x, y: it.y, w: it.w, h: it.h }
  if (it.t === 'stamp' || it.t === 'comment') return { x: it.x - 30, y: it.y - 30, w: 60, h: 60 }
  if (it.t === 'sticker') return { x: it.x - it.s / 2, y: it.y - it.s / 2, w: it.s, h: it.s }
  if (it.t === 'tape') return { x: Math.min(it.x1, it.x2), y: Math.min(it.y1, it.y2), w: Math.abs(it.x2 - it.x1), h: Math.abs(it.y2 - it.y1) }
  if (it.t === 'ink') { const xs = it.pts.map((p) => p[0]), ys = it.pts.map((p) => p[1]); return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) } }
  return null
}
function moveItem(it, dx, dy) {
  if (it.t === 'tape') return { ...it, x1: it.x1 + dx, y1: it.y1 + dy, x2: it.x2 + dx, y2: it.y2 + dy }
  if (it.t === 'ink') return { ...it, pts: it.pts.map(([x, y]) => [x + dx, y + dy]) }
  if (it.t === 'link') return it
  return { ...it, x: it.x + dx, y: it.y + dy }
}
const segDist = (p, a, b) => {
  const dx = b[0] - a[0], dy = b[1] - a[1]
  const l = dx * dx + dy * dy
  const t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)
}
const inkPath = (pts) => pts.length < 2 ? `M ${pts[0][0]} ${pts[0][1]} l 0.1 0` : pts.reduce((s, p, i) => {
  if (!i) return `M ${p[0]} ${p[1]}`
  const q = pts[i - 1]
  return `${s} Q ${q[0]} ${q[1]} ${(q[0] + p[0]) / 2} ${(q[1] + p[1]) / 2}`
}, '')

// a terv cetlijei a board-on: a szöveg és a sorrend a tervből jön, a hely és a kinézet a board-ból
const NOTE_W = 230, NOTE_H = 170, NOTE_KEYS = ['x', 'y', 'w', 'h', 'c', 'font', 'size', 'b', 'st', 'lock']
// a cetlik sosem takarhatják egymást: az ütköző cetlit a kisebb átfedés irányába eltoljuk (a „fix” cetlik maradnak)
const GAP = 30
export function unoverlap(list, fixed = new Set(), maxW = VW) {
  const a = list.map((n) => ({ ...n }))
  for (let it = 0; it < 400; it++) {
    let moved = false
    for (let i = 0; i < a.length; i++) {
      for (let j = i + 1; j < a.length; j++) {
        const p = a[i], q = a[j]
        const ox = Math.min(p.x + p.w + GAP - q.x, q.x + q.w + GAP - p.x)
        const oy = Math.min(p.y + p.h + GAP - q.y, q.y + q.h + GAP - p.y)
        if (ox <= 0 || oy <= 0) continue
        // melyik mozduljon: a nem rögzített, különben a későbbi
        const m = fixed.has(q.id) && !fixed.has(p.id) ? p : q, o = m === p ? q : p
        const mcx = m.x + m.w / 2, ocx = o.x + o.w / 2, mcy = m.y + m.h / 2, ocy = o.y + o.h / 2
        const nx = mcx >= ocx ? o.x + o.w + GAP : o.x - m.w - GAP
        const canX = nx >= 0 && nx + m.w <= maxW
        if (canX && ox <= oy) m.x = nx
        else m.y = mcy >= ocy || o.y - m.h - GAP < 0 ? o.y + o.h + GAP : o.y - m.h - GAP
        if (m.x + m.w > maxW) m.x = Math.max(0, maxW - m.w)
        moved = true
      }
    }
    if (!moved) break
  }
  return a
}
export function placeNotes(planItems, notes = {}, maxW = VW) {
  let last = null
  const placed0 = planItems.map((it, i) => {
    let n = notes[it.id]
    if (!n || n.x == null) {
      // új lépés (pl. a tervezőben adták hozzá): szabad helyre az előző mellé / alá, más cetlire nem kerülhet
      const w = last?.w || NOTE_W, h = last?.h || NOTE_H
      const placed = planItems.map((p) => notes[p.id]).filter((q) => q && q.x != null)
      const free = (x, y) => x >= 0 && x + w <= maxW && !placed.some((q) => x < q.x + (q.w || NOTE_W) + 30 && x + w + 30 > q.x && y < q.y + (q.h || NOTE_H) + 30 && y + h + 30 > q.y)
      const bx = last ? last.x : 40, by = last ? last.y : 60
      const tries = [[bx + w + 90, by], [bx, by + h + 90]]
      for (let r = 0; r < 12; r++) for (let c = 0; c < 6; c++) tries.push([40 + c * (w + 90), by + r * (h + 90)])
      const [x, y] = tries.find(([tx, ty]) => free(tx, ty)) || [40, by + h + 90]
      n = { x, y }
      placed.push({ ...n, w, h })
      notes = { ...notes, [it.id]: { ...notes[it.id], ...n } }
    }
    const v = { w: NOTE_W, h: NOTE_H, ...notes[it.id], ...n, id: it.id, t: 'sticky', pid: it.id, idx: i, text: it.aim || '' }
    last = v
    return v
  })
  // régi, egymásra csúszott cetlik szétrendezése (a terv sorrendjében az előbbi marad)
  return unoverlap(placed0.map((n) => (n.x + n.w > maxW ? { ...n, x: Math.max(0, maxW - n.w) } : n)), new Set(), maxW)
}
const setBoard = (d, key, fn) => {
  const cur = d.vision?.boards?.[key] || emptyBoard
  return { ...d, vision: { ...(d.vision || {}), boards: { ...(d.vision?.boards || {}), [key]: { ...cur, layout: true, ...fn(cur) } } } }
}
const setPlanItems = (d, key, fn) => {
  const p = getPlan(d, key)
  return { ...d, plans: { ...(d.plans || {}), [key]: { ...(d.plans?.[key] || { title: p.title }), items: fn(p.items) } } }
}

export function BoardLayer({ doc, update, lessonKey, edit, setEdit, scale, planItems = [], renderNote }) {
  const board = doc.vision?.boards?.[lessonKey] || emptyBoard
  const own = (board.items || []).filter((x) => x.t !== 'sticky' && x.t !== 'link')
  // a cetlik a polc (jobb oldali kártyák) elé nem mehetnek: a szabad szélesség a polc bal széléig tart
  const [maxW, setMaxW] = useState(VW)
  useLayoutEffect(() => {
    const m = document.querySelector('.cr-vb__main'), sh = document.querySelector('.cr-vb__shelf')
    if (!m || !sh || !scale) return
    const f = () => { const d = sh.getBoundingClientRect().left - m.getBoundingClientRect().left; setMaxW(d < 100 ? VW : Math.round((d - 24) / scale)) }
    f()
    const ro = new ResizeObserver(f); ro.observe(m)
    return () => ro.disconnect()
  }, [scale])
  const notes = board.layout ? placeNotes(planItems, board.notes || {}, maxW) : []
  const items = [...own, ...notes]
  const hist = useRef([])
  const [histN, setHistN] = useState(0)
  const snap = () => { hist.current = [...hist.current.slice(-39), { items: board.items || [], notes: board.notes || {} }]; setHistN(hist.current.length) }
  // a teljes (saját + cetli) listán dolgozó módosítás: a cetlik helye/kinézete a board.notes-ba kerül
  const commit = useCallback((fn) => {
    snap()
    let next = fn(items)
    const st = next.filter((x) => x.t === 'sticky')
    if (st.length) {
      const changed = new Set(st.filter((x) => { const o = items.find((y) => y.id === x.id); return !o || o.x !== x.x || o.y !== x.y || o.w !== x.w || o.h !== x.h }).map((x) => x.id))
      const res = unoverlap(st, changed, maxW)
      next = [...next.filter((x) => x.t !== 'sticky'), ...res.map((r) => ({ ...r, x: Math.round(r.x), y: Math.round(r.y) }))]
    }
    const nItems = next.filter((x) => x.t !== 'sticky')
    const nNotes = { ...(board.notes || {}) }
    next.filter((x) => x.t === 'sticky').forEach((x) => { nNotes[x.pid] = Object.fromEntries(NOTE_KEYS.filter((k) => x[k] !== undefined).map((k) => [k, x[k]])) })
    update((d) => setBoard(d, lessonKey, () => ({ items: nItems, notes: nNotes })))
  }, [items, board, update, lessonKey]) // eslint-disable-line react-hooks/exhaustive-deps
  const undo = () => {
    const prev = hist.current.pop()
    if (!prev) return
    setHistN(hist.current.length)
    update((d) => setBoard(d, lessonKey, () => prev))
  }
  const [tool, setTool] = useState('select')
  const [sub, setSub] = useState({ pen: INK[0], hl: HL[0], tape: 'stars', stamp: 'check', sticker: 'star', mk: 'pen' })
  const [sel, setSel] = useState(null)
  const [editing, setEditing] = useState(null)
  const [drag, setDrag] = useState(null) // { ids, dx, dy } vagy { id, resize: {w,h} } – húzás közben csak helyben
  const [draft, setDraft] = useState(null) // épp rajzolt vonal / szalag / szakasz
  const [open, setOpen] = useState(null) // nyitott almenü: marker · stamp · sticker
  const [reveal, setReveal] = useState({}) // kivetítésen felfedett szakaszok (csak erre a megnyitásra)
  const layer = useRef(null)
  useBackClose(() => setEdit(false), edit)
  useEffect(() => { if (!edit) { setSel(null); setEditing(null); setTool('select'); setOpen(null) } }, [edit])
  // kattintás a board üres részére (Select eszközzel): kijelölés és almenü megszüntetése
  useEffect(() => {
    if (!edit) return undefined
    const h = (e) => {
      const t = e.target
      if (!(t instanceof Element) || t.closest('.cr-bd__plane > *:not(.cr-bd__links):not(.cr-bd__secfront), .cr-bd__sectitle, .cr-bd__dock, .cr-bd__bar, .cr-bd__next, .cr-bd__resize')) return
      if (/INPUT|TEXTAREA/.test(document.activeElement?.tagName || '') && document.activeElement.closest('.cr-bd')) document.activeElement.blur()
      setSel(null); setEditing(null); setOpen((o) => (o === 'marker' ? o : null))
    }
    document.addEventListener('pointerdown', h, true)
    return () => document.removeEventListener('pointerdown', h, true)
  }, [edit])

  const pt = (e) => {
    const r = layer.current.getBoundingClientRect()
    return [(e.clientX - r.left) / scale, (e.clientY - r.top) / scale]
  }
  const byId = (id) => items.find((x) => x.id === id)
  const remove = (id) => {
    const it = byId(id)
    if (it?.t === 'sticky') {
      // a cetli a terv egy lépése: törlés előtt rákérdezünk
      if (!window.confirm(`Remove “${it.text || 'this step'}” from the lesson plan?`)) return
      update((d) => setBoard(setPlanItems(d, lessonKey, (l) => l.filter((x) => x.id !== it.pid)), lessonKey, (cur) => { const n = { ...(cur.notes || {}) }; delete n[it.pid]; return { notes: n } }))
      return
    }
    commit((l) => l.filter((x) => x.id !== id))
  }
  const patch = (id, p) => {
    const it = byId(id)
    if (it?.t === 'sticky' && 'text' in p) {
      if (p.text !== it.text) update((d) => setPlanItems(d, lessonKey, (l) => l.map((x) => (x.id === it.pid ? { ...x, aim: p.text } : x))))
      return
    }
    commit((l) => l.map((x) => (x.id === id ? { ...x, ...p } : x)))
  }
  // új lépés a tervbe (Sticky eszköz: a végére · kék +: a kijelölt után), a megadott helyre
  const addStep = (pos, afterPid = null) => {
    const n = newItem()
    update((d) => setBoard(setPlanItems(d, lessonKey, (l) => {
      if (!afterPid) return [...l, n]
      const i = l.findIndex((x) => x.id === afterPid)
      return [...l.slice(0, i + 1), n, ...l.slice(i + 1)]
    }), lessonKey, (cur) => ({ notes: { ...(cur.notes || {}), [n.id]: pos } })))
    setSel(n.id); setEditing(n.id)
  }

  // billentyűk szerkesztéskor: Delete törli a kijelöltet, Ctrl+Z visszavon, Esc: szöveg → kijelölés → szerkesztés vége
  const keyRef = useRef(null)
  keyRef.current = (e) => {
    // nyitott panel (Ideas, Prep…) fölött a billentyűk a panelé
    if (document.querySelector('.cr-overlay, .cr-vb ~ .cr-full')) return
    if (e.key === 'Escape') {
      e.stopPropagation(); e.preventDefault()
      if (editing) { document.activeElement?.blur?.(); setEditing(null) }
      else if (open) setOpen(null)
      else if (sel) setSel(null)
      else if (tool !== 'select') setTool('select')
      else setEdit(false)
      return
    }
    if (editing || /INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) return
    if ((e.key === 'Delete' || e.key === 'Backspace') && sel && !byId(sel)?.lock) { e.preventDefault(); remove(sel); setSel(null) }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo() }
  }
  useEffect(() => {
    if (!edit) return undefined
    const h = (e) => keyRef.current(e)
    window.addEventListener('keydown', h, true)
    return () => window.removeEventListener('keydown', h, true)
  }, [edit])

  // ── létrehozás / rajzolás az üres rétegen ──
  const down = (e) => {
    if (!edit || tool === 'select' || e.button > 0) return
    const p = pt(e)
    e.preventDefault() // a kattintás ne vegye el a fókuszt az új cetli szövegmezőjétől
    if (tool !== 'marker') setOpen(null)
    if (tool === 'sticky') {
      addStep({ x: Math.round(p[0] - NOTE_W / 2), y: Math.round(p[1] - NOTE_H / 2), c: NOTE_COLORS[notes.length % 6] }); setTool('select'); return
    }
    if (tool === 'comment') {
      const it = { id: uid(), t: 'comment', x: p[0], y: p[1], text: '' }
      commit((l) => [...l, it]); setSel(it.id); setEditing(it.id); setTool('select'); return
    }
    if (tool === 'stamp') { commit((l) => [...l, { id: uid(), t: 'stamp', x: p[0], y: p[1], k: sub.stamp }]); return }
    if (tool === 'sticker') { commit((l) => [...l, { id: uid(), t: 'sticker', x: p[0], y: p[1], art: sub.sticker, s: 120 }]); return }
    e.currentTarget.setPointerCapture?.(e.pointerId)
    if (tool === 'section') setDraft({ t: 'section', x0: p[0], y0: p[1], x1: p[0], y1: p[1] })
    if (tool === 'marker') {
      if (sub.mk === 'tape') setDraft({ t: 'tape', x1: p[0], y1: p[1], x2: p[0], y2: p[1], p: sub.tape })
      else if (sub.mk === 'eraser') { setDraft({ t: 'eraser' }); erase(p) }
      else setDraft({ t: 'ink', hl: sub.mk === 'hl', c: sub.mk === 'hl' ? sub.hl : sub.pen, pts: [p] })
    }
  }
  const erase = (p) => {
    const hit = items.filter((x) => (x.t === 'ink' && x.pts.some((q, i) => (i ? segDist(p, x.pts[i - 1], q) : Math.hypot(p[0] - q[0], p[1] - q[1])) < (x.hl ? 22 : 14)))
      || (x.t === 'tape' && segDist(p, [x.x1, x.y1], [x.x2, x.y2]) < 24))
    if (hit.length) commit((l) => l.filter((x) => !hit.some((h) => h.id === x.id)))
  }
  const move = (e) => {
    if (drag) {
      const p = pt(e)
      if (drag.resize) setDrag({ ...drag, w: Math.max(drag.minW, drag.w0 + p[0] - drag.p0[0]), h: Math.max(drag.minH, drag.h0 + p[1] - drag.p0[1]) })
      else setDrag({ ...drag, dx: p[0] - drag.p0[0], dy: p[1] - drag.p0[1] })
      return
    }
    if (!draft) return
    const p = pt(e)
    if (draft.t === 'section') setDraft({ ...draft, x1: p[0], y1: p[1] })
    if (draft.t === 'tape') setDraft({ ...draft, x2: p[0], y2: p[1] })
    if (draft.t === 'ink') { const q = draft.pts[draft.pts.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 3) setDraft({ ...draft, pts: [...draft.pts, p] }) }
    if (draft.t === 'eraser') erase(p)
  }
  const up = () => {
    if (drag) {
      const d = drag
      setDrag(null)
      if (d.resize) { if (d.w !== d.w0 || d.h !== d.h0) patch(d.id, { w: Math.round(d.w), h: Math.round(d.h) }) } else if (Math.abs(d.dx) + Math.abs(d.dy) > 2) commit((l) => l.map((x) => (d.ids.includes(x.id) ? moveItem(x, d.dx, d.dy) : x)))
      return
    }
    if (!draft) return
    const d = draft
    setDraft(null)
    if (d.t === 'section') {
      let x = Math.min(d.x0, d.x1), y = Math.min(d.y0, d.y1), w = Math.abs(d.x1 - d.x0), h = Math.abs(d.y1 - d.y0)
      if (w < 60 || h < 60) { w = 640; h = 420; x = d.x0 - 40; y = d.y0 - 40 }
      const n = items.filter((i) => i.t === 'section').length + 1
      const it = { id: uid(), t: 'section', x, y, w, h, title: `Section ${n}`, c: SECTION_COLORS[(n - 1) % 5] }
      commit((l) => [it, ...l]); setSel(it.id); setTool('select')
    }
    if (d.t === 'tape' && Math.hypot(d.x2 - d.x1, d.y2 - d.y1) > 20) commit((l) => [...l, { id: uid(), ...d }])
    if (d.t === 'ink') commit((l) => [...l, { id: uid(), t: 'ink', hl: d.hl, c: d.c, pts: d.pts.map(([a, b]) => [Math.round(a), Math.round(b)]) }])
  }

  // elem megfogása (Select eszközzel): húzás; a szakasz a benne lévőket is viszi
  const grab = (e, it) => {
    if (!edit || tool !== 'select' || editing === it.id || e.button > 0) return
    e.stopPropagation()
    setSel(it.id); setOpen(null)
    if (it.lock) return
    const ids = it.t === 'section' ? [it.id, ...items.filter((x) => x.id !== it.id && x.t !== 'section' && inside(x, it)).map((x) => x.id)] : [it.id]
    layer.current.setPointerCapture?.(e.pointerId)
    setDrag({ ids, p0: pt(e), dx: 0, dy: 0 })
  }
  const grabResize = (e, it) => {
    e.stopPropagation()
    layer.current.setPointerCapture?.(e.pointerId)
    setDrag({ id: it.id, resize: true, p0: pt(e), w0: it.w, h0: it.h, w: it.w, h: it.h, minW: it.t === 'section' ? 200 : 120, minH: it.t === 'section' ? 140 : 100 })
  }
  // kék +: a következő cetli jobbra, nyíllal összekötve
  const addNext = (it) => {
    // szabad hely keresése: jobbra, alá, balra, fölé – majd egyre lejjebb
    const hits = (x, y) => x < 0 || x + it.w > VW || y < 0 || items.some((o) => (o.t === 'sticky' || o.t === 'sticker') && o.id !== it.id && x < o.x + (o.w || o.s || 0) + 30 && x + it.w + 30 > o.x && y < o.y + (o.h || o.s || 0) + 30 && y + it.h + 30 > o.y)
    const tries = [[it.x + it.w + 90, it.y], [it.x, it.y + it.h + 90], [it.x - it.w - 90, it.y], [it.x, it.y - it.h - 90]]
    for (let k = 2; k < 8; k++) tries.push([it.x, it.y + k * (it.h + 90)], [40, it.y + k * (it.h + 90)])
    const [nx, ny] = tries.find(([x, y]) => !hits(x, y)) || tries[1]
    addStep({ x: Math.round(nx), y: Math.round(ny), w: it.w, h: it.h, c: NOTE_COLORS[(NOTE_COLORS.indexOf(it.c) + 1) % 6], ...(it.font ? { font: it.font } : {}), ...(it.size ? { size: it.size } : {}) }, it.pid)
  }
  // a húzás alatti helyzet (mentés csak elengedéskor)
  const view = (it) => {
    if (!drag) return it
    if (drag.resize) return drag.id === it.id ? { ...it, w: drag.w, h: drag.h } : it
    return drag.ids.includes(it.id) ? moveItem(it, drag.dx, drag.dy) : it
  }
  const vis = items.map(view)
  const sections = vis.filter((x) => x.t === 'section')
  // vetítéskor a még fel nem fedett szakasz alá lógó elemek is rejtve maradnak
  const covered = sections.filter((x) => x.hide && !reveal[x.id])
  // a sorrend nyilai: a terv szerinti egymás utáni cetlik között
  const order = vis.filter((x) => x.t === 'sticky').sort((a, b) => a.idx - b.idx)
  const links = order.slice(1).map((b, k) => ({ id: `o${b.id}`, a: order[k].id, b: b.id }))
  const rest = vis.filter((x) => x.t !== 'section' && (edit || x.t !== 'comment'))
  const selIt = vis.find((x) => x.id === sel)
  const h = Math.max(...vis.map((x) => { const b = bbox(x); return b ? b.y + b.h : 0 }), 0)
  const live = edit && tool !== 'select'
  const selectTool = (t) => { setTool(t); setSel(null); setEditing(null); setOpen(t === 'marker' || t === 'stamp' || t === 'sticker' ? t : null) }
  const style = { '--s': scale, height: h ? h * scale : undefined }

  return (
    <>
      {board.layout && <div className="cr-bd__spacer" style={{ height: (h + 40) * scale }} aria-hidden />}
      {/* hátsó réteg: szakaszok kerete (a terv cetlijei fölöttük vannak) */}
      <div className="cr-bd cr-bd--back" style={style} aria-hidden={!edit}>
        <div className="cr-bd__plane" style={{ transform: `scale(${scale})` }}>
          {sections.map((s) => (
            <div key={s.id} className={`cr-bd__sec${sel === s.id ? ' is-sel' : ''}${s.hide ? ' is-hidden' : ''}`} style={{ left: s.x, top: s.y, width: s.w, height: s.h, '--sec': s.c || SECTION_COLORS[0] }} />
          ))}
        </div>
      </div>
      {/* első réteg: minden más */}
      <div ref={layer} className={`cr-bd cr-bd--front${edit ? ' is-edit' : ''}${live ? ` is-live t-${tool === 'marker' ? sub.mk : tool}` : ''}`} style={style}
        onPointerDown={(e) => { if (live) down(e); else if (edit && e.target === e.currentTarget) { setSel(null); setEditing(null); setOpen(null) } }} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <div className="cr-bd__plane" style={{ transform: `scale(${scale})` }}>
          {sections.map((s) => (
            <div key={s.id} className={`cr-bd__secfront${s.lock ? ' is-lock' : ''}${s.hide && !edit && !reveal[s.id] ? ' is-cover' : ''}`} style={{ left: s.x, top: s.y, width: s.w, height: s.h, '--tape': SEC_TAPE[s.c] || SEC_TAPE['#FFF6D6'] }}>
              {edit && (
                <button type="button" className={`cr-bd__sectitle${sel === s.id ? ' is-sel' : ''}`} onPointerDown={(e) => grab(e, s)} onDoubleClick={() => setEditing(s.id)}>
                  {editing === s.id
                    ? <input autoFocus defaultValue={s.title} aria-label="Section name" onPointerDown={(e) => e.stopPropagation()} onBlur={(e) => { patch(s.id, { title: e.target.value.trim() || s.title }); setEditing(null) }} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }} />
                    : <>{s.hide && <Eye off />}{s.lock && <Lock />}{s.title}</>}
                </button>
              )}
              {!edit && s.title && <span className="cr-bd__sectitle is-static">{s.title}</span>}
              {s.hide && !edit && !reveal[s.id] && (
                <button type="button" className="cr-bd__curtain" onClick={() => setReveal((r) => ({ ...r, [s.id]: true }))}>
                  <span className="cr-bd__curtile"><Art name="wand" className="cr-art" /></span><b>Tap to reveal</b>{s.title && <small>{s.title}</small>}
                </button>
              )}
              {s.hide && edit && <span className="cr-bd__veil" aria-hidden />}
            </div>
          ))}
          <svg className="cr-bd__links" aria-hidden="true" style={{ width: VW, height: Math.max(h, 10) }}>
            <defs><marker id="bd-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" /></marker></defs>
            {links.map((l) => {
              const a = vis.find((x) => x.id === l.a), b = vis.find((x) => x.id === l.b)
              if (!a || !b) return null
              if (!edit && covered.some((c) => hits(c, a) || hits(c, b))) return null
              // csak vízszintes és függőleges szakaszok, lekerekített törésekkel
              const right = b.x >= a.x + a.w, left = b.x + b.w <= a.x
              let pts
              if (right || left) {
                const x0 = right ? a.x + a.w + 4 : a.x - 4, y0 = a.y + Math.min(a.h, b.h) / 2, x1 = right ? b.x - 12 : b.x + b.w + 12, y1 = b.y + Math.min(a.h, b.h) / 2
                const mx = (x0 + x1) / 2
                pts = Math.abs(y0 - y1) < 2 ? [[x0, y0], [x1, y0]] : [[x0, y0], [mx, y0], [mx, y1], [x1, y1]]
              } else {
                const down = b.y >= a.y
                const x0 = a.x + a.w / 2, y0 = down ? a.y + a.h + 4 : a.y - 4, x1 = b.x + b.w / 2, y1 = down ? b.y - 12 : b.y + b.h + 12
                const my = (y0 + y1) / 2
                pts = Math.abs(x0 - x1) < 2 ? [[x0, y0], [x0, y1]] : [[x0, y0], [x0, my], [x1, my], [x1, y1]]
              }
              const d = orthoPath(pts, 18)
              return <path key={l.id} d={d} markerEnd="url(#bd-arrow)" />
            })}
            {vis.filter((x) => x.t === 'ink').map((x) => <path key={x.id} d={inkPath(x.pts)} className={x.hl ? 'is-hl' : ''} style={{ stroke: x.c }} />)}
            {draft?.t === 'ink' && <path d={inkPath(draft.pts)} className={draft.hl ? 'is-hl' : ''} style={{ stroke: draft.c }} />}
          </svg>
          {rest.filter((x) => x.t !== 'ink').map((it) => <Item key={it.id} it={it} veiled={!edit && covered.some((c) => hits(c, it))} edit={edit} sel={sel === it.id} editing={editing === it.id} grab={grab} setEditing={setEditing} patch={patch} renderNote={renderNote} />)}
          {draft?.t === 'tape' && <Tape it={draft} />}
          {draft?.t === 'section' && <div className="cr-bd__sec is-draft" style={{ left: Math.min(draft.x0, draft.x1), top: Math.min(draft.y0, draft.y1), width: Math.abs(draft.x1 - draft.x0), height: Math.abs(draft.y1 - draft.y0) }} />}
          {edit && selIt && !drag && tool === 'select' && (
            <SelBar it={selIt} patch={patch} scale={scale} onDelete={() => { remove(selIt.id); setSel(null) }} onNext={() => addNext(selIt)} onResize={(e) => grabResize(e, selIt)} onEdit={() => setEditing(selIt.id)}
              onDup={() => { const n = { ...moveItem(selIt, 40, 40), id: uid() }; commit((l) => [...l, n]); setSel(n.id) }} />
          )}
        </div>
      </div>
      {edit && (
        <Toolbar tool={tool} selectTool={selectTool} sub={sub} setSub={setSub} open={open} setOpen={setOpen} canUndo={histN > 0} undo={undo} />
      )}
    </>
  )
}

const Eye = ({ off }) => <svg viewBox="0 0 24 24" className="cr-bd__ic" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="12" cy="12" r="3" fill="currentColor" />{off && <path d="M4 4l16 16" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />}</svg>
const Lock = () => <svg viewBox="0 0 24 24" className="cr-bd__ic" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5" fill="currentColor" /><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" strokeWidth="2.2" /></svg>

function Tape({ it, sel }) {
  const len = Math.hypot(it.x2 - it.x1, it.y2 - it.y1)
  const ang = Math.atan2(it.y2 - it.y1, it.x2 - it.x1) * 180 / Math.PI
  return <span className={`cr-bd__tape p-${it.p}${sel ? ' is-sel' : ''}`} style={{ left: it.x1, top: it.y1, width: len, transform: `translateY(-50%) rotate(${ang}deg)` }} />
}

const hits = (c, it) => {
  const x = it.x ?? Math.min(it.x1 ?? 0, it.x2 ?? 0), y = it.y ?? Math.min(it.y1 ?? 0, it.y2 ?? 0)
  const w = it.w ?? 60, h = it.h ?? 60
  return x < c.x + c.w && x + w > c.x && y < c.y + c.h && y + h > c.y
}

function Item({ it, edit, sel, editing, grab, setEditing, patch, renderNote, veiled = false }) {
  if (veiled) return null
  const common = { onPointerDown: (e) => grab(e, it), onDoubleClick: edit ? () => setEditing(it.id) : undefined }
  if (it.t === 'sticky') {
    const px = (SIZES.find((s) => s.id === it.size) || SIZES[1]).px
    const text = editing
      ? <textarea className="cr-bd__notetext" autoFocus defaultValue={it.text} aria-label="Step title" placeholder="Type anything…" onPointerDown={(e) => e.stopPropagation()} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.currentTarget.blur() } }} onBlur={(e) => { patch(it.id, { text: e.target.value.trim() }); setEditing(null) }} />
      : null
    return (
      <div className={`cr-bd__note f-${it.font || 'simple'}${it.b ? ' is-bold' : ''}${it.st ? ' is-struck' : ''}${sel ? ' is-sel' : ''}${it.lock ? ' is-lock' : ''}`} style={{ left: it.x, top: it.y, width: it.w, minHeight: it.h || NOTE_H, ...(it.size ? { '--fs': `${px}px` } : {}), ...(it.c ? { '--note-c': it.c } : {}) }} {...common}>
        {renderNote?.(it.pid, { edit, text })}
      </div>
    )
  }
  if (it.t === 'tape') return <span onPointerDown={(e) => grab(e, it)}><Tape it={it} sel={sel} /></span>
  if (it.t === 'stamp') {
    const st = STAMPS.find((s) => s.id === it.k)
    return <span className={`cr-bd__stamp k-${it.k}${sel ? ' is-sel' : ''}`} style={{ left: it.x, top: it.y }} role="img" aria-label={st?.label || 'Stamp'} {...common}><StampSvg k={it.k} /></span>
  }
  if (it.t === 'sticker') return <span className={`cr-bd__sticker${sel ? ' is-sel' : ''}`} style={{ left: it.x, top: it.y, width: it.s, height: it.s }} {...common}><Art name={it.art} className="cr-art" /></span>
  if (it.t === 'comment') {
    return (
      <div className={`cr-bd__comment${sel || editing ? ' is-open' : ''}`} style={{ left: it.x, top: it.y }} {...common}>
        <span className="cr-bd__pin" aria-label="Teacher note (only you see it)"><Art name="chat" className="cr-art" /></span>
        {(sel || editing) && (editing
          ? <textarea autoFocus defaultValue={it.text} aria-label="Teacher note" placeholder="Note for yourself – students never see it" onPointerDown={(e) => e.stopPropagation()} onBlur={(e) => { patch(it.id, { text: e.target.value }); setEditing(null) }} />
          : <p onDoubleClick={() => setEditing(it.id)}>{it.text || <span className="cr-bd__ph">Double-click to write a note</span>}</p>)}
      </div>
    )
  }
  return null
}

// a kijelölt elem gyorsmenüje (fölötte lebeg, a méretaránytól függetlenül olvasható)
function SelBar({ it, patch, scale, onDelete, onNext, onResize, onEdit, onDup }) {
  const b = bbox(it)
  const [menu, setMenu] = useState(null)
  const inv = { transform: `scale(${1 / scale})` }
  const stop = (e) => e.stopPropagation()
  return (
    <>
      <div className="cr-bd__selbox" style={{ left: b.x - 6, top: b.y - 6, width: b.w + 12, height: b.h + 12 }} aria-hidden />
      <div className="cr-bd__bar" style={{ left: b.x, top: b.y - 12 }} onPointerDown={stop}>
        <div className="cr-bd__barin" style={inv} role="toolbar" aria-label="Selected item">
          {(it.t === 'sticky' || it.t === 'section') && (
            <span className="cr-bd__dd">
              <button type="button" className="cr-bd__col" style={{ background: it.c }} onClick={() => setMenu(menu === 'c' ? null : 'c')} aria-label="Colour" aria-expanded={menu === 'c'} />
              {menu === 'c' && <span className="cr-bd__menu is-row">{(it.t === 'sticky' ? NOTE_COLORS : SECTION_COLORS).map((c) => <button key={c} type="button" className={`cr-bd__col${it.c === c ? ' is-on' : ''}`} style={{ background: c }} onClick={() => { patch(it.id, { c }); setMenu(null) }} aria-label={`Colour ${c}`} />)}</span>}
            </span>
          )}
          {it.t === 'sticky' && <>
            <span className="cr-bd__dd">
              <button type="button" onClick={() => setMenu(menu === 'f' ? null : 'f')} aria-expanded={menu === 'f'} title="Font">Aa ▾</button>
              {menu === 'f' && <span className="cr-bd__menu">{FONTS.map((f) => <button key={f.id} type="button" className={`f-${f.id}${(it.font || 'simple') === f.id ? ' is-on' : ''}`} onClick={() => { patch(it.id, { font: f.id }); setMenu(null) }}>{f.label}</button>)}</span>}
            </span>
            <span className="cr-bd__dd">
              <button type="button" onClick={() => setMenu(menu === 's' ? null : 's')} aria-expanded={menu === 's'} title="Text size">{(SIZES.find((s) => s.id === it.size) || SIZES[1]).label} ▾</button>
              {menu === 's' && <span className="cr-bd__menu">{SIZES.map((s) => <button key={s.id} type="button" className={(it.size || 'm') === s.id ? 'is-on' : ''} style={{ fontSize: 12 + s.px / 5 }} onClick={() => { patch(it.id, { size: s.id }); setMenu(null) }}>{s.label === 'S' ? 'Small' : s.label === 'M' ? 'Medium' : s.label === 'L' ? 'Large' : s.label === 'XL' ? 'Extra large' : 'Huge'}</button>)}</span>}
            </span>
            <button type="button" className={it.b ? 'is-on' : ''} onClick={() => patch(it.id, { b: !it.b })} aria-pressed={Boolean(it.b)} title="Bold"><b>B</b></button>
            <button type="button" className={it.st ? 'is-on' : ''} onClick={() => patch(it.id, { st: !it.st })} aria-pressed={Boolean(it.st)} title="Strike through"><s>S</s></button>
            <button type="button" onClick={onEdit} title="Edit text">✎</button>
          </>}
          {it.t === 'section' && <>
            <button type="button" onClick={onEdit} title="Rename">✎</button>
            <button type="button" className={it.hide ? 'is-on' : ''} onClick={() => patch(it.id, { hide: !it.hide })} aria-pressed={Boolean(it.hide)} title={it.hide ? 'Hidden on the projector until you reveal it' : 'Hide on the projector until revealed'}><Eye off={it.hide} /></button>
          </>}
          {it.t === 'sticker' && <>
            <button type="button" onClick={() => patch(it.id, { s: Math.max(60, it.s - 30) })} title="Smaller">−</button>
            <button type="button" onClick={() => patch(it.id, { s: Math.min(320, it.s + 30) })} title="Bigger">＋</button>
          </>}
          <button type="button" className={it.lock ? 'is-on' : ''} onClick={() => patch(it.id, { lock: !it.lock })} aria-pressed={Boolean(it.lock)} title={it.lock ? 'Unlock' : 'Lock in place'}><Lock /></button>
          {it.t !== 'comment' && it.t !== 'sticky' && <button type="button" onClick={onDup} title="Duplicate">⧉</button>}
          {!it.lock && <button type="button" className="is-del" onClick={onDelete} title="Delete">✕</button>}
        </div>
      </div>
      {it.t === 'sticky' && !it.lock && (
        <button type="button" className="cr-bd__next" title="Add the next step" style={{ left: it.x + it.w + 14, top: it.y + it.h / 2, transform: `translateY(-50%) scale(${1 / scale})` }} onPointerDown={stop} onClick={onNext} aria-label="Add the next sticky note">+</button>
      )}
      {(it.t === 'sticky' || it.t === 'section') && !it.lock && (
        <span className="cr-bd__resize" style={{ left: it.x + it.w, top: it.y + it.h, transform: `translate(-50%, -50%) scale(${1 / scale})` }} onPointerDown={onResize} aria-hidden />
      )}
    </>
  )
}

const TOOLS = [
  { id: 'select', label: 'Move', title: 'Select & move', bg: '#EFEAF7' },
  { id: 'marker', label: 'Marker', title: 'Marker, highlighter, washi tape, eraser', bg: '#FDE7D8' },
  { id: 'sticky', label: 'Sticky', title: 'Sticky note – a new step of the lesson', bg: '#FFF1C2' },
  { id: 'section', label: 'Section', title: 'Section – can be hidden on the projector', bg: '#E3F4E8' },
  { id: 'stamp', label: 'Stamp', title: 'Stamp', bg: '#FDE2EA' },
  { id: 'sticker', label: 'Sticker', title: 'Sticker', bg: '#E4EFFF' },
  { id: 'comment', label: 'Note', title: 'Teacher note – only you see it', bg: '#EFE6FF' },
]
// saját rajzolású eszköz-ikonok az art készlet stílusában (40×40, sötét körvonal, pasztell kitöltés)
const TA = { ink: '#241422', gold: '#E0B33A', butter: '#FBE7A1', rose: '#F2C4C0', red: '#D9675F', sage: '#BFD8C2', green: '#7FA88A', sky: '#C7DDF0', blue: '#6E9CCB', lilac: '#D9CBE6', peach: '#F6D2B5', paper: '#FFFDF8' }
const TOOL_ART = {
  select: <><path d="M11 7l19 11-8.5 2.2 5 9.3-3.6 1.9-5-9.4L12 28z" fill={TA.lilac} /><circle cx="30" cy="31" r="2" fill={TA.gold} stroke="none" /></>,
  marker: <><path d="M25 6l9 9-16 16-10 2 2-10z" fill={TA.peach} /><path d="M21 10l9 9" /><path d="M10 23l7 7" /><path d="M8 33l2-10 7 7z" fill={TA.red} /></>,
  sticky: <><path d="M8 10h18l6 6v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V12a2 2 0 0 1 2-2z" fill={TA.rose} transform="rotate(-6 20 22)" /><path d="M9 7h20a2 2 0 0 1 2 2v15l-8 8H9a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z" fill={TA.butter} /><path d="M23 32v-6a2 2 0 0 1 2-2h6" fill={TA.gold} /><path d="M12 14h12M12 19h9" strokeWidth="1.4" opacity=".55" /></>,
  section: <><rect x="6" y="11" width="28" height="22" rx="5" fill={TA.paper} strokeDasharray="0" /><rect x="6" y="6" width="14" height="8" rx="3" fill={TA.sage} /><rect x="11" y="18" width="8" height="8" rx="1.5" fill={TA.butter} strokeWidth="1.4" /><rect x="22" y="20" width="8" height="8" rx="1.5" fill={TA.sky} strokeWidth="1.4" /></>,
  stamp: <><path d="M16 5h8v9c0 3 6 4 6 9H10c0-5 6-6 6-9z" fill={TA.rose} /><rect x="7" y="23" width="26" height="6" rx="2" fill={TA.red} /><path d="M10 34h20" strokeWidth="2.4" /><path d="M14 34h12" stroke={TA.red} strokeWidth="2.4" /></>,
  sticker: <><path d="M20 5a15 15 0 1 0 15 15h-9a6 6 0 0 1-6-6z" fill={TA.sky} /><path d="M20 5l15 15h-9a6 6 0 0 1-6-6z" fill={TA.paper} /><circle cx="15" cy="21" r="1.4" fill={TA.ink} stroke="none" /><circle cx="23" cy="25" r="1.4" fill={TA.ink} stroke="none" /><path d="M13 27c2 3 6 4 9 2" /></>,
  comment: <><path d="M7 9h26a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H19l-7 6v-6H7a3 3 0 0 1-3-3V12a3 3 0 0 1 3-3z" fill={TA.lilac} /><path d="M11 16h18M11 21h12" strokeWidth="1.5" opacity=".6" /><circle cx="31" cy="9" r="4" fill={TA.gold} /></>,
  undo: <><path d="M14 11L8 17l6 6" /><path d="M8 17h15a8 8 0 0 1 0 16h-6" fill="none" /><circle cx="28" cy="10" r="3" fill={TA.butter} /></>,
}
function ToolArt({ id }) {
  return <svg className="cr-bd__art" viewBox="0 0 40 40" fill="none" stroke={TA.ink} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{TOOL_ART[id]}</svg>
}
function ToolIcon({ id, sub }) {
  if (id === 'marker' && sub.mk !== 'pen') return <span className={`cr-bd__pen mk-${sub.mk}${sub.mk === 'tape' ? ` p-${sub.tape}` : ''}`} style={{ '--ink': sub.hl }} aria-hidden />
  if (id === 'stamp') return <span className={`cr-bd__stamp is-ic k-${sub.stamp}`} aria-hidden><StampSvg k={sub.stamp} /></span>
  if (id === 'sticker') return <Art name={sub.sticker} className="cr-art" />
  return <ToolArt id={id} />
}

function Toolbar({ tool, selectTool, sub, setSub, open, setOpen, canUndo, undo }) {
  const pick = (p) => setSub((s) => ({ ...s, ...p }))
  return (
    <div className="cr-bd__dock" onPointerDown={(e) => e.stopPropagation()}>
      {open === 'marker' && tool === 'marker' && (
        <div className="cr-bd__tray" role="group" aria-label="Marker">
          {[['pen', 'Marker'], ['hl', 'Highlighter'], ['tape', 'Washi tape'], ['eraser', 'Eraser']].map(([id, l]) => (
            <button key={id} type="button" className={`cr-bd__mk${sub.mk === id ? ' is-on' : ''}`} onClick={() => pick({ mk: id })} aria-pressed={sub.mk === id} title={l}>
              <span className={`cr-bd__pen mk-${id}${id === 'tape' ? ` p-${sub.tape}` : ''}`} style={{ '--ink': id === 'hl' ? sub.hl : sub.pen }} aria-hidden />
            </button>
          ))}
          <i className="cr-bd__sep" aria-hidden />
          {sub.mk === 'pen' && INK.map((c) => <button key={c} type="button" className={`cr-bd__dot${sub.pen === c ? ' is-on' : ''}`} style={{ background: c }} onClick={() => pick({ pen: c })} aria-label={`Colour ${c}`} />)}
          {sub.mk === 'hl' && HL.map((c) => <button key={c} type="button" className={`cr-bd__dot${sub.hl === c ? ' is-on' : ''}`} style={{ background: c }} onClick={() => pick({ hl: c })} aria-label={`Colour ${c}`} />)}
          {sub.mk === 'tape' && TAPES.map((t) => <button key={t.id} type="button" className={`cr-bd__dot cr-bd__tapesw p-${t.id}${sub.tape === t.id ? ' is-on' : ''}`} onClick={() => pick({ tape: t.id })} title={t.label} aria-label={t.label} />)}
          {sub.mk === 'eraser' && <span className="cr-bd__hint">Drag over ink or tape to erase it</span>}
        </div>
      )}
      {open === 'stamp' && tool === 'stamp' && (
        <div className="cr-bd__wheel" role="group" aria-label="Stamps">
          {STAMPS.map((s, i) => (
            <button key={s.id} type="button" className={`cr-bd__stamp is-ic k-${s.id}${sub.stamp === s.id ? ' is-on' : ''}`} style={{ '--a': `${(i / STAMPS.length) * 360}deg` }} onClick={() => { pick({ stamp: s.id }); setOpen(null) }} title={s.label} aria-label={s.label}><StampSvg k={s.id} /></button>
          ))}
          <span className="cr-bd__wheelhub">Tap the board<br />to stamp</span>
        </div>
      )}
      {open === 'sticker' && tool === 'sticker' && (
        <div className="cr-bd__stickers" role="group" aria-label="Stickers">
          <b>Stickers</b>
          <div>{STICKERS.map((a) => <button key={a} type="button" className={sub.sticker === a ? 'is-on' : ''} onClick={() => { pick({ sticker: a }); setOpen(null) }} aria-label={a}><Art name={a} className="cr-art" /></button>)}</div>
        </div>
      )}
      <div className="cr-bd__tools" role="toolbar" aria-label="Board tools">
        {TOOLS.map((t) => (
          <button key={t.id} type="button" className={`cr-bd__tool is-${t.id}${tool === t.id ? ' is-on' : ''}`} aria-pressed={tool === t.id} title={t.title} style={{ '--tb': t.bg }}
            onClick={() => (tool === t.id && (t.id === 'marker' || t.id === 'stamp' || t.id === 'sticker') ? setOpen(open ? null : t.id) : selectTool(t.id))}>
            <span className="cr-bd__tile"><ToolIcon id={t.id} sub={sub} /></span><span className="cr-bd__lbl">{t.label}</span>
          </button>
        ))}
        <i className="cr-bd__sep" aria-hidden />
        <button type="button" className="cr-bd__tool" onClick={undo} disabled={!canUndo} title="Undo (Ctrl+Z)" style={{ '--tb': '#F4F0F2' }}><span className="cr-bd__tile"><ToolArt id="undo" /></span><span className="cr-bd__lbl">Undo</span></button>
      </div>
    </div>
  )
}
