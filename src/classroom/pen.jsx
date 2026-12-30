import { useCallback, useEffect, useRef, useState } from 'react'
import './pen.css'

// Tollréteg a kivetített nézetekre (diák, Board): egérrel (AirServer-tükrözés)
// és ujjal / táblatollal (a Legamaster saját böngészője) is működik.
// A rajz oldalanként megmarad, amíg a nézet nyitva van; a koordináták 0–1 közöttiek,
// így ablakméret-váltáskor sem csúszik el.
const COLORS = [
  { id: 'ink', c: '#241422', w: 4, label: 'Black pen' },
  { id: 'red', c: '#D2453B', w: 4, label: 'Red pen' },
  { id: 'blue', c: '#2F6DB5', w: 4, label: 'Blue pen' },
  { id: 'hl', c: 'rgba(255, 205, 60, 0.45)', w: 22, label: 'Highlighter' },
]

const PenIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 20l1.2-4.6L15.6 5a2.1 2.1 0 0 1 3 3L8.2 18.4z" /><path d="M13.5 7l3.4 3.4" /></svg>
)
const UndoIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 14L4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" /></svg>
)
const TrashIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 12.5h9L17.5 7" /></svg>
)

// active / onActive: kívülről vezérelhető (telefonon a diasor menüjéből indul); bare: kikapcsolva nincs saját gombja
export function PenLayer({ page = 0, className = '', active, onActive, bare = false }) {
  const [onSelf, setOnSelf] = useState(false)
  const on = active ?? onSelf
  const setOn = onActive ?? setOnSelf
  const [tool, setTool] = useState('ink')
  const [, force] = useState(0)
  const pages = useRef(new Map())
  const canvas = useRef(null)
  const cur = useRef(null)
  const strokes = () => { if (!pages.current.has(page)) pages.current.set(page, []); return pages.current.get(page) }

  const draw = useCallback(() => {
    const cv = canvas.current
    if (!cv) return
    const r = cv.getBoundingClientRect()
    const dpr = window.devicePixelRatio || 1
    if (cv.width !== Math.round(r.width * dpr) || cv.height !== Math.round(r.height * dpr)) { cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr) }
    const g = cv.getContext('2d')
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, r.width, r.height)
    const list = pages.current.get(page) || []
    for (const s of [...list, ...(cur.current ? [cur.current] : [])]) {
      const col = COLORS.find((x) => x.id === s.t) || COLORS[0]
      g.strokeStyle = col.c; g.lineWidth = col.w * Math.max(1, r.width / 1400); g.lineCap = 'round'; g.lineJoin = 'round'
      g.globalCompositeOperation = s.t === 'hl' ? 'multiply' : 'source-over'
      g.beginPath()
      s.p.forEach(([x, y], k) => (k ? g.lineTo(x * r.width, y * r.height) : g.moveTo(x * r.width, y * r.height)))
      if (s.p.length === 1) g.lineTo(s.p[0][0] * r.width + 0.1, s.p[0][1] * r.height)
      g.stroke()
    }
    g.globalCompositeOperation = 'source-over'
  }, [page])

  useEffect(() => { draw() }, [draw, on])
  useEffect(() => {
    const f = () => draw()
    window.addEventListener('resize', f)
    return () => window.removeEventListener('resize', f)
  }, [draw])

  const pt = (e) => { const r = canvas.current.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height] }
  const down = (e) => { e.preventDefault(); e.stopPropagation(); canvas.current.setPointerCapture?.(e.pointerId); cur.current = { t: tool, p: [pt(e)] }; draw() }
  const move = (e) => { if (!cur.current) return; e.preventDefault(); cur.current.p.push(pt(e)); draw() }
  const up = () => { if (!cur.current) return; strokes().push(cur.current); cur.current = null; draw(); force((n) => n + 1) }
  const undo = () => { strokes().pop(); draw(); force((n) => n + 1) }
  const clear = () => { pages.current.set(page, []); draw(); force((n) => n + 1) }
  const count = (pages.current.get(page) || []).length

  return (
    <>
      <canvas
        ref={canvas}
        className={`cr-pen__canvas${on ? ' is-on' : ''}`}
        onPointerDown={on ? down : undefined}
        onPointerMove={on ? move : undefined}
        onPointerUp={on ? up : undefined}
        onPointerCancel={on ? up : undefined}
        onClick={(e) => on && e.stopPropagation()}
        aria-hidden="true"
      />
      {(!bare || on) && <div className={`cr-pen ${on ? 'is-on' : ''} ${className}`} role="toolbar" aria-label="Pen">
        <button type="button" className={`cr-pen__toggle${on ? ' is-on' : ''}`} onClick={() => setOn((x) => !x)} aria-pressed={on} title={on ? 'Stop drawing' : 'Draw on the screen'}>
          <PenIcon /><span>{on ? 'Done' : 'Pen'}</span>
        </button>
        {on && (
          <>
            {COLORS.map((c) => (
              <button key={c.id} type="button" className={`cr-pen__col${tool === c.id ? ' is-on' : ''}${c.id === 'hl' ? ' is-hl' : ''}`} style={{ '--pc': c.c }} onClick={() => setTool(c.id)} aria-label={c.label} title={c.label}><i /></button>
            ))}
            <button type="button" className="cr-pen__act" onClick={undo} disabled={!count} aria-label="Undo" title="Undo"><UndoIcon /></button>
            <button type="button" className="cr-pen__act" onClick={clear} disabled={!count} aria-label="Clear the drawing" title="Clear"><TrashIcon /></button>
          </>
        )}
      </div>}
    </>
  )
}
