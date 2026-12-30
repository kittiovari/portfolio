import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FullScreen } from './ui.jsx'
import { Art } from './art.jsx'
import './slides.css'
import { PenLayer } from './pen.jsx'

// Unit slides – kivetíthető diasor unitonként (26_unit_slides.tsv, a szerverről, csak tanári belépéssel).
// A 'type' adja az elrendezést. A body sorai tömbben érkeznek (a ' / ' már szét van bontva).
// A tanári jegyzet csak a „Notes” gombbal nyílik meg (alapból rejtve, a vetítésen nem látszik).

let cache = null
export function useSlides() {
  const [list, setList] = useState(cache)
  const [err, setErr] = useState('')
  useEffect(() => {
    if (cache) return
    let off = false
    fetch('/api/curriculum?slides=1', { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j) => { cache = j.slides || []; if (!off) setList(cache) })
      .catch(() => { if (!off) setErr('Could not load the slides.') })
    return () => { off = true }
  }, [])
  return [list, err]
}
export const unitSlides = (list, unit) => (list || []).filter((s) => s.unit === Number(unit)).sort((a, b) => a.order - b.order)

const SECTION = {
  opener: { art: 'star', label: 'Unit opener', c: '#F6C453' },
  culture: { art: 'question', label: 'Culture', c: '#8FC3E8' },
  vocabulary: { art: 'vocabulary', label: 'Vocabulary', c: '#B9A4E8' },
  grammar: { art: 'grammar', label: 'Grammar', c: '#8FD3A8' },
  discussion: { art: 'speaking', label: 'Let’s talk', c: '#F4A6A0' },
  video: { art: 'listening', label: 'Video', c: '#F7B97A' },
  exam: { art: 'quiz', label: 'Exam corner', c: '#9FB4F0' },
  practice: { art: 'relax', label: 'Practice', c: '#9ED9C8' },
}
const secOf = (s) => SECTION[s.section] || SECTION.opener
const splitColon = (t) => { const i = t.indexOf(':'); return i > 0 && i < 40 ? [t.slice(0, i).trim(), t.slice(i + 1).trim()] : [null, t] }
const list = (t) => t.split(/,\s*/).map((x) => x.trim()).filter(Boolean)

// a teljes dia mindig kiférjen: a --fit szorzót addig csökkentjük, amíg el nem fér
function useFit(ref, deps) {
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => {
      let k = 1
      el.style.setProperty('--fit', k)
      // a törzs (flex: 1) túlcsordulását a dia scrollHeight-je nem mindig mutatja – azt is nézzük
      const body = el.querySelector('.cr-sl__body')
      const over = () => el.scrollHeight > el.clientHeight + 1 || (body && body.scrollHeight > body.clientHeight + 1)
      while (k > 0.45 && over()) { k = Math.round((k - 0.03) * 100) / 100; el.style.setProperty('--fit', k) }
    }
    fit()
    document.fonts?.ready?.then(fit)
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

// ── elrendezések ──
function Lines({ s }) {
  return <ul className="cr-sl__lines">{s.body.map((t, i) => <li key={i}>{t}</li>)}</ul>
}

function Why({ s }) {
  const arts = ['quiz', 'speaking', 'energy']
  return (
    <div className="cr-sl__cards">
      {s.body.map((t, i) => {
        const [k, v] = splitColon(t)
        return (
          <div key={i} className="cr-sl__card">
            <span className="cr-sl__tile"><Art name={arts[i % arts.length]} className="cr-art" /></span>
            {k && <b>{k}</b>}<p>{v}</p>
          </div>
        )
      })}
    </div>
  )
}

function Goals({ s }) {
  return (
    <ul className="cr-sl__goals">
      {s.body.map((t, i) => <li key={i}><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></i>{t}</li>)}
    </ul>
  )
}

// „x = y” sorok párokban, a többi szövegként
function Pairs({ s }) {
  const pairs = s.body.map((t) => t.split(/\s+=\s+/))
  if (pairs.every((p) => p.length === 2)) {
    return (
      <div className="cr-sl__pairs">
        {pairs.map(([a, b], i) => {
          const [ka, va] = splitColon(a); const [kb, vb] = splitColon(b)
          return (
            <div key={i} className="cr-sl__pair">
              <span>{ka && <small>{ka}</small>}<b>{va}</b></span>
              <em aria-hidden="true">=</em>
              <span>{kb && <small>{kb}</small>}<b>{vb}</b></span>
            </div>
          )
        })}
      </div>
    )
  }
  return <Lines s={s} />
}

function FalseFriends({ s }) {
  return (
    <div className="cr-sl__ff">
      {s.body.map((t, i) => {
        const [w, ...rest] = t.split(/\s+=\s+/)
        const m = rest.join(' = ')
        const note = m.match(/\((.*)\)\s*$/)
        return (
          <div key={i} className="cr-sl__ffcard">
            <b>{w}</b>
            <span>{note ? m.slice(0, note.index).trim() : m}</span>
            {note && <small>{note[1]}</small>}
          </div>
        )
      })}
    </div>
  )
}

// a nagybetűs szótag a hangsúly – kiemelve, a szó többi része kisbetűs
function Stress({ w }) {
  const parts = w.match(/[A-Z]{2,}|[A-Z](?=[a-z])|[^A-Z]+/g) || [w]
  return <span className="cr-sl__word">{parts.map((p, i) => (/^[A-Z]+$/.test(p) ? <b key={i}>{p.toLowerCase()}</b> : <span key={i}>{p}</span>))}</span>
}
function Pronunciation({ s }) {
  return (
    <div className="cr-sl__pron">
      {s.body.map((t, i) => {
        const m = t.match(/^(\S+)\s*(?:\((.*)\))?$/)
        return (
          <div key={i} className="cr-sl__proncard">
            <Stress w={m ? m[1] : t} />
            {m?.[2] && <small>{m[2]}</small>}
          </div>
        )
      })}
    </div>
  )
}

// középen az ige, körben a társai
function Wheel({ s }) {
  const wheels = []; const tips = []
  for (const t of s.body) {
    const m = t.match(/^([a-z]+)(?:\s*\+\s*([^:]+))?:\s*(.+)$/i)
    if (m) wheels.push({ verb: m[1], note: m[2]?.trim() || '', items: list(m[3]).map((x) => x.replace(new RegExp(`^${m[1]}\\s+`, 'i'), '')) })
    else tips.push(t)
  }
  const colors = ['#FFE7A3', '#CFE8FB', '#DDF3E2', '#F3DDF7']
  return (
    <>
      <div className="cr-sl__wheels">
        {wheels.map((w, i) => (
          <div key={i} className="cr-sl__wheel" style={{ '--wc': colors[i % colors.length] }}>
            <div className="cr-sl__ring">
              <span className="cr-sl__hub"><b>{w.verb}</b>{w.note && <small>{w.note}</small>}</span>
              {w.items.map((x, k) => {
                const a = (k / w.items.length) * 2 * Math.PI - Math.PI / 2
                return <span key={k} className="cr-sl__spoke" style={{ left: `${50 + 41 * Math.cos(a)}%`, top: `${50 + 41 * Math.sin(a)}%` }}>{x}</span>
              })}
            </div>
          </div>
        ))}
      </div>
      {tips.map((t, i) => <p key={i} className="cr-sl__tip">{t}</p>)}
    </>
  )
}

// vízszintes skála: balra a negatív (🙁), jobbra a pozitív (🙂)
function Scale({ s }) {
  const items = s.body.map((t) => {
    const [a, b = ''] = t.split(/\s*→\s*/)
    const neg = /🙁|☹/.test(b)
    return { a, b: b.replace(/[🙂🙁☹]/gu, '').trim(), neg }
  })
  const rows = []
  for (let i = 0; i < items.length; i += 2) rows.push(items.slice(i, i + 2))
  return (
    <div className="cr-sl__scale">
      <div className="cr-sl__bar"><span>🙁 not enough</span><span>enough 🙂</span></div>
      {rows.map((r, i) => (
        <div key={i} className="cr-sl__scalerow">
          {[r.find((x) => x.neg), r.find((x) => !x.neg)].map((x, k) => x && (
            <div key={k} className={`cr-sl__scalecard ${x.neg ? 'is-neg' : 'is-pos'}`}><b>{x.a}</b><small>{x.b}</small></div>
          ))}
        </div>
      ))}
    </div>
  )
}

// „(not '…')” – a hibás alak áthúzva
function NotWrong({ t }) {
  const m = t.match(/^(.*?)\s*\(not\s+(.+)\)\s*$/)
  if (!m) return t
  return <>{m[1]} <s className="cr-sl__wrong">{m[2].replace(/^['‘]|['’]$/g, '')}</s></>
}
function Table({ s }) {
  const arrows = s.body.filter((t) => t.includes('→'))
  if (arrows.length >= Math.ceil(s.body.length / 2)) {
    return (
      <table className="cr-sl__table">
        <tbody>
          {s.body.map((t, i) => {
            const [a, b] = t.split(/\s*→\s*/)
            return <tr key={i}><td>{a}</td><td aria-hidden="true">→</td><td><b>{b}</b></td></tr>
          })}
        </tbody>
      </table>
    )
  }
  return (
    <div className="cr-sl__gt">
      {s.body.map((t, i) => {
        const [k, v] = splitColon(t)
        if (k && list(v).length > 2) return <div key={i} className="cr-sl__chips"><b>{k}</b><div>{list(v).map((x) => <span key={x}>{x}</span>)}</div></div>
        return <p key={i} className="cr-sl__rule"><NotWrong t={t} /></p>
      })}
    </div>
  )
}

function Debate({ s }) {
  const side = (k) => list(splitColon(s.body.find((t) => t.toUpperCase().startsWith(k)) || '')[1] || '')
  const q = s.body.find((t) => !/^(FOR|AGAINST):/i.test(t))
  return (
    <>
      {q && <p className="cr-sl__q">{q}</p>}
      <div className="cr-sl__debate">
        <div className="is-for"><h3>FOR <span aria-hidden="true">👍</span></h3><ul>{side('FOR').map((x) => <li key={x}>{x}</li>)}</ul></div>
        <div className="is-against"><h3>AGAINST <span aria-hidden="true">👎</span></h3><ul>{side('AGAINST').map((x) => <li key={x}>{x}</li>)}</ul></div>
      </div>
    </>
  )
}

function Phrases({ s }) {
  return <div className="cr-sl__phrases">{s.body.map((t, i) => <span key={i} style={{ '--r': `${(i % 2 ? 1 : -1) * (0.6 + (i % 3) * 0.4)}deg` }}>{t}</span>)}</div>
}

function Video({ s }) {
  return (
    <div className="cr-sl__video">
      <Lines s={s} />
      {s.link && <a className="cr-sl__watch" href={s.link} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>▶ Watch the video ↗</a>}
    </div>
  )
}

function Exam({ s }) {
  return <ol className="cr-sl__exam">{s.body.map((t, i) => <li key={i}><i>{i + 1}</i><span>{t}</span></li>)}</ol>
}

// rutin (légzés, grounding, relaxáció): a lépések + beépített időzítő; a dobozlégzésnél egy lélegző négyzet mutatja a fázist
const fmt = (n) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`
function RoutineTimer({ presets }) {
  const [total, setTotal] = useState(presets[0] * 60)
  const [left, setLeft] = useState(total)
  const [run, setRun] = useState(false)
  useEffect(() => { setLeft(total); setRun(false) }, [total])
  useEffect(() => {
    if (!run) return
    const id = setInterval(() => setLeft((l) => { if (l <= 1) { setRun(false); return 0 } return l - 1 }), 1000)
    return () => clearInterval(id)
  }, [run])
  const r = 44, c = 2 * Math.PI * r
  return (
    <div className="cr-sl__timer" onClick={(e) => e.stopPropagation()}>
      <span className={`cr-sl__ring${left === 0 ? ' is-up' : ''}`}>
        <svg viewBox="0 0 100 100" aria-hidden><circle cx="50" cy="50" r={r} className="bg" /><circle cx="50" cy="50" r={r} className="fg" style={{ strokeDasharray: c, strokeDashoffset: c * (1 - left / total) }} /></svg>
        <b>{left === 0 ? 'Done' : fmt(left)}</b>
      </span>
      <div className="cr-sl__tbtns">
        {presets.map((m) => <button key={m} type="button" className={total === m * 60 ? 'is-on' : ''} onClick={() => setTotal(m * 60)}>{m} min</button>)}
      </div>
      <div className="cr-sl__tbtns">
        <button type="button" className="is-go" onClick={() => { if (left === 0) setLeft(total); setRun((x) => !x) }}>{run ? 'Pause' : left < total && left > 0 ? 'Go on' : 'Start'}</button>
        <button type="button" onClick={() => { setLeft(total); setRun(false) }}>Reset</button>
      </div>
      <BoxBreath on={run} show={presets.box} />
    </div>
  )
}
const PHASES = ['Breathe in', 'Hold', 'Breathe out', 'Hold']
function BoxBreath({ on, show }) {
  const [t, setT] = useState(0)
  useEffect(() => { if (!on || !show) return; const id = setInterval(() => setT((x) => x + 1), 1000); return () => clearInterval(id) }, [on, show])
  if (!show) return null
  const ph = Math.floor(t / 4) % 4
  return (
    <div className={`cr-sl__box${on ? ' is-on' : ''}`} data-ph={ph}>
      <span className="cr-sl__boxsq"><i /></span>
      <b>{on ? PHASES[ph] : 'Box breathing'}</b><small>{on ? (t % 4) + 1 : '4 · 4 · 4 · 4'}</small>
    </div>
  )
}
function Routine({ s }) {
  const box = s.body.some((t) => /breathe in/i.test(t))
  const long = /relaxation|imagination|guided/i.test(s.title)
  const presets = Object.assign(long ? [5, 8, 10] : [1, 2, 3], { box })
  return (
    <div className="cr-sl__routine">
      <ol className="cr-sl__steps">{s.body.map((t, i) => <li key={i}><i>{i + 1}</i><span>{t}</span></li>)}</ol>
      <RoutineTimer presets={presets} />
    </div>
  )
}
// rajzos / kreatív feladat: „füzetlap” a lépésekkel
function Creative({ s }) {
  return (
    <div className="cr-sl__paper">
      <span className="cr-sl__pencil"><Art name="creative" className="cr-art" /></span>
      <ol>{s.body.map((t, i) => <li key={i}>{t}</li>)}</ol>
    </div>
  )
}
// a unit BuJo-feladata (30_bullet_journal.tsv)
function Bujo({ s }) {
  return (
    <div className="cr-sl__paper is-dots">
      <span className="cr-sl__pencil"><Art name="reflection" className="cr-art" /></span>
      <p className="cr-sl__bujokind">In your bullet journal</p>
      <ol>{s.body.map((t, i) => <li key={i}>{t}</li>)}</ol>
    </div>
  )
}

const LAYOUT = { why: Why, goals: Goals, 'did-you-know': Pairs, 'false-friends': FalseFriends, pronunciation: Pronunciation, 'collocation-wheel': Wheel, 'grammar-scale': Scale, 'grammar-table': Table, debate: Debate, phrases: Phrases, video: Video, 'exam-corner': Exam, routine: Routine, creative: Creative, bujo: Bujo }

// a ' / ' a forrásban sortörés, de néha a mondaton belüli „vagy” is (Why / why not?, Yes / No / It depends., must / have to):
// táblázatnál, videónál és vizsgakérdéseknél a rövid, folytatásnak látszó darabot visszaillesztjük az előzőhöz
const JOIN = new Set(['grammar-table', 'video', 'exam-corner', 'creative', 'bujo'])
function joinSlashes(s) {
  if (!JOIN.has(s.type)) return s
  const out = []
  for (const t of s.body) {
    const prev = out[out.length - 1]
    const short = t.split(/\s+/).length <= 3
    if (prev && short && !/[→:=]/.test(t) && (/^[a-z]/.test(t) || !/[.!?…)]$/.test(prev))) out[out.length - 1] = `${prev} / ${t}`
    else out.push(t)
  }
  return { ...s, body: out }
}

function Slide({ s: raw, hu }) {
  const s = useMemo(() => joinSlashes(raw), [raw])
  const sec = secOf(s)
  const box = useRef(null)
  useFit(box, [s, hu])
  if (s.type === 'title') {
    return (
      <div ref={box} className="cr-sl is-title" style={{ '--sc': sec.c }}>
        <span className="cr-sl__bigtile"><Art name="energy" className="cr-art" /></span>
        <h1>{s.title}</h1>
        {s.body.map((t, i) => <p key={i} className={i ? 'cr-sl__ask' : 'cr-sl__sub'}>{t}</p>)}
        {hu && s.hu && <p className="cr-sl__hu">{s.hu}</p>}
        {s.exam && <span className="cr-sl__badge">Exam task!</span>}
      </div>
    )
  }
  const dyk = s.type === 'did-you-know'
  const title = dyk ? s.title.replace(/^Did you know\?\s*/i, '') : s.title
  const Body = LAYOUT[s.type] || Lines
  return (
    <div ref={box} className={`cr-sl is-${s.type}`} style={{ '--sc': sec.c }}>
      <header className="cr-sl__head">
        <span className="cr-sl__tile"><Art name={sec.art} className="cr-art" /></span>
        <div>
          {dyk ? <p className="cr-sl__dyk">Did you know?</p> : <p className="cr-sl__sec">{s.type === 'bujo' ? 'BuJo' : s.type === 'routine' ? 'Routine' : s.type === 'creative' ? 'Create' : sec.label}</p>}
          <h2>{title}</h2>
        </div>
        {s.exam && <span className="cr-sl__badge">Exam task!</span>}
      </header>
      <div className="cr-sl__body"><Body s={s} /></div>
      {s.link && s.type !== 'video' && <a className="cr-sl__more" href={s.link} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>Learn more ↗</a>}
      {hu && s.hu && <p className="cr-sl__hu">{s.hu}</p>}
    </div>
  )
}

// telefon (álló vagy fekvő): kompakt vezérlés, húzással lapozás
const SMALL_Q = '(max-width: 760px), (max-height: 520px)'
function useSmall() {
  const [on, setOn] = useState(() => typeof window !== 'undefined' && window.matchMedia?.(SMALL_Q).matches)
  useEffect(() => {
    const m = window.matchMedia?.(SMALL_Q)
    if (!m) return undefined
    const f = () => setOn(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  return on
}

// fekvő nézet: teljes képernyő + tájolás rögzítése (Androidon működik; ahol nem, ott tipp jelenik meg)
function useLandscape() {
  const [on, setOn] = useState(false)
  const [hint, setHint] = useState(false)
  useEffect(() => {
    const f = () => { if (!document.fullscreenElement) { setOn(false); try { window.screen.orientation?.unlock?.() } catch { /* */ } } }
    document.addEventListener('fullscreenchange', f)
    return () => {
      document.removeEventListener('fullscreenchange', f)
      // a diasor bezárásakor visszaáll az álló nézet
      if (document.fullscreenElement) { try { window.screen.orientation?.unlock?.() } catch { /* */ } document.exitFullscreen?.().catch(() => {}) }
    }
  }, [])
  const toggle = async () => {
    if (on) { try { window.screen.orientation?.unlock?.() } catch { /* */ } await document.exitFullscreen?.().catch(() => {}); setOn(false); return }
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' })
      await window.screen.orientation.lock('landscape')
      setOn(true)
    } catch {
      setHint(true); setTimeout(() => setHint(false), 2600)
    }
  }
  return [on, toggle, hint]
}

const RotateIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="11" rx="2.5" /><path d="M8 4.5h5a4 4 0 0 1 4 4" /><path d="M15 6.5l2 2 2-2" /></svg>
)
const PenSmall = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 20l1.2-4.6L15.6 5a2.1 2.1 0 0 1 3 3L8.2 18.4z" /><path d="M13.5 7l3.4 3.4" /></svg>
)
const DotsIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" /></svg>
)

export function SlideDeck({ slides, start = 0, title = '', onClose }) {
  const small = useSmall()
  const [land, toggleLand, landHint] = useLandscape()
  const [pen, setPen] = useState(false)
  const [menu, setMenu] = useState(false)
  const swipe = useRef(null)
  const stage = useRef(null)
  const [i, setI] = useState(Math.min(start, slides.length - 1))
  const [dir, setDir] = useState(1)
  // diák-nézetben (jegyzet nélkül) a magyar sor csak koppintásra jelenik meg
  const [hu, setHu] = useState(() => slides.some((x) => x.note) && localStorage.getItem('cr-slides-hu') !== '0')
  const [notes, setNotes] = useState(false)
  useEffect(() => { if (slides.some((x) => x.note)) localStorage.setItem('cr-slides-hu', hu ? '1' : '0') }, [hu, slides])
  const go = (d) => { setDir(d); setI((x) => Math.max(0, Math.min(slides.length - 1, x + d))) }
  useEffect(() => {
    const k = (e) => {
      if (e.target.closest?.('input, textarea')) return
      if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(1) }
      if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); go(-1) }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slides.length])
  useEffect(() => { stage.current?.scrollTo?.(0, 0) }, [i])
  const s = slides[i]
  const sections = useMemo(() => slides.map((x) => x.section), [slides])
  // diák-nézetben (a szerver jegyzet nélkül küldi) nincs Notes gomb
  const hasNotes = slides.some((x) => x.note)
  if (!s) return null
  return (
    <FullScreen color="#FFF7EC" onClose={onClose} className="cr-slides">
      <div
        ref={stage}
        className="cr-slides__stage"
        onClick={(e) => { if (small || e.target.closest('a, button, .cr-sl__timer')) return; go(e.clientX < window.innerWidth * 0.25 ? -1 : 1) }}
        onPointerDown={(e) => { swipe.current = small && !pen ? { x: e.clientX, y: e.clientY } : null }}
        onPointerUp={(e) => {
          const s0 = swipe.current; swipe.current = null
          if (!s0) return
          const dx = e.clientX - s0.x, dy = e.clientY - s0.y
          if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) go(dx < 0 ? 1 : -1)
        }}
      >
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.div key={i} className="cr-slides__frame" initial={{ opacity: 0, x: 40 * dir }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 * dir }} transition={{ duration: 0.22 }}>
            <Slide s={s} hu={hu} />
          </motion.div>
        </AnimatePresence>
      </div>
      <PenLayer page={i} bare={small} active={small ? pen : undefined} onActive={small ? setPen : undefined} />
      {notes && (
        <aside className="cr-slides__notes" aria-label="Teacher note">
          <b>Teacher note <small>only you · hide before projecting</small></b>
          <p>{s.note || '—'}</p>
          {s.lesson && <small>Lesson {s.lesson}</small>}
        </aside>
      )}
      {small ? (
        <div className="cr-slides__bar is-small">
          <button type="button" onClick={() => go(-1)} disabled={i === 0} aria-label="Previous slide">‹</button>
          <span className="cr-slides__count">{i + 1} / {slides.length}</span>
          <button type="button" onClick={() => go(1)} disabled={i === slides.length - 1} aria-label="Next slide">›</button>
          {slides.some((x) => x.hu) && <button type="button" className={`is-txt${hu ? ' is-on' : ''}`} onClick={() => setHu((x) => !x)} aria-pressed={hu} title="Show or hide the Hungarian line">HU</button>}
          <span className="cr-slides__morewrap">
            <button type="button" className={`is-ic${menu ? ' is-on' : ''}`} onClick={() => setMenu((x) => !x)} aria-expanded={menu} aria-label="More"><DotsIcon /></button>
            {menu && (
              <div className="cr-slides__menu" role="menu">
                <button type="button" role="menuitem" onClick={() => { setPen(true); setMenu(false) }}><PenSmall />Draw on the slide</button>
                <button type="button" role="menuitem" onClick={() => { toggleLand(); setMenu(false) }}><RotateIcon />{land ? 'Back to upright' : 'Turn sideways'}</button>
                {hasNotes && <button type="button" role="menuitem" className={notes ? 'is-on' : ''} onClick={() => { setNotes((x) => !x); setMenu(false) }}>{notes ? '✓ ' : ''}Teacher notes</button>}
              </div>
            )}
          </span>
        </div>
      ) : (
        <div className="cr-slides__bar">
          <button type="button" onClick={() => go(-1)} disabled={i === 0} aria-label="Previous slide">‹</button>
          <span className="cr-slides__dots" aria-label={`Slide ${i + 1} of ${slides.length}`}>
            {slides.map((x, k) => <button key={k} type="button" className={`${k === i ? 'is-on' : ''}${k && sections[k] !== sections[k - 1] ? ' is-gap' : ''}`} style={{ '--sc': secOf(x).c }} onClick={() => { setDir(k > i ? 1 : -1); setI(k) }} aria-label={`Slide ${k + 1}: ${x.title}`} />)}
          </span>
          <span className="cr-slides__count">{i + 1} / {slides.length}</span>
          <button type="button" onClick={() => go(1)} disabled={i === slides.length - 1} aria-label="Next slide">›</button>
          <button type="button" className={`is-txt${hu ? ' is-on' : ''}`} onClick={() => setHu((x) => !x)} title="Show or hide the Hungarian line">{hu ? '✓ ' : ''}Hungarian</button>
          {hasNotes && <button type="button" className={`is-txt${notes ? ' is-on' : ''}`} onClick={() => setNotes((x) => !x)} title="Your note for this slide – not for the students">{notes ? '✓ ' : ''}Notes</button>}
        </div>
      )}
      {title && <p className="cr-slides__deck">{title}</p>}
      {landHint && <p className="cr-slides__hint" role="status">Turn your phone sideways</p>}
    </FullScreen>
  )
}

// gomb + diasor egyben (Prep lap, unit sáv); lesson: csak az adott lecke diái
export function UnitSlidesButton({ unit, lesson = null, className = '', label = 'Unit slides' }) {
  const [all] = useSlides()
  const [open, setOpen] = useState(null)
  const deck = unitSlides(all, unit)
  const mine = lesson ? deck.filter((s) => s.lesson === lesson) : deck
  if (!mine.length) return null
  return (
    <>
      <button type="button" className={`cr-slbtn ${className}`} onClick={(e) => { e.stopPropagation(); setOpen({ start: lesson ? deck.indexOf(mine[0]) : 0 }) }} title={lesson ? `${mine.length} slide${mine.length === 1 ? '' : 's'} for ${lesson}` : `${deck.length} slides`}>
        <Art name="slides" className="cr-art" />{label}<small>{mine.length}</small>
      </button>
      <AnimatePresence>{open && <SlideDeck slides={lesson ? mine : deck} start={0} title={`Unit ${unit}${lesson ? ` · ${lesson}` : ''}`} onClose={() => setOpen(null)} />}</AnimatePresence>
    </>
  )
}
