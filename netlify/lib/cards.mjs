// Gyakorlókártyák (előlap → hátlap) a meglévő tananyagból – semmi új tartalom, csak átrendezés.
// kind: teach (tanári helyzetkártyák a Prep runból) · words · grammar · quiz (Jeopardy) · culture · idioms
// Csak tanári munkamenetben érhető el (a /api/curriculum ellenőrzi).
import { BOOK_DATA } from './bookdata.mjs'
import { PREP_RUN } from './preprun.mjs'
import { IDIOMS } from './idioms.mjs'
import { UNIT_SLIDES } from './unitslides.mjs'
import { READING_PACK } from './readingpack.mjs'

const TEACH = { aim: 'Lesson aim', ccq: 'Concept check', error: 'Learner error', icq: 'Instruction check', explain: 'Explain it simply' }
const unitOf = (l) => Number(String(l || '').split('.')[0]) || null

// a feleletválasztós megfogalmazásból helyzetkártya: ask = rövid feladat, front = maga a helyzet
function situation(x) {
  let q = String(x.q || '').trim()
  if (x.game === 'icq') return { ask: 'Your ICQs?', front: q.replace(/\s*Which ICQ is best\??\s*$/i, '').replace(/^Instruction:\s*/i, '').trim() }
  if (x.game === 'ccq') {
    q = q.replace(/[:,.]?\s*(choose|pick) the best.*$/i, '').replace(/[:\s]+$/, '')
    const m = q.match(/^CCQ for (.+)$/i)
    return m ? { ask: 'Your CCQs?', front: m[1] } : { ask: 'Your CCQs?', front: q }
  }
  if (x.game === 'aim') { const m = q.match(/^Which is the best aim for (.+?)\??$/i); return m ? { ask: 'Say the lesson aim in one sentence', front: m[1] } : { ask: 'Lesson aim', front: q } }
  if (x.game === 'error') return { ask: 'A student says – how do you fix it?', front: q.replace(/^Spot and fix:\s*/i, '') }
  return { ask: 'Explain it simply', front: q }
}

const TF = { T: 'True', F: 'False', NG: 'Not given' }

let all = null
export function practiceCards() {
  if (all) return all
  const out = []
  for (const x of PREP_RUN) {
    if (!x.q || !x.ok) continue
    out.push({ id: `t:${x.l}:${x.game}:${out.length}`, kind: 'teach', unit: unitOf(x.l), l: x.l, tag: TEACH[x.game] || x.game, ...situation(x), back: x.ok, note: x.fb || '' })
  }
  for (const [n, b] of Object.entries(BOOK_DATA)) {
    const u = Number(n)
    for (const w of b.words || []) {
      if (!w.w) continue
      out.push({ id: `w:${u}:${w.w}`, kind: 'words', unit: u, l: w.l || '', tag: w.c || 'word', front: w.w, back: w.hu || w.d || '', note: [w.d, w.e ? w.e.replace(/[[\]]/g, '') : ''].filter(Boolean).join('\n') })
    }
    for (const g of b.grammar || []) {
      if (!g.ok || !g.bad) continue
      out.push({ id: `g:${u}:${g.bad}`, kind: 'grammar', unit: u, l: g.l || '', tag: g.pt || 'Grammar', ask: "What's wrong?", front: g.bad, back: g.ok, note: '' })
    }
    for (const j of b.jeopardy || []) {
      if (!j.q || !j.a) continue
      out.push({ id: `q:${u}:${j.cat}:${j.pts}`, kind: 'quiz', unit: u, l: '', tag: j.cat, front: j.q, back: j.a, note: '' })
    }
  }
  for (const s of UNIT_SLIDES) {
    if (s.type !== 'did-you-know' || !s.body?.length) continue
    const title = String(s.title || '').replace(/^Did you know\?\s*/i, '')
    out.push({ id: `c:${s.unit}:${s.order}`, kind: 'culture', unit: s.unit, l: s.lesson || '', tag: 'Did you know?', ask: 'What do you know about this?', front: title, back: s.body.join('\n'), note: s.hu || '' })
  }
  for (const r of READING_PACK) {
    (r.tf || []).forEach((t, k) => {
      if (!t.s || !TF[t.a]) return
      out.push({ id: `r:${r.id}:${k}`, kind: 'culture', unit: r.unit, l: '', tag: r.title, ask: 'True, false or not given?', front: t.s, back: TF[t.a], note: `From the reading “${r.title}”` })
    })
  }
  for (const i of IDIOMS) {
    if (!i.expression || !i.meaning) continue
    out.push({ id: `i:${i.id}`, kind: 'idioms', unit: i.unit, l: '', tag: i.level || 'Idiom', front: i.expression, back: i.meaning, note: [i.hu, i.example].filter(Boolean).join('\n') })
  }
  all = out
  return out
}
