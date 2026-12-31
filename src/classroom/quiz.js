import { srcWords } from './wordsource.js'
import { diff } from './textdiff.js'

/*
  Quiz builder – szódolgozat / nyelvtani röpdolgozat a kivetítőre (a diákok papírra írnak), opcionálisan A/B két oszlopban.
  A rendszer keveri a feladattípusokat; egy típus csak akkor kerül bele, ha legalább 3 tétel elérhető belőle.
    hu2en, en2hu, def2w (angol definíció → szó), gap (mondatkiegészítés szódobozzal)  – Vocabulary quiz
    fix (hibajavítás), choose (a helyes alak), irr (rendhagyó igék, a Student's Book listája) – Grammar quick test
  Pontot nem vezet az oldal; a szárny-beváltás track-eseményként kerül be (slot 'wu').
*/
export const MIN_ITEMS = 3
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
  // szóforrás: alapból csak a könyv; a B1–B2 kiegészítő szavak csak bekapcsolva kerülnek be
  const words = units.filter(on).flatMap((u) => srcWords(u.words, u.ext, sel.src || 'book').filter((w) => lessonOn(w.l) && (sel.booster || !w.x) && (!sel.set || w.set === sel.set)))
  const grammar = units.filter(on).flatMap((u) => u.grammar.filter((g) => lessonOn(g.l) && !(sel.offPts || []).includes(g.pt)))
  const allGrammar = units.flatMap((u) => u.grammar)
  return {
    hu2en: words.map((w) => ({ q: w.hu, a: clean(w.w), k: w.w })),
    en2hu: words.map((w) => ({ q: clean(w.w), a: w.hu, k: w.w })),
    def2w: words.filter((w) => w.d).map((w) => ({ q: w.d, a: clean(w.w), k: w.w })),
    gap: gapsFor(words, allGrammar).map((x) => ({ q: x.s, a: x.a, box: x.w, k: x.w + x.s })),
    fix: grammar.map((g) => ({ q: g.bad, a: g.ok, k: g.ok })),
    choose: grammar.map((g) => ({ ...choiceOf(g), k: g.ok })).filter((x) => x.a),
    irr: (sel.irr ? irregular : []).map((v) => ({ q: v.v, hu: v.hu, a: `${v.ps} – ${v.pp}`, k: v.v })),
  }
}

// a tételszám elosztása a használható típusok között (körbe), majd A és (kérésre) B változat, lehetőleg eltérő tételekkel
export function mixQuiz(pool, group, n, withB) {
  const types = TYPES.filter((t) => t.group === group && (pool[t.id] || []).length >= MIN_ITEMS)
  if (!types.length) return null
  const want = Object.fromEntries(types.map((t) => [t.id, 0]))
  let left = n
  for (let guard = 0; left > 0 && guard < 200; guard++) {
    for (const t of types) {
      if (left > 0 && want[t.id] < pool[t.id].length) { want[t.id] += 1; left -= 1 }
    }
    if (types.every((t) => want[t.id] >= pool[t.id].length)) break
  }
  // egy változaton belül ugyanaz a mondat / szó ne szerepeljen két feladattípusban
  const A = {}, B = {}
  const inA = new Set(), inB = new Set()
  for (const t of types) {
    const k = want[t.id]
    if (!k) continue
    const all = shuffle(pool[t.id].filter((x) => !inA.has(x.k)))
    A[t.id] = all.slice(0, k)
    A[t.id].forEach((x) => inA.add(x.k))
    if (withB) {
      const rest = shuffle(pool[t.id].filter((x) => !inA.has(x.k) && !inB.has(x.k)))
      const fill = shuffle(pool[t.id].filter((x) => !inB.has(x.k) && !rest.includes(x)))
      B[t.id] = [...rest, ...fill].slice(0, k)
      B[t.id].forEach((x) => inB.add(x.k))
    }
  }
  return withB ? { A, B } : { A }
}

// Ponthatárok (a házirend témazáró-táblázata; a szódolgozatra is ez érvényes). A százalék egészre LEFELÉ kerekítve.
// Átírható: { grade, min } – min: az a legkisebb százalék, amitől a jegy jár.
export const GRADE_BANDS = [
  { grade: 1, min: 0, name: 'elégtelen', color: '#E8574A' },
  { grade: 2, min: 41, name: 'elégséges', color: '#F08A3C' },
  { grade: 3, min: 55, name: 'közepes', color: '#F2C230', ink: '#2B2F4A' },
  { grade: 4, min: 75, name: 'jó', color: '#7CC36B' },
  { grade: 5, min: 90, name: 'jeles', color: '#2E9A5B' },
]
export const QUIZ_WEIGHT = 50 // a szódolgozat jegyének súlya a naplóban (%)
export const pctOf = (pts, max) => (max > 0 ? Math.floor((pts * 100) / max) : 0)
export const gradeOf = (pts, max) => [...GRADE_BANDS].reverse().find((b) => pctOf(pts, max) >= b.min)?.grade ?? 1
// sávonként a pontintervallum: [{ grade, color, from, to }] – üres sáv kimarad
export function bandsFor(max) {
  return GRADE_BANDS.map((b) => {
    const pts = Array.from({ length: max + 1 }, (_, p) => p).filter((p) => gradeOf(p, max) === b.grade)
    return pts.length ? { ...b, from: pts[0], to: pts[pts.length - 1] } : null
  }).filter(Boolean)
}
