// Quizlet-felelősök és dolgozatok – közös, tiszta logika (a kliens és a szerver is használja)
//   doc.quizlet = { url, per: 1–3 (fő/unit), units: { '<unit id>': { by: [diák-id-k], url: szókészlet linkje, at: feltöltés ideje } } }
//     – a felelőst unitonként jelöli ki a tanár (a unitok a Class settings → Units fülön, doc.units = [{ id, name, from, to }])
//     – régi, heti rendszerből maradt mezők (every, start, turns, lastSet) már nem használtak
//   doc.tests    = [{ id, date: 'YYYY-MM-DD', kind: TEST_KINDS id, title }]
//   doc.vocabQuiz = { mode: 'off' | 'every' | 'weekly', weekday: 1–5 }  – szódolgozat-rend

const z2 = (n) => String(n).padStart(2, '0')
const keyOf = (d) => `${d.getFullYear()}-${z2(d.getMonth() + 1)}-${z2(d.getDate())}`
const dateOf = (k) => { const [y, m, d] = String(k).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d, 12) }

// a hét hétfője (Europe/Budapest szerinti mai naphoz a hívó adja a dátumot)
export const mondayOf = (k) => { const d = dateOf(k); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return keyOf(d) }

// a unitok időrendben (a dátum nélküliek a végén)
export const unitsSorted = (doc) => [...(doc?.units || [])].sort((a, b) => ((a.from || '9') < (b.from || '9') ? -1 : (a.from || '9') > (b.from || '9') ? 1 : 0))
// az adott napon futó unit
export const unitOn = (doc, day) => {
  const d = String(day || '').slice(0, 10)
  return unitsSorted(doc).find((u) => u.from && u.from <= d && d <= unitEnd(doc, u)) || null
}
// a unit vége: a megadott záró nap; ha nincs, a következő unit kezdete előtti nap (az utolsó unit nyitott)
export function unitEnd(doc, u) {
  if (u?.to) return u.to
  const next = unitsSorted(doc).find((x) => x.id !== u.id && x.from && x.from > u.from)
  if (!next) return '9999-12-31'
  const t = new Date(`${next.from}T12:00`); t.setDate(t.getDate() - 1)
  return t.toISOString().slice(0, 10)
}
export const unitEntry = (doc, unitId) => doc?.quizlet?.units?.[unitId] || {}
export const helpersOf = (doc, unitId) => {
  const ids = new Set((doc?.students || []).map((s) => s.id))
  return (unitEntry(doc, unitId).by || []).filter((id) => ids.has(id))
}
export const helpersOn = (doc, day) => { const u = unitOn(doc, day); return u ? helpersOf(doc, u.id) : [] }
export const quizletOn = (doc) => Boolean(doc?.quizlet && (doc.quizlet.url || Object.values(doc.quizlet.units || {}).some((x) => x?.by?.length || x?.url)))
// a legújabb szókészlet: a mai napig elkezdett unitok közül az utolsó, amelyhez van link vagy feltöltés
export const newestSet = (doc, today) => {
  const u = unitsSorted(doc).filter((x) => x.from && x.from <= today && (unitEntry(doc, x.id).url || unitEntry(doc, x.id).at)).pop()
  return u ? { unit: u, ...unitEntry(doc, u.id) } : null
}

// hány unitban volt eddig felelős
export const turnCounts = (doc) => {
  const count = {}
  for (const x of Object.values(doc?.quizlet?.units || {})) for (const id of x?.by || []) count[id] = (count[id] || 0) + 1
  return count
}
// igazságos javaslat: akinek eddig a legkevesebb unitja volt (holtversenyben véletlenszerűen),
// a kizártak (pl. az előző unit felelősei) nélkül
export function suggestHelpers(doc, n, exclude = []) {
  const count = turnCounts(doc)
  const skip = new Set(exclude)
  const pool = (doc?.students || []).filter((s) => !skip.has(s.id)).map((s) => ({ id: s.id, c: count[s.id] || 0, r: Math.random() }))
  pool.sort((a, b) => a.c - b.c || a.r - b.r)
  return pool.slice(0, n).map((x) => x.id)
}

// ── Dolgozatok ──
// a 'test' id a régi általános „Test” – mostantól Unit test (a meglévő adatok így értelmesek maradnak)
export const TEST_KINDS = [
  { id: 'placement', label: 'Placement test' },
  { id: 'test', label: 'Unit test' },
  { id: 'vocab', label: 'Vocabulary quiz' },
  { id: 'grammar', label: 'Grammar test' },
  { id: 'writing', label: 'Writing' },
  { id: 'reading', label: 'Reading' },
  { id: 'speaking', label: 'Speaking' },
  { id: 'other', label: 'Other' },
]
export const testKindLabel = (k) => TEST_KINDS.find((x) => x.id === k)?.label || 'Test'
export const WEEKDAY_NAMES = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
// a dolgozat órája: az órarend szerint az adott nap órái (period: 0-tól számolt óra, time: kezdés)
const BELL_START = { normal: ['07:05', '07:50', '08:45', '09:40', '10:35', '11:40', '12:45', '13:35', '14:25', '15:15'], short: ['07:10', '07:50', '08:35', '09:20', '10:05', '10:50', '11:45', '12:40', '13:20', '14:00'] }
export function lessonsOnDay(doc, date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return []
  const wd = ((dateOf(date).getDay() + 6) % 7) + 1
  const bells = (doc?.shortDays || []).includes(date) ? BELL_START.short : BELL_START.normal
  return [...new Set((doc?.schedule || []).filter((x) => Number(x.day) === wd).map((x) => Number(x.period)))]
    .filter((p) => bells[p]).sort((a, b) => a - b).map((period) => ({ period, time: bells[period] }))
}
// a dolgozat órája: a tanár által választott (t.period), különben a nap első órája
export const testLesson = (doc, t) => { const l = lessonsOnDay(doc, t?.date); return l.find((x) => x.period === t?.period) || l[0] || null }
export const upcomingTests = (doc, today, limit = 8) => (doc?.tests || [])
  .filter((t) => /^\d{4}-\d{2}-\d{2}$/.test(t.date || '') && t.date >= today)
  .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
  .slice(0, limit)

// a következő szódolgozat a rend szerint – lessonKeys: az órák kulcsai (YYYY-MM-DD[@HH:MM]) időrendben
export function nextVocabQuiz(rule, lessonKeys, today) {
  if (!rule || rule.mode === 'off' || !rule.mode) return null
  const keys = (lessonKeys || []).filter((k) => k.slice(0, 10) >= today)
  if (rule.mode === 'every') return keys[0] || null
  const wd = Number(rule.weekday) || 1
  return keys.find((k) => ((dateOf(k).getDay() + 6) % 7) + 1 === wd) || null
}
// az adott óra dolgozatai (az idővonal jelzéséhez)
export function testsOnLesson(doc, key, lessonKeys) {
  const day = key.slice(0, 10)
  const out = (doc?.tests || []).filter((t) => t.date === day).map((t) => ({ kind: t.kind, title: t.title }))
  const r = doc?.vocabQuiz
  if (r?.mode === 'every') out.push({ kind: 'vocab', title: 'Vocabulary quiz at the start of the lesson', rule: true })
  else if (r?.mode === 'weekly') {
    const first = (lessonKeys || []).find((k) => k.slice(0, 10) >= mondayOf(day) && ((dateOf(k).getDay() + 6) % 7) + 1 === Number(r.weekday))
    if (first === key) out.push({ kind: 'vocab', title: 'Weekly vocabulary quiz', rule: true })
  }
  return out
}
