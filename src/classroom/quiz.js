import { diff } from './textdiff.js'

/*
  Quiz builder – szódolgozat / nyelvtani röpdolgozat A és B változatban.
  Feladattípusok (mindegyik tétel 1 pont, a rendhagyó igéknél ½ pont alakonként):
    hu2en  – magyar → angol           en2hu  – angol → magyar
    def2w  – angol definíció → szó (az „English definition” oszlopból: w.d)
    gap    – mondatkiegészítés szódobozzal (a mondatbank helyes mondataiból, amelyekben a szó szerepel)
    fix    – hibajavítás (a mondatbank hibás mondata)
    choose – a helyes alak kiválasztása (a hibás és a helyes változat eltérő része)
    irr    – rendhagyó igék: alapalak + jelentés → past simple, past participle
  Mentve: doc.results.tests[] = { id, name, date, kind: 'quiz', weight: 50, parts: [{ id: 'v'|'g', skill, max }], quiz: { types, A, B } }
  Pontok: doc.results.scores[sid][testId] = { v, g, var: 'A'|'B', wing: 1? }
*/
export const TYPES = [
  { id: 'hu2en', label: 'Hungarian → English', part: 'v', group: 'Vocabulary', title: 'Translate into English.' },
  { id: 'en2hu', label: 'English → Hungarian', part: 'v', group: 'Vocabulary', title: 'Translate into Hungarian.' },
  { id: 'def2w', label: 'Definition → word', part: 'v', group: 'Vocabulary', title: 'Write the word for each definition.' },
  { id: 'gap', label: 'Complete the sentences', part: 'v', group: 'Vocabulary', title: 'Complete the sentences with words from the box.' },
  { id: 'fix', label: 'Correct the mistakes', part: 'g', group: 'Grammar', title: 'Each sentence has a mistake. Write the correct sentence.' },
  { id: 'choose', label: 'Choose the correct form', part: 'g', group: 'Grammar', title: 'Circle the correct form.' },
  { id: 'irr', label: 'Irregular verbs', part: 'g', group: 'Grammar', title: 'Write the past simple and the past participle.' },
]
export const typeOf = (id) => TYPES.find((t) => t.id === id)

// ponthatárok (2-es, 3-as, 4-es, 5-ös alsó határa %-ban)
export const SCALES = [
  { id: 'house', label: 'House rules', cut: [40, 55, 70, 85] },
  { id: 'syllabus', label: 'Syllabus (unit tests)', cut: [41, 55, 75, 90] },
]
export const gradeOf = (pct, cut) => (pct >= cut[3] ? 5 : pct >= cut[2] ? 4 : pct >= cut[1] ? 3 : pct >= cut[0] ? 2 : 1)

const shuffle = (a) => [...a].sort(() => Math.random() - 0.5)
export const clean = (w) => String(w).replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s+/g, ' ').trim()
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// a helyes és a hibás mondat egyetlen eltérő része → „( X / Y )”; ha több helyen tér el, vagy az egyik oldal üres: nem használható
export function choiceOf(g) {
  const d = diff(g.bad, g.ok)
  const runs = []
  let cur = null
  d.forEach((t, k) => {
    if (t.t) { if (!cur) { cur = { at: k, del: [], add: [] }; runs.push(cur) } cur[t.t].push(t.w) } else cur = null
  })
  if (runs.length !== 1 || !runs[0].del.length || !runs[0].add.length) return null
  const r = runs[0]
  const before = d.slice(0, r.at).filter((t) => !t.t).map((t) => t.w)
  const after = d.slice(r.at + r.del.length + r.add.length).filter((t) => t.t !== 'del').map((t) => t.w)
  const right = r.add.join(' ')
  const opts = shuffle([right, r.del.join(' ')])
  return { before: before.join(' '), after: after.join(' '), opts, a: right }
}

// mondatkiegészítés: a szólista szava egy helyes mondatban (bármelyik unit mondatbankjából)
function gapsFor(words, allGrammar) {
  const out = []
  for (const w of words) {
    const base = clean(w.w).toLowerCase()
    if (base.length < 4) continue
    const re = new RegExp(`\\b${esc(base)}\\b`, 'i')
    const g = allGrammar.find((x) => re.test(x.ok))
    if (g) out.push({ w: base, s: g.ok.replace(re, '________'), a: g.ok.match(re)[0] })
  }
  return out
}

// a forrás a kiválasztott unitok és leckék anyaga
export function poolOf(units, sel, irregular = []) {
  const on = (u) => sel.units.includes(u.n)
  const lessonOn = (l) => !sel.off.includes(l)
  const words = units.filter(on).flatMap((u) => u.words.filter((w) => lessonOn(w.l) && (sel.booster || !w.x)))
  const grammar = units.filter(on).flatMap((u) => u.grammar.filter((g) => lessonOn(g.l)))
  const allGrammar = units.flatMap((u) => u.grammar)
  return {
    hu2en: words.map((w) => ({ q: w.hu, a: clean(w.w), k: w.w })),
    en2hu: words.map((w) => ({ q: clean(w.w), a: w.hu, k: w.w })),
    def2w: words.filter((w) => w.d).map((w) => ({ q: w.d, a: clean(w.w), k: w.w })),
    gap: gapsFor(words, allGrammar).map((x) => ({ q: x.s, a: x.a, box: x.w, k: x.w + x.s })),
    fix: grammar.map((g) => ({ q: g.bad, a: g.ok, k: g.ok })),
    choose: grammar.map((g) => ({ ...choiceOf(g), k: g.ok })).filter((x) => x.a),
    irr: irregular.map((v) => ({ q: v.v, hu: v.hu, a: `${v.ps} – ${v.pp}`, k: v.v })),
  }
}

// két változat: ugyanannyi tétel típusonként, lehetőleg eltérő tételekkel
export function buildVersions(pool, counts, withB = true) {
  const A = {}, B = {}
  for (const t of TYPES) {
    const n = counts[t.id] || 0
    if (!n) continue
    const all = shuffle(pool[t.id] || [])
    A[t.id] = all.slice(0, n)
    const rest = all.slice(n)
    if (withB) B[t.id] = rest.length >= n ? rest.slice(0, n) : [...rest, ...shuffle(A[t.id]).slice(0, n - rest.length)]
  }
  return withB ? { A, B } : { A }
}

export const maxOf = (version) => {
  const m = { v: 0, g: 0 }
  for (const [id, items] of Object.entries(version || {})) m[typeOf(id).part] += items.length
  return m
}
