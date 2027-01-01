import { useEffect, useMemo, useRef, useState } from 'react'
import { focusLabel, focusSkills } from './insight.jsx'
import { Sheet } from './ui.jsx'
import { Art } from './art.jsx'
import { tagOf, ORG_FORMS, getPlan, lessonTimeline, lessonLabel, newItem, withSkeleton } from './model.js'
import { unitOn } from './quizlet.js'
import { useBook } from './syllabus.jsx'
import { GAMES } from './games.jsx'
import './methodbank.css'

// Módszertár: warmer / filler / review / cooler ötletek az óratervhez, a lecke kódja (pl. 4.2) szerint rangsorolva.
// Az adat (methods.js) csak akkor töltődik be, amikor a tanár megnyitja.
let cache = null
function useMethods() {
  const [list, setList] = useState(cache)
  useEffect(() => {
    if (cache) return
    let alive = true
    import('./methods.js').then((m) => { cache = m.METHODS; if (alive) setList(cache) })
    return () => { alive = false }
  }, [])
  return list
}

export const METHOD_TYPES = [
  { id: 'warmer', label: 'Warmer' },
  { id: 'filler', label: 'Filler' },
  { id: 'review', label: 'Review' },
  { id: 'cooler', label: 'Cooler' },
]
const SKILL_OF = { Grammar: 'grammar', Vocabulary: 'vocabulary', Reading: 'reading', Listening: 'listening', Speaking: 'speaking', Writing: 'writing' }
// előkészület kell hozzá: nyomtatás, kézzel írt kártyák, Wordwall-készlet, lap a falon
export const needsPrep = (m) => Boolean(m.prn) || /handwritten|printed|sheet on the wall|wordwall|device per team/i.test(m.eq)

// a lecke kódja: az óraterv címéből, különben a tanmenetből
export const lessonCode = (doc, key) => {
  const code = (t) => String(t || '').match(/\b(\d{1,2}\.\d{1,2})\b/)?.[1] || ''
  return code(getPlan(doc, key)?.title) || doc.syllabus?.[key]?.secs?.[0] || code(doc.syllabus?.[key]?.t)
}

// a legutóbbi (legfeljebb 5) betervezett óra, ahol a módszer már szerepelt: { [id]: hány órával korábban }
function recentUse(doc, key, list) {
  const keys = lessonTimeline(doc).filter((k) => k < key && (doc.plans?.[k]?.items || []).length).slice(-5).reverse()
  const byName = new Map(list.map((m) => [m.n.toLowerCase(), m.id]))
  const out = {}
  keys.forEach((k, i) => {
    for (const it of doc.plans[k].items) {
      const id = it.mb || byName.get(String(it.aim || '').trim().toLowerCase())
      if (id && out[id] == null) out[id] = i + 1
    }
  })
  return out
}

// rangsor: a lecke kódjára szabott → a unit / a lecke sorszáma szerint illő → a lecke készsége → bármikor jó
export function rankMethods(list, { code = '', skill = '', used = {} }) {
  const [u, n] = code.split('.')
  const esc = (s) => s.replace('.', '\\.')
  return list.map((m) => {
    const f = m.fit
    let score = 0, why = ''
    if (code && new RegExp(`(^|[^\\d.])${esc(code)}(?![\\d])`).test(f)) { score += 6; why = `made for ${code}` }
    else if (u && new RegExp(`(^|[^\\d.])${u}\\.x\\b`).test(f)) { score += 3; why = `Unit ${u}` }
    else if (n && new RegExp(`\\bx\\.${n}\\b`).test(f)) { score += 3; why = `fits x.${n}` }
    else if (u && /spaced recall|previous unit/i.test(f)) { score += 1; why = 'spaced recall' }
    else if (/\bany\b|every unit|every lesson/i.test(f)) score += 1
    if (skill && m.tags.includes(skill)) { score += 2; if (!why) why = tagOf(skill)?.label.replace(' practice', '').toLowerCase() || '' }
    const ago = used[m.id]
    return { m, score: ago === 1 ? score - 100 : ago ? score - 2 : score, why, ago }
  }).sort((a, b) => b.score - a.score || a.m.min - b.m.min)
}

const ORG_LABEL = Object.fromEntries(ORG_FORMS.map((o) => [o.id, o.label]))
// azonnal játszható: a módszerhez van kész játék a Games menüben (a unit anyagából, előkészület nélkül)
const READY = {
  'correct-me': 'correct', 'anagrams': 'anagram', 'kim-s-game-projected': 'kim', 'backs-to-the-board-hot-seat': 'taboo',
  'notebook-bingo': 'bingo', 'jeopardy-on-the-board': 'jeopardy', '4-3-2-fluency': 'fluency', 'conversation-circles': 'circles',
  'dictogloss': 'dictogloss', 'sentence-race': 'race', 'sentence-auction': 'auction', 'stress-patterns-sort': 'stress',
  'chain-story-tense': 'chain', 'gapped-text-points-race': 'gaptext', 'charades': 'act', 'one-minute-please-topic-cards': 'volunteer', 'just-a-minute': 'volunteer',
  'don-t-say-it-taboo': 'tabu', 'board-swatting': 'swat', 'odd-one-out': 'odd', 'mini-whiteboard-quiz': 'quizdeck', 'snowball-quiz': 'quizdeck', 'board-snake-review': 'snake',
  'alphabet-mystery-word': 'q-alpha', 'word-from-the-last-unit': 'q-lastunit', 'brain-dump': 'q-braindump', 'catchphrase-screen': 'q-catch', 'gapped-title': 'q-gaptitle',
  'word-cloud-prediction': 'q-cloud', 'prediction-from-key-words': 'q-keywords', 'human-sentences': 'q-human',
}
export const readyGame = (m) => GAMES.find((g) => g.id === READY[m?.id]) || null
function ReadyBadge({ m }) {
  const g = readyGame(m)
  if (!g) return null
  return <span className="cr-mb__ready"><Art name={g.art} className="cr-art" />Ready to play · Games › {g.label}</span>
}
const MAX_MIN = [null, 5, 10, 15]

// a lépés mezői a kiválasztott módszerből (a warmer kártya saját címkéje megmarad)
export const itemFromMethod = (m, role) => ({
  aim: m.n, activity: m.how, minutes: m.min, org: m.org, equipment: m.eq === 'nothing' ? '' : m.eq, mb: m.id,
  tags: [...new Set([...(role === 'warmer' ? ['warmer'] : []), ...m.tags])],
})

// az oldalsáv megjegyzi a szűrőket, a lenyitott csoportokat és a görgetést (ugyanebben a munkamenetben)
const memo = { type: undefined, max: null, still: false, noPrep: false, ready: false, q: '', groups: {}, scroll: 0, key: '' }
const FIRST = 5

export function MethodBank({ doc, lessonKey, initialType = null, mode = 'add', onPick, onClose }) {
  const list = useMethods()
  const book = useBook()
  const code = lessonCode(doc, lessonKey)
  const sec = useMemo(() => book?.units?.flatMap((u) => u.sections || []).find((s) => s.code === code) || null, [book, code])
  const skill = SKILL_OF[sec?.skill] || ''
  const same = memo.key === `${lessonKey}|${mode}`
  const [type, setType] = useState(same && memo.type !== undefined ? memo.type : initialType)
  const [max, setMax] = useState(same ? memo.max : null)
  const [still, setStill] = useState(same ? memo.still : false)
  const [noPrep, setNoPrep] = useState(same ? memo.noPrep : false)
  const [ready, setReady] = useState(same ? memo.ready : false)
  const [q, setQ] = useState(same ? memo.q : '')
  const [open, setOpen] = useState(null)
  const [groups, setGroups] = useState(same ? memo.groups : {}) // csoport → 'open' | 'all' | 'closed'
  const [fOpen, setFOpen] = useState(false)
  const wrap = useRef(null)
  // állapot mentése, görgetés visszaállítása
  useEffect(() => { Object.assign(memo, { type, max, still, noPrep, ready, q, groups, key: `${lessonKey}|${mode}` }) }, [type, max, still, noPrep, ready, q, groups, lessonKey, mode])
  useEffect(() => {
    const el = wrap.current?.closest('.cr-sheet__body')
    if (!el) return undefined
    if (same && memo.scroll) requestAnimationFrame(() => { el.scrollTop = memo.scroll })
    const f = () => { memo.scroll = el.scrollTop }
    el.addEventListener('scroll', f, { passive: true })
    return () => el.removeEventListener('scroll', f)
  }, [list]) // eslint-disable-line react-hooks/exhaustive-deps
  const used = useMemo(() => (list ? recentUse(doc, lessonKey, list) : {}), [doc, lessonKey, list])
  const ranked = useMemo(() => {
    if (!list) return []
    const s = q.trim().toLowerCase()
    return rankMethods(list, { code, skill, used }).filter(({ m }) => (!type || m.type === type) && (!max || m.min <= max) && (!still || m.mv === 'low') && (!noPrep || !needsPrep(m)) && (!ready || READY[m.id])
      && (!s || `${m.n} ${m.fit} ${m.how}`.toLowerCase().includes(s)))
  }, [list, code, skill, used, type, max, still, noPrep, ready, q])
  // csoportok: elöl a leckéhez legjobban illők, utána típusonként
  const focus = useMemo(() => focusSkills(doc, lessonKey), [doc, lessonKey])
  const sections = useMemo(() => {
    // a csoport gyenge pontjai (feltöltött csoportteljesítmény alapján) – legelöl
    const foc = focus.length ? ranked.filter((r) => r.ago !== 1 && r.m.tags.some((t) => focus.includes(t))).slice(0, 8) : []
    const best = ranked.filter((r) => r.score >= 6 && r.ago !== 1 && !foc.includes(r))
    const rest = ranked.filter((r) => !best.includes(r) && !foc.includes(r))
    const out = []
    if (foc.length) out.push({ id: 'focus', label: `Class focus · ${focusLabel(focus)}`, items: foc, def: 'open' })
    if (best.length) out.push({ id: 'best', label: code ? `Made for ${code}` : 'Best fits', items: best, def: 'open' })
    if (type || q.trim()) { if (rest.length) out.push({ id: 'rest', label: best.length ? 'More ideas' : 'Ideas', items: rest, def: 'open' }) }
    else METHOD_TYPES.forEach((t) => { const it = rest.filter((r) => r.m.type === t.id); if (it.length) out.push({ id: t.id, label: `${t.label}s`, items: it, def: out.length ? 'closed' : 'open' }) })
    return out
  }, [ranked, code, type, q, focus])
  const unit = unitOn(doc, lessonKey.slice(0, 10))
  const title = `${type ? METHOD_TYPES.find((t) => t.id === type).label + 's' : 'Ideas'}${code ? ` for ${code}` : ''}`
  const extra = [max && { k: 'max', l: `≤ ${max} min`, off: () => setMax(null) }, still && { k: 'still', l: 'Seated', off: () => setStill(false) }, noPrep && { k: 'np', l: 'Nothing to prepare', off: () => setNoPrep(false) }, ready && { k: 'rd', l: '▶ Ready to play', off: () => setReady(false) }].filter(Boolean)

  const card = ({ m, why, ago, score }) => (
    <li key={m.id} className={`cr-mb__card ${ago === 1 ? 'is-recent' : ''} ${score >= 6 ? 'is-best' : ''}`}>
      <MethodPic m={m} />
      <div className="cr-mb__top">
        <b>{m.n}</b>
        {ago === 1 ? <em className="cr-mb__badge is-muted">used last lesson</em> : ago ? <em className="cr-mb__badge is-muted">{ago} lessons ago</em> : why && <em className={`cr-mb__badge ${score >= 6 ? 'is-best' : ''}`}>{why}</em>}
      </div>
      <ReadyBadge m={m} />
      <p className="cr-mb__how">{m.how}</p>
      <div className="cr-mb__meta">
        <span>{m.min}'</span>
        {!type && <span>{METHOD_TYPES.find((t) => t.id === m.type)?.label}</span>}
        {m.org && <span>{ORG_LABEL[m.org]}</span>}
        <span>{m.eq === 'nothing' ? 'Nothing needed' : m.eq[0].toUpperCase() + m.eq.slice(1)}</span>
        {m.mv !== 'low' && <span className="is-warn">Some movement</span>}
        {m.noise === 'high' && <span className="is-warn">Loud</span>}
        {m.tags.map((t) => <span key={t} className="cr-mb__tag" style={{ '--tg': tagOf(t)?.color }}>{tagOf(t)?.label.replace(' practice', '')}</span>)}
      </div>
      {open === m.id && (
        <div className="cr-mb__more">
          <p lang="hu">{m.hu}</p>
          <p className="cr-mb__fit"><b>Fits:</b> {m.fit}{m.src ? <> · <b>Source:</b> {m.src}</> : null}</p>
        </div>
      )}
      <div className="cr-mb__acts">
        <button type="button" className={`cr-btn cr-btn--sm ${score >= 6 && ago !== 1 ? 'cr-btn--primary' : ''}`} onClick={() => onPick(m)}>{mode === 'fill' ? 'Use for this warmer' : 'Add to the lesson'}</button>
        <button type="button" className="cr-link" aria-expanded={open === m.id} onClick={() => setOpen(open === m.id ? null : m.id)}>{open === m.id ? 'Less' : 'More'}</button>
      </div>
    </li>
  )

  return (
    <Sheet title={title} color="#E0915A" icon={<span className="cr-herotile"><Art name="brain" className="cr-art" /></span>} onClose={onClose} wide side className="cr-mb">
      <div ref={wrap} className="cr-mb__wrap">
        <p className="cr-mb__sub">
          {lessonLabel(lessonKey, undefined, doc)}{sec ? ` · ${sec.code} ${sec.skill} – ${sec.title}` : unit ? ` · ${unit.name}` : ''}
        </p>
        <div className="cr-mb__bar">
          <input className="cr-mb__q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search ideas…" aria-label="Search the method bank" />
          <div className="cr-mb__types" role="group" aria-label="Type">
            {METHOD_TYPES.map((t) => <button key={t.id} type="button" className={`cr-mb__f ${type === t.id ? 'is-on is-dark' : ''}`} aria-pressed={type === t.id} onClick={() => setType(type === t.id ? null : t.id)}>{t.label}</button>)}
          </div>
          <button type="button" className={`cr-mb__fbtn${extra.length ? ' is-on' : ''}`} aria-expanded={fOpen} onClick={() => setFOpen((o) => !o)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
            Filter{extra.length ? ` · ${extra.length}` : ''}
          </button>
        </div>
        {fOpen && (
          <div className="cr-mb__fpanel" role="group" aria-label="More filters">
            <span className="cr-mb__flbl">Time</span>
            {MAX_MIN.slice(1).map((n) => <button key={n} type="button" className={`cr-mb__f ${max === n ? 'is-on' : ''}`} aria-pressed={max === n} onClick={() => setMax(max === n ? null : n)}>≤ {n} min</button>)}
            <span className="cr-mb__flbl">Room</span>
            <button type="button" className={`cr-mb__f ${still ? 'is-on' : ''}`} aria-pressed={still} onClick={() => setStill(!still)}>Seated</button>
            <button type="button" className={`cr-mb__f ${noPrep ? 'is-on' : ''}`} aria-pressed={noPrep} onClick={() => setNoPrep(!noPrep)}>Nothing to prepare</button>
            <button type="button" className={`cr-mb__f ${ready ? 'is-on' : ''}`} aria-pressed={ready} onClick={() => setReady(!ready)}>▶ Ready to play</button>
          </div>
        )}
        {!fOpen && extra.length > 0 && (
          <div className="cr-mb__active">
            {extra.map((x) => <button key={x.k} type="button" className="cr-mb__chip" onClick={x.off} aria-label={`Remove filter ${x.l}`}>{x.l} <span aria-hidden>×</span></button>)}
          </div>
        )}
        {!list ? <p className="cr-hint">Loading…</p> : !ranked.length ? <p className="cr-hint">Nothing matches these filters.</p> : sections.map((g) => {
          const st = groups[g.id] || g.def
          const shown = st === 'closed' ? [] : st === 'all' ? g.items : g.items.slice(0, FIRST)
          return (
            <section key={g.id} className={`cr-mb__group${g.id === 'best' ? ' is-best' : ''}${g.id === 'focus' ? ' is-focus' : ''}`}>
              <button type="button" className="cr-mb__ghead" aria-expanded={st !== 'closed'} onClick={() => setGroups((x) => ({ ...x, [g.id]: st === 'closed' ? 'open' : 'closed' }))}>
                <span>{g.label}</span><small>{g.items.length}</small><i aria-hidden>{st === 'closed' ? '▸' : '▾'}</i>
              </button>
              {shown.length > 0 && <ul className="cr-mb__list">{shown.map(card)}</ul>}
              {st === 'open' && g.items.length > FIRST && (
                <button type="button" className="cr-mb__moreb" onClick={() => setGroups((x) => ({ ...x, [g.id]: 'all' }))}>Show {g.items.length - FIRST} more</button>
              )}
            </section>
          )
        })}
      </div>
    </Sheet>
  )
}

// a módszer illusztrációja (public/methods/<id>.svg); ha még nincs megrajzolva, nem jelenik meg semmi
export function MethodPic({ m }) {
  const [ok, setOk] = useState(true)
  if (!ok) return null
  return <img className="cr-mb__pic" src={`/methods/${m.id}.svg`} alt="" loading="lazy" draggable="false" onError={() => setOk(false)} />
}

// ── a módszer egy kártyája (a Prep lapról megnyitva) ──
export function MethodCard({ m, variant, onClose }) {
  return (
    <Sheet title={m.n} color="#E0915A" icon={<span className="cr-herotile"><Art name="brain" className="cr-art" /></span>} onClose={onClose} side className="cr-mb">
      {variant && <p className="cr-mb__sub">In this lesson: <b>{variant}</b></p>}
      <div className="cr-mb__card is-single">
        <MethodPic m={m} />
        <ReadyBadge m={m} />
        <p className="cr-mb__how">{m.how}</p>
        <p lang="hu" className="cr-mb__hu">{m.hu}</p>
        <div className="cr-mb__meta">
          <span>{m.min}'</span>
          <span>{METHOD_TYPES.find((t) => t.id === m.type)?.label}</span>
          {m.org && <span>{ORG_LABEL[m.org]}</span>}
          <span>{m.eq === 'nothing' ? 'Nothing needed' : m.eq[0].toUpperCase() + m.eq.slice(1)}</span>
          {m.mv !== 'low' && <span className="is-warn">Some movement</span>}
          {m.noise === 'high' && <span className="is-warn">Loud</span>}
          {m.tags.map((t) => <span key={t} className="cr-mb__tag" style={{ '--tg': tagOf(t)?.color }}>{tagOf(t)?.label.replace(' practice', '')}</span>)}
        </div>
        <p className="cr-mb__fit"><b>Fits:</b> {m.fit}{m.src ? <> · <b>Source:</b> {m.src}</> : null}</p>
      </div>
    </Sheet>
  )
}

// ── Prep lap: a lecke javasolt módszerei (Warmer / Main activity / End of lesson) ──
let lmCache = null
function useLessonMethods() {
  const [d, setD] = useState(lmCache)
  useEffect(() => {
    if (lmCache) return
    let alive = true
    import('./lessonmethods.js').then((x) => { lmCache = x.LESSON_METHODS; if (alive) setD(lmCache) })
    return () => { alive = false }
  }, [])
  return d
}
// „Stand up if… (you have to…)” → a „Stand up if…” kártya + a leckére szabott rész
export function matchMethod(list, text) {
  const s = text.trim().toLowerCase()
  const m = [...list].sort((a, b) => b.n.length - a.n.length).find((x) => s.startsWith(x.n.toLowerCase()))
  if (!m) return null
  const variant = text.trim().slice(m.n.length).trim().replace(/^[–-]\s*/, '').replace(/^\((.*)\)$/, '$1').trim()
  return { m, variant }
}
const ROWS = [['warmer', 'Warmer'], ['main', 'Main activity'], ['end', 'End of lesson']]

// a módszer beillesztése az óratervbe: warmer → a Warmer lépés; main → új lépés (a házi elé); end → az Overall evaluation elé
function insertMethod(d, key, slot, m, text) {
  const p = withSkeleton(getPlan(d, key))
  const its = [...p.items]
  const item = { ...newItem(), ...itemFromMethod(m, slot === 'warmer' ? 'warmer' : null), aim: text }
  const wi = its.findIndex((x) => x.role === 'warmer')
  if (slot === 'warmer' && wi >= 0) its[wi] = { ...its[wi], ...itemFromMethod(m, 'warmer'), aim: text }
  else if (slot === 'warmer') its.splice(Math.max(0, its.findIndex((x) => x.role === 'attendance') + 1), 0, item)
  else {
    const at = slot === 'end' ? its.findIndex((x) => x.role === 'reflection') : ['homework', 'reflection'].map((r) => its.findIndex((x) => x.role === r)).find((x) => x >= 0)
    its.splice(at >= 0 && at != null ? at : its.length, 0, item)
  }
  return { ...d, plans: { ...(d.plans || {}), [key]: { ...p, items: its } } }
}

export function LessonMethods({ doc, update, lessonKey, codes }) {
  const list = useMethods()
  const data = useLessonMethods()
  const [open, setOpen] = useState(null)
  const [added, setAdded] = useState({})
  const used = useMemo(() => (list ? recentUse(doc, lessonKey, list) : {}), [doc, lessonKey, list])
  if (!list || !data) return null
  const rows = codes.map((c) => [c, data[c]]).filter(([, x]) => x)
  if (!rows.length) return null
  const inPlan = new Set((getPlan(doc, lessonKey)?.items || []).map((it) => it.mb).filter(Boolean))
  return (
    <section className="cr-lm">
      {rows.map(([code, x]) => (
        <div key={code} className="cr-lm__box">
          <h4><span className="cr-lm__art"><Art name="brain" className="cr-art" /></span>Ideas for {code}<small>from the method bank</small></h4>
          {ROWS.map(([slot, label]) => (
            <div key={slot} className="cr-lm__row">
              <span className="cr-lm__lbl">{label}</span>
              <ul>
                {x[slot].map((text) => {
                  const hit = matchMethod(list, text)
                  if (!hit) return <li key={text}><span>{text}</span></li>
                  const { m, variant } = hit
                  const ago = used[m.id]
                  const k = `${slot}|${text}`
                  const done = added[k] || inPlan.has(m.id)
                  return (
                    <li key={text}>
                      <button type="button" className="cr-lm__name" onClick={() => setOpen({ m, variant })} title="Open the method card">{m.n}{variant && <small>{variant}</small>}</button>
                      {readyGame(m) && <span className="cr-mb__ready is-mini" title={`Games › ${readyGame(m).label}`}>▶ Ready to play</span>}
                      {ago && ago <= 2 && <em className="cr-lm__recent" title={ago === 1 ? 'Used in the last lesson' : 'Used two lessons ago'}>used recently</em>}
                      <button type="button" className={`cr-lm__add${done ? ' is-done' : ''}`} disabled={done}
                        onClick={() => { update((d) => insertMethod(d, lessonKey, slot, m, text)); setAdded((a) => ({ ...a, [k]: true })) }}>{done ? '✓ In the plan' : 'Add to plan'}</button>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
          {x.why && <p className="cr-lm__why" lang="hu">{x.why}</p>}
        </div>
      ))}
      {open && <MethodCard m={open.m} variant={open.variant} onClose={() => setOpen(null)} />}
    </section>
  )
}
