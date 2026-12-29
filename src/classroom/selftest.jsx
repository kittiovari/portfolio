import { useMemo, useState } from 'react'
import { Art } from './art.jsx'

// Önismereti kvízek (29_self_tests_*). Az eredmény CSAK a diák gépén marad (localStorage) – a tanár nem látja, nem mentjük el.
const KEY = (id) => `cr-selftest-${id}`
const load = (id) => { try { return JSON.parse(localStorage.getItem(KEY(id)) || 'null') } catch { return null } }
const save = (id, v) => { try { if (v) localStorage.setItem(KEY(id), JSON.stringify(v)); else localStorage.removeItem(KEY(id)) } catch { /* */ } }

export const isResearch = (t) => /^validated/i.test(t.kind || '')
const band = (b) => { const m = String(b).match(/(\d+)\s*[–-]\s*(\d+)/); return m ? [Number(m[1]), Number(m[2])] : null }
const SCALE_NAMES = { E: 'Extraversion', A: 'Agreeableness', C: 'Conscientiousness', ES: 'Emotional stability', I: 'Imagination' }
const COLOURS = { red: '#F28B82', yellow: '#FFD25A', green: '#8FD3A8', blue: '#8FB8E8', lark: '#FFD25A', hummingbird: '#8FD3A8', owl: '#B9A4E8' }

// a „choose” tételek kulcsa: „A=red | B=yellow …” vagy „A=1 | B=3 …”
const keyMap = (k) => Object.fromEntries(String(k).split('|').map((p) => p.split('=').map((x) => x.trim())).filter((p) => p.length === 2))

export function scoreTest(t, ans) {
  if (t.id === 'mini_ipip' || t.items.every((x) => x.fmt === 'scale' && x.key.length <= 2 && !/=/.test(x.key))) {
    const sums = {}
    for (const it of t.items) { const a = ans[it.n]; if (a == null) continue; sums[it.key] = (sums[it.key] || 0) + (it.rev ? 6 - a : a) }
    if (t.id === 'mini_ipip') return { kind: 'scales', sums }
    const top = Object.entries(sums).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k]) => k)
    return { kind: 'top', keys: top, sums }
  }
  const counts = {}; let total = 0
  for (const it of t.items) {
    const v = keyMap(it.key)[ans[it.n]]
    if (v == null) continue
    if (/^\d+$/.test(v)) total += Number(v); else counts[v] = (counts[v] || 0) + 1
  }
  if (Object.keys(counts).length) { const max = Math.max(...Object.values(counts)); return { kind: 'top', keys: Object.keys(counts).filter((k) => counts[k] === max), counts } }
  return { kind: 'total', total }
}

function Result({ t, res }) {
  if (res.kind === 'scales') {
    return (
      <div className="cr-st__scales">
        {Object.keys(SCALE_NAMES).map((k) => {
          const v = res.sums[k] || 0
          const r = t.results.find((x) => x.key === k && band(x.band) && v >= band(x.band)[0] && v <= band(x.band)[1])
          return (
            <div key={k} className="cr-st__scale">
              <div className="cr-st__scalehead"><b>{SCALE_NAMES[k]}</b><span>{v} / 20</span></div>
              <div className="cr-st__track"><span className="cr-st__fill" style={{ width: `${((v - 4) / 16) * 100}%` }} /><i style={{ left: `${((v - 4) / 16) * 100}%` }} /></div>
              <div className="cr-st__ends"><small>lower</small><small>in the middle</small><small>higher</small></div>
              {r && <p>{r.text} <Hu text={r.hu} /></p>}
            </div>
          )
        })}
      </div>
    )
  }
  if (res.kind === 'top') {
    return (
      <div className="cr-st__tops">
        {res.keys.map((k) => { const r = t.results.find((x) => x.key === k); return r && (
          <div key={k} className="cr-st__top" style={{ '--tc': COLOURS[k] || '#F4F1FA' }}>
            <b>{r.title}</b><p>{r.text}</p><Hu text={r.hu} />
          </div>
        ) })}
        {res.keys.length > 1 && t.id !== 'job_interests' && <p className="cr-muted">You have two equal answers – you are a bit of both!</p>}
      </div>
    )
  }
  const r = t.results.find((x) => band(x.band) && res.total >= band(x.band)[0] && res.total <= band(x.band)[1])
  return <div className="cr-st__tops">{r && <div className="cr-st__top" style={{ '--tc': '#DDF2EA' }}><b>{r.title} <small>· {res.total} points</small></b><p>{r.text}</p><Hu text={r.hu} /></div>}</div>
}

// „Hungarian support”: koppintásra jelenik meg
export function Hu({ text }) {
  const [on, setOn] = useState(false)
  if (!text) return null
  return on ? <span className="cr-hu is-on" onClick={() => setOn(false)}>{text}</span> : <button type="button" className="cr-hu" onClick={() => setOn(true)} title="Hungarian">HU</button>
}

export function SelfTest({ test: t, keep = true }) {
  const saved = useMemo(() => (keep ? load(t.id) : null), [t.id, keep])
  const [ans, setAns] = useState(saved?.ans || {})
  const [done, setDone] = useState(!!saved?.done)
  const set = (n, v) => { const a = { ...ans, [n]: v }; setAns(a); if (keep) save(t.id, { ans: a, done: false }) }
  const all = t.items.every((it) => ans[it.n] != null)
  const res = done ? scoreTest(t, ans) : null
  return (
    <div className="cr-st">
      <header className="cr-st__head">
        <span className="cr-st__tile"><Art name="reflection" className="cr-art" /></span>
        <div>
          <span className={`cr-st__kind${isResearch(t) ? ' is-research' : ''}`}>{isResearch(t) ? 'Research-based' : 'For fun – not a scientific test'}</span>
          <h3>{t.title}</h3>
          <p className="cr-muted">Your answers and results stay on this device. Nobody else sees them.</p>
        </div>
      </header>
      {!done && (
        <ol className="cr-st__items">
          {t.items.map((it) => (
            <li key={it.n} className={ans[it.n] != null ? 'is-done' : ''}>
              <p><b>{it.q}</b> <Hu text={it.hu} /></p>
              {it.fmt === 'scale' ? (
                <div className="cr-st__five">
                  {[1, 2, 3, 4, 5].map((v) => <button key={v} type="button" className={ans[it.n] === v ? 'is-on' : ''} onClick={() => set(it.n, v)} aria-label={it.opts[v - 1] || String(v)}>{v}</button>)}
                  <small>1 = not like me at all · 5 = very like me</small>
                </div>
              ) : (
                <div className="cr-st__opts">{it.opts.map((o) => <button key={o.k} type="button" className={ans[it.n] === o.k ? 'is-on' : ''} onClick={() => set(it.n, o.k)}><i>{o.k}</i>{o.t}</button>)}</div>
              )}
            </li>
          ))}
        </ol>
      )}
      {!done && <button type="button" className="cr-st__go" disabled={!all} onClick={() => { setDone(true); if (keep) save(t.id, { ans, done: true }) }}>{all ? 'See my result' : `${t.items.filter((it) => ans[it.n] != null).length} / ${t.items.length} answered`}</button>}
      {done && (
        <>
          <Result t={t} res={res} />
          <button type="button" className="cr-st__retake" onClick={() => { setAns({}); setDone(false); if (keep) save(t.id, null) }}>Retake</button>
        </>
      )}
    </div>
  )
}
