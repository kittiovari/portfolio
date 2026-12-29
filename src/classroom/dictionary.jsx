// Instant szótár: bármikor előhívható kis panel (a dokkból vagy a kivetítős eszközök sarkából).
// A könyv szólistáiból, a B1–B2 listából, a Teacher's Guide kiejtési jegyzeteiből és a rendhagyó igékből keres,
// angolul vagy magyarul; ha nincs a listákban, egy kattintással az Oxford Learner's Dictionaries oldalára visz.
import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Art } from './art.jsx'
import { useEscape } from './ui.jsx'
import { usePrep, say } from './prep.jsx'
import './dictionary.css'

const oxford = (w) => `https://www.oxfordlearnersdictionaries.com/search/english/?q=${encodeURIComponent(String(w).replace(/\(.*?\)/g, '').trim().toLowerCase())}`
const canSay = typeof window !== 'undefined' && 'speechSynthesis' in window
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\(.*?\)/g, '').trim()
const lsGet = (k, d) => { try { return localStorage.getItem(k) ?? d } catch { return d } }
const lsSet = (k, v) => { try { localStorage.setItem(k, v) } catch { /* */ } }

// minden kereshető tétel egy listában
function buildIndex(units, irregular, extra) {
  const out = []
  for (const u of units || []) {
    for (const w of [...u.words, ...(u.ext || [])]) out.push({ kind: 'word', key: w.w, ...w, n: u.n })
    for (const x of u.notes || []) if (x.t === 'pron' || x.t === 'idiom' || x.t === 'text') out.push({ kind: 'note', key: x.w, w: x.w, ipa: x.ipa, d: x.en, hu: x.hu, l: x.l, n: u.n, c: x.t === 'idiom' ? 'idiom' : x.t === 'pron' ? 'say it right' : '' })
  }
  for (const v of irregular || []) out.push({ kind: 'verb', key: v.v, w: v.v, hu: v.hu, forms: [v.v, v.ps, v.pp], c: 'irregular verb', book: true })
  for (const v of extra || []) out.push({ kind: 'verb', key: v.v, w: v.v, hu: v.hu, forms: [v.v, v.ps, v.pp], c: 'irregular verb' })
  return out
}
function score(x, s) {
  const en = norm(x.key); const hu = norm(x.hu); const forms = (x.forms || []).map(norm).join(' / ')
  if (en === s) return 0
  if (forms.split(/\s*\/\s*/).includes(s)) return 1
  if (en.startsWith(s)) return 2
  if (hu.split(/,\s*/).some((h) => h === s)) return 3
  if (new RegExp(`\\b${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(en)) return 4
  if (hu.includes(s)) return 5
  if (en.includes(s) || forms.includes(s)) return 6
  return -1
}

function Example({ e }) {
  const parts = String(e).split(/(\[[^\]]+\])/)
  return <p className="cr-dict__ex">{parts.map((p, i) => (p.startsWith('[') ? <mark key={i}>{p.slice(1, -1)}</mark> : p))}</p>
}

function Card({ x, hu, onHu }) {
  return (
    <motion.article className="cr-dict__card" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} key={x.kind + x.key + x.l}>
      <div className="cr-dict__head">
        <h3>{x.w}</h3>
        {canSay && <button type="button" className="cr-dict__say" onClick={() => say(x.w)} aria-label={`Say “${x.w}”`} title="Hear it (British English)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5V5.5L7.5 9.5z" fill="currentColor" /><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg></button>}
      </div>
      <div className="cr-dict__meta">
        {x.ipa && <span className="cr-dict__ipa">{x.ipa}</span>}
        {x.c && <span className="cr-dict__pill">{x.c}</span>}
        {x.lv && <span className="cr-dict__pill is-lv">{x.lv}</span>}
        {x.l && <span className="cr-dict__pill">Unit {x.n} · {x.l}</span>}
        {x.book && <span className="cr-dict__pill">Student’s Book p.148</span>}
      </div>
      {x.forms && <p className="cr-dict__forms">{x.forms.map((f, i) => <span key={i}><small>{['base', 'past simple', 'past participle'][i]}</small><b>{f}</b></span>)}</p>}
      {x.d && <p className="cr-dict__def">{x.d}</p>}
      {x.e && <Example e={x.e} />}
      {x.hu && (hu ? <p className="cr-dict__hu" onClick={onHu} title="Hide the Hungarian">🇭🇺 {x.hu}</p> : <button type="button" className="cr-dict__hubtn" onClick={onHu}>Show Hungarian</button>)}
      <a className="cr-dict__ox" href={oxford(x.w)} target="_blank" rel="noreferrer">More in the Oxford Learner’s Dictionaries ↗</a>
    </motion.article>
  )
}

export function Dictionary({ onClose }) {
  const [units, err, irregular, extra] = usePrep()
  const index = useMemo(() => buildIndex(units, irregular, extra), [units, irregular, extra])
  const [q, setQ] = useState('')
  const [pick, setPick] = useState(0)
  const [hu, setHu] = useState(() => lsGet('cr-dict-hu', '0') === '1')
  const toggleHu = () => setHu((h) => { lsSet('cr-dict-hu', h ? '0' : '1'); return !h })
  const inp = useRef(null)
  useEscape(onClose)
  useEffect(() => { inp.current?.focus() }, [])
  const s = norm(q)
  const hits = useMemo(() => {
    if (s.length < 2) return []
    const seen = new Set()
    return index.map((x) => [score(x, s), x]).filter(([r]) => r >= 0).sort((a, b) => a[0] - b[0] || a[1].key.length - b[1].key.length)
      .map(([, x]) => x).filter((x) => { const k = x.kind + norm(x.key); if (seen.has(k)) return false; seen.add(k); return true }).slice(0, 8)
  }, [index, s])
  useEffect(() => { setPick(0) }, [s])
  const cur = hits[pick]
  return (
    <motion.div className="cr-dict" role="dialog" aria-label="Dictionary" initial={{ opacity: 0, y: -12, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -12, scale: 0.97 }}
      onKeyDown={(e) => { if (e.key !== 'Escape') e.stopPropagation() }} onKeyUp={(e) => e.stopPropagation()}>
      <header className="cr-dict__top">
        <span className="cr-dict__art"><Art name="vocabulary" className="cr-art" /></span>
        <b>Dictionary</b>
        <button type="button" className="cr-dict__x" onClick={onClose} aria-label="Close">×</button>
      </header>
      <form className="cr-dict__search" onSubmit={(e) => { e.preventDefault(); if (!cur && s.length >= 2) window.open(oxford(q), '_blank', 'noreferrer') }}>
        <input ref={inp} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a word – English or Hungarian"
          onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setPick((p) => Math.min(p + 1, hits.length - 1)) } if (e.key === 'ArrowUp') { e.preventDefault(); setPick((p) => Math.max(p - 1, 0)) } }} aria-label="Look up a word" />
      </form>
      {err && <p className="cr-dict__msg">{err}</p>}
      {!units && !err && <p className="cr-dict__msg">Loading the word lists…</p>}
      {hits.length > 1 && (
        <div className="cr-dict__hits">
          {hits.map((x, i) => <button key={i} type="button" className={i === pick ? 'is-on' : ''} onClick={() => setPick(i)}>{x.w}{x.kind === 'verb' && <small>verb</small>}{x.lv && <small>B1–B2</small>}</button>)}
        </div>
      )}
      {cur && <Card x={cur} hu={hu} onHu={toggleHu} />}
      {units && s.length >= 2 && !hits.length && (
        <div className="cr-dict__none">
          <p><b>“{q.trim()}”</b> is not in our word lists.</p>
          <div>
            {canSay && <button type="button" className="cr-dict__ghost" onClick={() => say(q)}>Hear it</button>}
            <a className="cr-dict__go" href={oxford(q)} target="_blank" rel="noreferrer">Look it up in Oxford ↗</a>
          </div>
        </div>
      )}
      {s.length < 2 && units && <p className="cr-dict__msg">{index.length} words and phrases from the book, the B1–B2 list and the irregular verbs.</p>}
    </motion.div>
  )
}

// a kivetítős eszközök sarka: kis szótár- és ★ gomb, mindkettő csak kérésre nyílik
export function DictCorner() {
  const [open, setOpen] = useState(false)
  return (
    <div className="cr-dictcorner">
      <button type="button" className="cr-dictbtn" onClick={() => setOpen((o) => !o)} aria-expanded={open} title="Dictionary">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5zM5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /><path d="M9 7.5h6M9 11h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
      </button>
      <AnimatePresence>{open && <Dictionary onClose={() => setOpen(false)} />}</AnimatePresence>
    </div>
  )
}
