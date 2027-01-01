import { Sheet } from './ui.jsx'
import { Art } from './art.jsx'
import { gameArt } from './games.jsx'
import './answers.css'

// A tervkártyára rögzített játék tartalma a megoldásokkal – óra előtt átnézhető. Nem játékonként külön
// kódolt: a mentett állapotban megkeresi a tartalmas listákat (kérdés–válasz, hibás–javított mondat,
// szó–jelentés, ige–alakok, mondatok, témák), és ezeket mutatja, a játékbeli sorrendben.

const s = (v) => (v == null ? '' : String(v))
const clean = (t) => s(t).replace(/\[|\]/g, '')
// egy elem → { q, a, note } – ha nem ismerős szerkezet, null
function row(x, key) {
  if (typeof x === 'string') return x.trim().length > 1 && !/^[0-9a-f]{8,}$/.test(x) ? { q: x } : null // (diákazonosítók nem)
  if (!x || typeof x !== 'object' || Array.isArray(x)) return null
  if (x.g && typeof x.g === 'object') {
    // nyelvtani mondatpár: a játék a hibásat vagy a helyeset mutatja (wrong) – a lapon mindkettő
    const r = row(x.g, key)
    if (r && x.wrong != null) return { q: x.wrong ? s(x.g.bad) : s(x.g.ok), a: x.wrong ? `✗ → ${s(x.g.ok)}` : '✓ correct', note: s(x.g.pt || '') }
    return r
  }
  if (x.w && x.up != null) return { q: s(x.w) }
  if (x.odd && x.why) return { q: (x.words || []).join(' · '), a: s(x.odd), note: s(x.why) }
  if (x.w && Array.isArray(x.ban)) return { q: s(x.w), a: `Don’t say: ${x.ban.join(', ')}`, note: s(x.d || '') }
  if (x.q && x.a != null) return { q: s(x.q), a: s(x.a), note: x.cat ? `${x.cat}${x.pts ? ` · ${x.pts}` : ''}` : '' }
  if (x.bad && x.ok) return key === 'race' ? { q: s(x.ok), note: s(x.pt || '') } : { q: s(x.bad), a: s(x.ok), note: s(x.pt || x.why || x.rule || '') }
  if (x.v && (x.ps || x.pp)) return { q: s(x.v), a: [x.ps, x.pp].filter(Boolean).join(' · '), note: s(x.hu || '') }
  if (x.w) return { q: s(x.w), a: key === 'stress' && x.s ? `${x.s} · ${s(x.d || '')}` : s(x.d || x.hu || ''), note: [x.d && x.hu ? x.hu : '', x.e ? clean(x.e) : ''].filter(Boolean).join(' · ') }
  if (x.s && (x.a != null || x.tf != null || x.ok != null)) return { q: s(x.s), a: s(x.a ?? x.tf ?? x.ok) }
  if (x.text || x.t) return { q: s(x.title || ''), a: '', note: s(x.text || x.t) }
  if (x.title || x.name) return { q: s(x.title || x.name), a: s(x.answer || '') }
  return null
}
// a mentett állapot tartalmas listái (a haladást – számok, pontok, flagek – kihagyja)
function lists(state, tool) {
  const out = []
  const kind = tool === 'text' ? state.__mode : ''
  const seen = new Set()
  const walk = (v, key, depth) => {
    if (depth > 4 || v == null || typeof v !== 'object' || seen.has(v)) return
    seen.add(v)
    if (Array.isArray(v)) {
      const rows = v.map((x) => row(x, kind)).filter(Boolean)
      if (rows.length >= (typeof v[0] === 'object' ? 1 : 2) && rows.length >= v.length * 0.6) { out.push({ key, rows }); return }
      v.forEach((x, i) => walk(x, `${key}.${i}`, depth + 1))
      return
    }
    // egy szöveg (pl. Dictogloss): a teljes szöveg maga a megoldás
    if (typeof v.text === 'string' && v.text.length > 40) { out.push({ key: 'text', rows: [{ q: s(v.title || 'Text'), note: v.text }] }); return }
    for (const [k, x] of Object.entries(v)) walk(x, k, depth + 1)
  }
  walk(state, '', 0)
  if (typeof state.topic === 'string' && state.topic) out.unshift({ key: 'topics', rows: [{ q: state.topic, note: s(state.lcat || '') }] })
  // ugyanaz a lista kétszer (pl. a pakli és a még hátralévő rész): a hosszabbik marad
  return out.filter((l, i) => !out.some((m, j) => j !== i && m.rows.length > l.rows.length && l.rows.every((r) => m.rows.some((q) => q.q === r.q))))
}
const NAMES = { deck: 'In order', words: 'Words', tryWords: 'Words to use', links: 'Linking words', qs: 'Board', text: 'Text', topics: 'Topic' }

const read = (g) => lists({ ...g.state, __mode: g.mode }, g.tool)
export const hasAnswers = (game) => Boolean(game?.state) && read(game).length > 0

export function AnswersSheet({ item, onClose }) {
  const g = item.game
  const ls = read(g)
  return (
    <Sheet title={`Answers · ${g.label}`} color="#7A9A5B" icon={<span className="cr-herotile"><Art name={gameArt(g.tool, g.mode)} className="cr-art" /></span>} onClose={onClose} wide side className="cr-ans">
      <p className="cr-ans__sub">{item.aim || g.label} · exactly what the game shows when you open it from this card{g.fixed ? '' : ' (as saved)'}</p>
      {ls.map((l, k) => (
        <section key={k} className="cr-ans__list">
          {ls.length > 1 && <h4>{NAMES[l.key.split('.').pop()] || 'List'} · {l.rows.length}</h4>}
          <ol>
            {l.rows.map((r, i) => (
              <li key={i}>
                <span className="cr-ans__q">{r.q}</span>
                {r.a && <span className="cr-ans__a">{r.a}</span>}
                {r.note && <small>{r.note}</small>}
              </li>
            ))}
          </ol>
        </section>
      ))}
      <button type="button" className="cr-btn cr-btn--sm" onClick={() => window.print()}>Print</button>
    </Sheet>
  )
}
