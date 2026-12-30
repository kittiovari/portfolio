// Osztályterem – adatmodell és segédfüggvények (tisztán kliensoldali logika).

export const CLASSES = [
  { id: '9b', label: 'NYEK9B', area: 'language-9b' },
  { id: '9d', label: 'NYEK9D', area: 'language-9d' },
]

export const uid = () =>
  (globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`)
    .replace(/-/g, '')
    .slice(0, 10)

const skill = (name, icon, value) => ({ id: uid(), name, icon, value })

export function defaultSkills() {
  return {
    positive: [
      skill('Top mark (5) on a test', '👑', 1),
      skill('Active participation', '💡', 1),
      skill('Team challenge – 1st place', '🥇', 3),
      skill('Team challenge – 2nd place', '🥈', 2),
      skill('Team challenge – 3rd place', '🥉', 1),
      skill('Homework done', '👍', 2),
      skill('Perfect homework', '📁', 1),
      skill('Perfect class task', '🎒', 1),
      skill('Great answer / question!', '🔍', 1),
      skill('Extra task', '🎨', 1),
      skill('Super Quizlet monitor!', '🧪', 2),
    ],
    negative: [
      skill('Bad language', '👎', -1),
      skill('Disruptive behaviour', '🛸', -1),
      skill('Teasing others', '🦖', -1),
      skill('Missing equipment', '🧩', -1),
      skill('Late', '⏰', -1),
      skill('No homework', '🗑️', -2),
    ],
  }
}

export function emptyClass() {
  return {
    v: 1,
    rev: 0,
    students: [],
    skills: defaultSkills(),
    events: [],
    attendance: {},
    groups: [],
    avoid: [],
    directions: ['Take out your notebook', 'Open your book at page 50', 'Work in pairs for 10 minutes'],
    today: {},
    tps: { think: 60, pair: 120, share: 120 },
  }
}

// ── Avatarok: saját, vonalrajzos „szörnyecskék” ──
export const AVATAR = {
  colors: ['#9FD3E8', '#A9D18E', '#C3B0EA', '#F4AFC4', '#F7C873', '#F2A283', '#8FD6C3', '#E9D772'],
  bodies: Array.from({ length: 10 }, (_, i) => i), // családonként 10 test (Avatar.jsx)
  eyes: ['two', 'one', 'three', 'sleepy', 'wink', 'big'],
  mouths: ['smile', 'grin', 'o', 'tongue', 'cat', 'teeth'],
  extras: ['none', 'horns', 'antenna', 'ears'],
}
const pick = (arr) => Math.floor(Math.random() * arr.length)
export const randomAvatar = () => ({
  c: pick(AVATAR.colors), b: pick(AVATAR.bodies), e: pick(AVATAR.eyes), m: pick(AVATAR.mouths), x: pick(AVATAR.extras),
  // haj/fejfedő: az esetek felében nincs (szabadon hagyható)
  h: Math.random() < 0.5 ? 0 : 1 + Math.floor(Math.random() * 13), hc: Math.floor(Math.random() * 6),
})

// „Léderer Emma” → { last: 'Léderer', first: 'Emma' } (magyar névsorrend)
export function parseName(line) {
  const parts = line.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return null
  if (parts.length === 1) return { first: parts[0], last: '' }
  return { last: parts[0], first: parts.slice(1).join(' ') }
}

// Keresztnév szerinti ABC-sorrend (magyar ábécé), azonos keresztnévnél vezetéknév szerint
const coll = new Intl.Collator('hu', { sensitivity: 'base' })
// névsor: vezetéknév, azon belül keresztnév (mint a naplóban)
export const sortStudents = (list) => [...list].sort((a, b) => coll.compare(a.last || '', b.last || '') || coll.compare(a.first || '', b.first || ''))

// Megszólítás: a becenév, ha van, különben a keresztnév (a hivatalos helyeken – E-Kréta, kódlista –
// a teljes név marad)
export const nameOf = (s) => (s?.nick || '').trim() || s?.first || ''
// Megszólítás – azonos nevűeknél a vezetéknévvel együtt (pl. „Dani Veil”)
export function pickName(s, students = []) {
  const n = nameOf(s)
  const dup = students.filter((x) => nameOf(x).toLowerCase() === n.toLowerCase()).length > 1
  return dup && s.last ? `${n} ${s.last}` : n
}

export const fullName = (s) => [s.last, s.first].filter(Boolean).join(' ')
// kivetítőn: becenév vagy keresztnév – azonos nevűeknél a vezetéknév kezdőbetűjével („Dani V.”)
export function projName(s, students = []) {
  const n = nameOf(s)
  const dup = students.filter((x) => nameOf(x).toLowerCase() === n.toLowerCase()).length > 1
  return dup && s?.last ? `${n} ${s.last[0]}.` : n
}
export const shortName = (s) => `${s.first}${s.last ? ` ${s.last[0]}.` : ''}`


// ── Dátumok ──
export const dayKey = (d = new Date()) => {
  const z = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`
}





// ── Óraterv ──
// doc.schedule = [{ id, day: 1–6 (hétfő = 1), time: 'HH:MM' }]  – heti órarend
// doc.lessonLength = 45
// doc.plans[kulcs] = { title, items: [{ id, minutes, aim, activity, org, equipment, tags[], resources[], done }] }
//   kulcs: 'YYYY-MM-DD@HH:MM' (órarendi óra) vagy 'YYYY-MM-DD' (órarend nélkül)
// resource: { id, type: 'link' | 'file', url?, fileId?, name, mime?, size? }
export const LESSON_MIN = 45
export const WEEKDAYS = [
  { id: 1, short: 'Mon', label: 'Monday' },
  { id: 2, short: 'Tue', label: 'Tuesday' },
  { id: 3, short: 'Wed', label: 'Wednesday' },
  { id: 4, short: 'Thu', label: 'Thursday' },
  { id: 5, short: 'Fri', label: 'Friday' },
  { id: 6, short: 'Sat', label: 'Saturday' },
]
export const ORG_FORMS = [
  { id: 'frontal', label: 'Frontal', icon: '🧑‍🏫' },
  { id: 'individual', label: 'Individual', icon: '🙋' },
  { id: 'pairs', label: 'In pairs', icon: '👯' },
  { id: 'groups', label: 'In groups', icon: '👥' },
]
export const TAGS = [
  { id: 'attendance', label: 'Attendance', color: '#6F8FAF' },
  { id: 'warmer', label: 'Warmer', color: '#E0915A' },
  { id: 'hwreview', label: 'Homework review', color: '#9A7B5B' },
  { id: 'reading', label: 'Reading', color: '#5B8DB8' },
  { id: 'listening', label: 'Listening', color: '#8A6BBE' },
  { id: 'speaking', label: 'Speaking', color: '#D9774F' },
  { id: 'writing', label: 'Writing', color: '#4E9A6A' },
  { id: 'grammar', label: 'Grammar practice', color: '#B5527A' },
  { id: 'pronunciation', label: 'Pronunciation practice', color: '#A0568F' },
  { id: 'vocabulary', label: 'Vocabulary practice', color: '#8F5A9E' },
  { id: 'homework', label: 'Next homework', color: '#3F6E9A' },
  { id: 'extra', label: 'Extra task', color: '#8A6BBE' },
  { id: 'reflection', label: 'Overall evaluation', color: '#6B5A69' },
]
export const tagOf = (id) => TAGS.find((t) => t.id === id)
// A saját (középső) feladatoknál választható címkék – a fix lépések címkéi nélkül
export const TASK_TAGS = TAGS.filter((t) => !['attendance', 'warmer', 'hwreview', 'homework', 'extra', 'reflection'].includes(t.id))

const z2 = (n) => String(n).padStart(2, '0')
export const lessonKey = (date, time) => (time ? `${date}@${time}` : date)
export const splitKey = (k) => { const [date, time = null] = String(k).split('@'); return { date, time } }
const parseDate = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d) }
export const addMinutes = (time, min) => {
  if (!time) return null
  const [h, m] = time.split(':').map(Number)
  const t = h * 60 + m + min
  return `${z2(Math.floor(t / 60) % 24)}:${z2(t % 60)}`
}

// ── Fix váz: Warmer, Homework review | saját feladatok | Future homework, Self-reflection ──
// A fix lépések azonosítója rögzített (role), így üres tervnél is stabilan megjelennek.
export const FIXED = {
  attendance: { minutes: 2, aim: 'Attendance', org: 'frontal', tags: ['attendance'] },
  warmer: { minutes: 5, aim: '', org: 'frontal', tags: ['warmer'] },
  hwreview: { minutes: 5, aim: '', org: 'frontal', tags: ['hwreview'], auto: 'hwreview' },
  homework: { minutes: 3, aim: '', org: 'frontal', tags: ['homework'] },
  // szorgalmi feladat: opcionális, nem vesz el időt az órából; az Extra tasks panelen kezeljük (ott rendelhetők hozzá diákok)
  extra: { minutes: 0, aim: '', org: 'individual', tags: ['extra'] },
  reflection: { minutes: 2, aim: 'Overall evaluation', org: 'individual', tags: ['reflection'] },
}
const fixedItem = (role) => ({ id: `fixed-${role}`, role, activity: '', equipment: '', resources: [], done: false, ...FIXED[role] })

// Régi tervek fix lépéseinek felismerése + a hiányzók pótlása.
// A sorrend szabad (a tanár bármit átrendezhet): a meglévő lépések a helyükön maradnak,
// csak a hiányzó fix lépések kerülnek az alapértelmezett helyükre. A tanár által törölt
// fix lépések (plan.drop: ['warmer', …]) nem jönnek vissza.
const ROLE_ORDER = ['attendance', 'warmer', 'hwreview', 'homework', 'extra', 'reflection']
export function withSkeleton(plan) {
  const drop = new Set((plan.drop || []).filter((r) => FIXED[r]))
  let items = [...(plan.items || [])]
  const tag = (role, test) => {
    let i = items.findIndex((it) => it.role === role)
    if (i < 0 && test) i = items.findIndex((it, j) => !it.role && test(it, j))
    if (i >= 0) items[i] = { ...items[i], role, id: items[i].id || `fixed-${role}` }
  }
  tag('attendance')
  tag('warmer', (it, j) => j === 0 && it.tags?.length === 1 && it.tags[0] === 'warmer')
  tag('hwreview', (it) => it.auto === 'hwreview')
  tag('reflection', (it) => it.tags?.includes('reflection') && /self-reflection|overall evaluation/i.test(it.aim || ''))
  tag('homework')
  tag('extra')
  items = items.filter((it) => !(it.role && drop.has(it.role)))
  const idx = (r) => items.findIndex((x) => x.role === r)
  for (const role of ROLE_ORDER) {
    if (drop.has(role) || idx(role) >= 0) continue
    const after = (...rs) => Math.max(-1, ...rs.map(idx)) + 1
    const before = (...rs) => { const i = rs.map(idx).find((x) => x >= 0); return i ?? items.length }
    const at = role === 'attendance' ? 0
      : role === 'warmer' ? after('attendance')
        : role === 'hwreview' ? after('attendance', 'warmer')
          : role === 'homework' ? before('extra', 'reflection')
            : role === 'extra' ? before('reflection')
              : items.length
    items.splice(at, 0, fixedItem(role))
  }
  items = items.map((it) => (it.role === 'hwreview' ? { ...it, auto: 'hwreview' }
    // a korábbi „Self-reflection” / „Self-reflection & Overall evaluation” cím frissítése
    : it.role === 'reflection' && /^self-reflection( & overall evaluation)?$/i.test((it.aim || '').trim()) ? { ...it, aim: 'Overall evaluation' } : it))
  return { ...plan, items }
}
export const ROLE_LABELS = { attendance: 'Attendance', warmer: 'Warmer', hwreview: 'Homework review', homework: 'Next homework', extra: 'Extra task', reflection: 'Overall evaluation' }
// házi feladat: a fix „Next homework” lépés vagy bármelyik további, házinak jelölt lépés
// (egy órán több is lehet, bárhol az óra menetében – a diákoldalon egy blokkban látszanak)
export const isHomeworkItem = (it) => it?.role === 'homework' || (!it?.role && Boolean(it?.tags?.includes('homework')))
// a házik sorszáma az órán belül (csak ha egynél több van): { id: 1, … }
export function homeworkNumbers(items = []) {
  const hw = items.filter((it) => isHomeworkItem(it) && !it.moved)
  return hw.length > 1 ? Object.fromEntries(hw.map((it, i) => [it.id, i + 1])) : {}
}
export const newHomeworkItem = () => ({ ...newItem(), minutes: 3, org: 'frontal', tags: ['homework'] })

// ── Pontkategóriák stabil kulccsal + szabályok munkaforma / lépés szerint ──
// A kulcs (key) a szabályokhoz kell; a név és a pontérték a Class panelen szabadon módosítható.
export const SKILL_DEFS = [
  { key: 'active', name: 'Active participation', icon: '💡', value: 1, re: /active participation|aktív órai/i },
  { key: 'question', name: 'Interesting question', icon: '❓', value: 1, re: /interesting question|great answer|jót mondtál/i },
  { key: 'perfect_task', name: 'Perfect solution', icon: '🎯', value: 1, re: /perfect (class task|solution)|hibátlan órai/i },
  { key: 'team1', name: 'Team challenge – 1st place', icon: '🥇', value: 3, re: /1st place|1\. hely/i },
  { key: 'team2', name: 'Team challenge – 2nd place', icon: '🥈', value: 2, re: /2nd place|2\. hely/i },
  { key: 'team3', name: 'Team challenge – 3rd place', icon: '🥉', value: 1, re: /3rd place|3\. hely/i },
  { key: 'creative', name: 'Super creative solution', icon: '🎨', value: 2, re: /creative/i },
  { key: 'fastest', name: 'Fastest work', icon: '⚡', value: 1, re: /fastest/i },
  { key: 'hw_done', name: 'Homework done', icon: '👍', value: 2, re: /homework done|elkészített házi/i },
  { key: 'perfect_hw', name: 'Perfect homework', icon: '📁', value: 1, re: /perfect homework|hibátlan házi/i },
  { key: 'extra_hw', name: 'Extra homework', icon: '🌟', value: 1, re: /extra homework|extra task|szorgalmi/i },
  { key: 'disruptive', name: 'Disruptive behaviour', icon: '🛸', value: -1, re: /disruptive|fegyelmezetlen/i },
  { key: 'passivity', name: 'Passivity warning', icon: '😶', value: -1, re: /passiv/i },
  { key: 'missing_eq', name: 'Missing equipment', icon: '🧩', value: -1, re: /missing equipment|hiányos felszerel/i },
  { key: 'late', name: 'Late', icon: '⏰', value: -1, re: /^late$|^késés$/i },
  { key: 'no_hw', name: 'No homework', icon: '🗑️', value: -2, re: /no homework|nincs házi/i },
  // a heti / kétheti Quizlet-felelős munkája (új szókészlet feltöltése) – az Attendance kártyáról adható
  { key: 'quizlet', name: 'Quizlet Master', icon: 'art:quizlet', value: 2, re: /quizlet/i },
]
// Melyik lépésnél / munkaformánál mi adható
export const POINT_RULES = {
  frontal: ['active', 'question'],
  individual: ['perfect_task'],
  pairs: ['team1', 'team2', 'team3', 'active', 'creative', 'fastest'],
  groups: ['team1', 'team2', 'team3', 'active', 'creative', 'fastest'],
  reflection: ['active', 'disruptive', 'passivity', 'missing_eq'],
  hwreview: ['hw_done', 'no_hw', 'perfect_hw', 'extra_hw'],
  attendance: ['late', 'quizlet'],
}
export function ruleSkills(doc, ctx) {
  const ids = doc?.pointRules?.[ctx]
  if (Array.isArray(ids)) {
    const all = [...(doc.skills?.positive || []), ...(doc.skills?.negative || [])]
    return ids.map((id) => all.find((k) => k.id === id)).filter(Boolean)
  }
  return (POINT_RULES[ctx] || []).map((k) => skillByKey(doc, k)).filter(Boolean)
}
// Szerepel-e az adott kategória (key) a lépés szabályai között? (pl. ruleHas(doc, 'attendance', 'late'))
export const ruleHas = (doc, ctx, key) => ruleSkills(doc, ctx).some((k) => k.key === key)

// A hiányzó kategóriák pótlása és a meglévők kulcsolása (egyszer, betöltéskor)
export function ensureSkills(doc) {
  const sk = { positive: [...(doc.skills?.positive || [])], negative: [...(doc.skills?.negative || [])] }
  let changed = false
  for (const def of SKILL_DEFS) {
    const list = def.value > 0 ? sk.positive : sk.negative
    const all = [...sk.positive, ...sk.negative]
    if (all.some((k) => k.key === def.key)) continue
    const i = list.findIndex((k) => !k.key && def.re.test(k.name))
    if (i >= 0) list[i] = { ...list[i], key: def.key }
    else list.push({ id: uid(), key: def.key, name: def.name, icon: def.icon, value: def.value })
    changed = true
  }
  // a korábbi „Quizlet helper” név: Quizlet Master
  for (const list of [sk.positive, sk.negative]) {
    const i = list.findIndex((k) => k.key === 'quizlet' && k.name === 'Quizlet helper')
    if (i >= 0) { list[i] = { ...list[i], name: 'Quizlet Master' }; changed = true }
  }
  return changed ? { ...doc, skills: sk } : doc
}
// Személyes kód (a diák saját riportjához) – félreolvasható karakterek nélkül
const CODE_ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
export function newCode(taken = new Set()) {
  for (;;) {
    const r = crypto.getRandomValues(new Uint32Array(6))
    const c = [...r].map((x) => CODE_ABC[x % CODE_ABC.length]).join('')
    if (!taken.has(c)) return c
  }
}
export function ensureCodes(doc) {
  if ((doc.students || []).every((s) => s.code)) return doc
  const taken = new Set(doc.students.map((s) => s.code).filter(Boolean))
  return { ...doc, students: doc.students.map((s) => { if (s.code) return s; const code = newCode(taken); taken.add(code); return { ...s, code } }) }
}
export const skillByKey = (doc, key) => [...(doc.skills?.positive || []), ...(doc.skills?.negative || [])].find((k) => k.key === key)

const hasContent = (it) => Boolean((it.aim || '').trim() || (it.activity || '').trim() || it.resources?.length)

export const newItem = () => ({ id: uid(), minutes: 5, aim: '', activity: '', org: '', equipment: '', tags: [], resources: [], done: false })

// Korábbi kártyák (kind/title/note/skills) átalakítása az új szerkezetre
const SKILL_TAG = { R: 'reading', L: 'listening', S: 'speaking', W: 'writing', G: 'grammar', V: 'vocabulary' }
function normalizeItem(it) {
  if (it.aim !== undefined) return { tags: [], resources: [], ...it }
  const tags = [...(it.kind === 'warmup' ? ['warmer'] : it.kind === 'homework' ? ['homework'] : []), ...(it.skills || []).map((s) => SKILL_TAG[s]).filter(Boolean)]
  return { id: it.id, minutes: it.minutes ?? 5, aim: it.title || it.text || '', activity: it.note || '', org: '', equipment: '', tags, resources: it.resources || [], done: Boolean(it.done) }
}
const normalizePlan = (p) => ({ title: p?.title || '', items: (p?.items || []).map(normalizeItem), ...(p?.drop?.length ? { drop: p.drop } : {}) })

export function getPlan(doc, key) {
  if (doc.plans?.[key]) return normalizePlan(doc.plans[key])
  const { date, time } = splitKey(key)
  // órarendi óránál a régi, csak dátumos terv is előkerül
  if (time && doc.plans?.[date]) return normalizePlan(doc.plans[date])
  const old = doc.today?.[date]
  if (old?.length) return normalizePlan({ items: old })
  return { title: '', items: [] }
}

export const plannedKeys = (doc) =>
  [...new Set([...Object.keys(doc.plans || {}), ...Object.keys(doc.today || {})])].filter((k) => getPlan(doc, k).items.length || doc.plans?.[k]?.title).sort()

// ── Csengetési rend (0–9. óra): normál 45 perces és rövidített 35 perces ──
export const BELLS = {
  normal: [['07:05', '07:45'], ['07:50', '08:35'], ['08:45', '09:30'], ['09:40', '10:25'], ['10:35', '11:20'],
    ['11:40', '12:25'], ['12:45', '13:30'], ['13:35', '14:20'], ['14:25', '15:10'], ['15:15', '16:00']],
  short: [['07:10', '07:45'], ['07:50', '08:25'], ['08:35', '09:10'], ['09:20', '09:55'], ['10:05', '10:40'],
    ['10:50', '11:25'], ['11:45', '12:20'], ['12:40', '13:15'], ['13:20', '13:55'], ['14:00', '14:35']],
}
export const SHORT_MIN = 35
export const periodOfTime = (time) => BELLS.normal.findIndex(([start]) => start === time)
// órarendi bejegyzés → kezdés (a kulcsban mindig a normál rend kezdése szerepel, így stabil)
const entryTime = (s) => (Number.isInteger(s.period) ? BELLS.normal[s.period][0] : s.time)

export const isShortDay = (doc, date) => (doc.shortDays || []).includes(date)
// Tanítási nap? (a tanév kezdete–vége között, nem szünetben)
export function isSchoolDay(doc, date) {
  const c = doc.calendar || {}
  if (c.start && date < c.start) return false
  if (c.end && date > c.end) return false
  return !(c.breaks || []).some((b) => b.from && b.to && date >= b.from && date <= b.to)
}
export const breakOn = (doc, date) => (doc.calendar?.breaks || []).find((b) => b.from && b.to && date >= b.from && date <= b.to)

// Az óra tényleges kezdése és hossza (rövidített napon a rövidített rend szerint)
export function lessonStart(doc, key) {
  const { date, time } = splitKey(key)
  if (!time) return null
  const p = periodOfTime(time)
  return p >= 0 && isShortDay(doc, date) ? BELLS.short[p][0] : time
}
// ── Az óra legutóbbi beosztása (csapatok / csoportok / párok) ──
// doc.arrange[lessonKey] = { kind: 'teams' | 'groups' | 'pairs', groups: [[id…]…], at }
// Mindig a legutóbbi az érvényes: bármelyik játék vagy a csoportkészítő felülírja, a következő ebből indul.
const ARRANGE_KEEP_DAYS = 30
export function getArrange(doc, key) {
  if (!key) return null
  const all = doc?.arrange || {}
  if (all[key]) return all[key]
  // csak dátum (vagy az órához még nincs): az aznapi legutóbbi; régi adat: a kétcsapatos doc.teams[nap]
  const d = String(key).slice(0, 10)
  const same = Object.entries(all).filter(([k]) => k.slice(0, 10) === d).map(([, v]) => v).sort((a, b) => b.at - a.at)[0]
  if (same) return same
  return doc?.teams?.[d] ? { kind: 'teams', groups: doc.teams[d], at: 0 } : null
}
export function withArrange(doc, key, kind, groups) {
  if (!key || !groups?.length) return doc
  const cut = new Date(); cut.setDate(cut.getDate() - ARRANGE_KEEP_DAYS)
  const keep = Object.fromEntries(Object.entries(doc.arrange || {}).filter(([k]) => k.slice(0, 10) >= cut.toISOString().slice(0, 10)))
  return { ...doc, arrange: { ...keep, [key]: { kind, groups: groups.map((g) => [...g]).filter((g) => g.length), at: Date.now() } } }
}
// a beosztás n csoportra igazítva, csak a jelen lévőkkel; az újonnan érkezők a legkisebb csoportba kerülnek.
// Több csoportból kevesebb: a csoportok egyben maradnak (mindig a legkisebbhez kerül a következő);
// kevesebből több: a legnagyobb csoport kettéválik.
export function fitGroups(groups, n, presentIds) {
  const here = new Set(presentIds)
  let gs = (groups || []).map((g) => g.filter((id) => here.has(id))).filter((g) => g.length)
  if (!gs.length) return null
  if (gs.length > n) {
    const out = Array.from({ length: n }, () => [])
    ;[...gs].sort((a, b) => b.length - a.length).forEach((g) => { out.reduce((m, x) => (x.length < m.length ? x : m), out[0]).push(...g) })
    gs = out    // ha így nagyon egyenlőtlen (pl. 3 csoportból 2 csapat: 11 : 6), a legnagyobbtól a legkisebbhez kerülnek át diákok
    for (;;) {
      const big = gs.reduce((m, x) => (x.length > m.length ? x : m), gs[0]), small = gs.reduce((m, x) => (x.length < m.length ? x : m), gs[0])
      if (big.length - small.length <= 1) break
      small.push(big.pop())
    }
  }
  while (gs.length < n) {
    const big = gs.reduce((m, x, i) => (x.length > gs[m].length ? i : m), 0)
    if (gs[big].length < 2) break
    const g = gs[big], h = Math.ceil(g.length / 2)
    gs = [...gs.slice(0, big), g.slice(0, h), g.slice(h), ...gs.slice(big + 1)]
  }
  while (gs.length < n) gs.push([])
  const placed = new Set(gs.flat())
  presentIds.forEach((id) => { if (!placed.has(id)) gs.reduce((m, x) => (x.length < m.length ? x : m), gs[0]).push(id) })
  return gs
}
// párok a legutóbbi beosztásból: párok → ugyanazok; csapatok / csoportok → párok a csoportokon belül.
// Aki egyedül marad, véletlen párt kap; egyetlen kimaradó a hármashoz csatlakozik.
export function pairsFrom(arr, presentIds) {
  const here = new Set(presentIds)
  const out = []
  for (const g of arr?.groups || []) {
    const ids = g.filter((id) => here.has(id))
    if (arr.kind === 'pairs') { if (ids.length) out.push(ids); continue }
    for (let k = 0; k < ids.length; k += 2) out.push(ids.slice(k, k + 2))
  }
  const placed = new Set(out.flat())
  const single = out.filter((p) => p.length === 1).flat()
  const rest = shuffle([...single, ...presentIds.filter((id) => !placed.has(id))])
  const pairs = out.filter((p) => p.length >= 2)
  for (let k = 0; k < rest.length; k += 2) pairs.push(rest.slice(k, k + 2))
  if (pairs.length > 1 && pairs[pairs.length - 1].length === 1) pairs[pairs.length - 2] = [...pairs[pairs.length - 2], pairs.pop()[0]]
  return pairs
}

// az óra még nem kezdődött el (a tervkártyáról indított játék ilyenkor próbaüzemben fut)
export function beforeLesson(doc, key) {
  const { date } = splitKey(key)
  const t = lessonStart(doc, key)
  if (!date || !t) return false
  const [y, m, d] = date.split('-').map(Number), [h, mi] = t.split(':').map(Number)
  return Date.now() < new Date(y, m - 1, d, h, mi).getTime()
}
export const lessonLength = (doc, key) => (isShortDay(doc, splitKey(key).date) ? SHORT_MIN : doc.lessonLength || LESSON_MIN)
export const periodOfKey = (key) => { const t = splitKey(key).time; return t ? periodOfTime(t) : -1 }

// Az órarend szerinti órák egy időablakban (kulcsok, időrendben)
// Órarend-módosítás: doc.schedHist = [{ id, until: 'YYYY-MM-DD', schedule }] – a korábbi órarendek, amelyek az
// `until` napig (az előző bejegyzés végétől) érvényesek; ez után a mostani doc.schedule él.
const prepSched = (list) => [...(list || [])].map((s) => ({ ...s, t: entryTime(s) })).filter((s) => s.t)
  .sort((a, b) => a.day - b.day || a.t.localeCompare(b.t))
export const sortedHist = (doc) => [...(doc.schedHist || [])].filter((h) => h.until).sort((a, b) => a.until.localeCompare(b.until))
export function scheduledLessons(doc, fromDate, days) {
  const hist = sortedHist(doc).map((h) => ({ until: h.until, sched: prepSched(h.schedule) }))
  const current = prepSched(doc.schedule)
  if (!current.length && !hist.some((h) => h.sched.length)) return []
  const out = []
  const d = parseDate(fromDate)
  for (let i = 0; i < days; i++) {
    const wd = d.getDay() === 0 ? 7 : d.getDay()
    const date = dayKey(d)
    const sched = (hist.find((h) => date <= h.until) || { sched: current }).sched
    // szünetben és a tanéven kívül nincs óra
    if (isSchoolDay(doc, date)) for (const s of sched) if (s.day === wd) out.push(lessonKey(date, s.t))
    d.setDate(d.getDate() + 1)
  }
  return out
}

// Léptetéshez: órarendi órák (−60…+180 nap) + minden betervezett alkalom
export function lessonTimeline(doc) {
  // a teljes tanév: a megadott első naptól az utolsóig (különben −60 nap … +1 év)
  const c = doc.calendar || {}
  const from = c.start || dayKey(new Date(Date.now() - 60 * 864e5))
  const to = c.end || dayKey(new Date(Date.now() + 366 * 864e5))
  const days = Math.max(1, Math.round((parseDate(to) - parseDate(from)) / 864e5) + 1)
  const sched = scheduledLessons(doc, from, Math.min(days, 500))
  const schedDates = new Set(sched.map((k) => splitKey(k).date))
  // a csak dátumos (órarend előtti) terv beolvad az aznapi órarendi órába
  const planned = plannedKeys(doc).filter((k) => splitKey(k).time || !schedDates.has(k))
  return [...new Set([...sched, ...planned])].sort()
}

// Feladat áttolása a következő órára: az eredeti helyén áthúzva marad (moved),
// a következő óra feladatai elejére másolat kerül (from/fromId) – visszavonható
export function nextKeyAfter(doc, key) { return lessonTimeline(doc).find((k) => k > key && splitKey(k).date >= splitKey(key).date && k !== key) || null }
export function moveToNext(doc, key, itemId) {
  const to = nextKeyAfter(doc, key)
  if (!to) return doc
  const cur = withSkeleton(getPlan(doc, key))
  const it = cur.items.find((x) => x.id === itemId)
  if (!it || (it.role && it.role !== 'warmer') || it.moved) return doc
  // a Warmer is áttolható: a következő órán saját (warmer-címkés) feladatként jelenik meg
  const { moved, role, auto, ...rest } = it // eslint-disable-line no-unused-vars
  const copy = { ...rest, id: uid(), done: false, from: key, fromId: it.id }
  const nxt = withSkeleton(getPlan(doc, to))
  const at = nxt.items.findIndex((x) => !x.role)
  const pos = at >= 0 ? at : nxt.items.findIndex((x) => x.role === 'homework')
  const items = [...nxt.items]; items.splice(pos, 0, copy)
  return { ...doc, plans: { ...(doc.plans || {}), [key]: { ...cur, items: cur.items.map((x) => (x.id === itemId ? { ...x, moved: to } : x)) }, [to]: { ...nxt, items } } }
}
export function undoMove(doc, key, itemId) {
  const cur = withSkeleton(getPlan(doc, key))
  const it = cur.items.find((x) => x.id === itemId)
  if (!it?.moved) return doc
  const to = it.moved
  const plans = { ...(doc.plans || {}), [key]: { ...cur, items: cur.items.map((x) => (x.id === itemId ? (({ moved, ...r }) => r)(x) : x)) } } // eslint-disable-line no-unused-vars
  if (plans[to]) plans[to] = { ...plans[to], items: (plans[to].items || []).filter((x) => !(x.from === key && x.fromId === itemId)) }
  return { ...doc, plans }
}

// ── Feladatgyűjtemény (doc.bank): az órán el nem végzett (vagy félretett) feladatok ──
// A feladat kikerül az óraterv menetéből (az idők és a sorszámok újraszámolódnak), és a
// gyűjteményben vár; bármikor visszatehető egy másik óra tervébe. Visszavonható.
export function parkItem(doc, key, itemId) {
  const cur = withSkeleton(getPlan(doc, key))
  const it = cur.items.find((x) => x.id === itemId)
  if (!it || (it.role && it.role !== 'warmer') || it.moved) return doc
  // a Warmer is félretehető: a gyűjteményben saját feladat (a címkéje marad), ennél az óránál pedig nem jön vissza üresen
  const { moved, from, fromId, done, role, auto, ...rest } = it // eslint-disable-line no-unused-vars
  const entry = { id: uid(), at: Date.now(), from: key, item: rest, ...(role ? { role, itemId: it.id } : {}) }
  return {
    ...doc,
    plans: { ...(doc.plans || {}), [key]: { ...cur, items: cur.items.filter((x) => x.id !== itemId), ...(role ? { drop: [...new Set([...(cur.drop || []), role])] } : {}) } },
    bank: [entry, ...(doc.bank || [])],
  }
}
export function unparkLast(doc, itemId, key) {
  const e = (doc.bank || []).find((b) => b.from === key && (b.item?.id === itemId || b.itemId === itemId))
  if (!e) return doc
  const entryId = e.id
  const cur = withSkeleton(getPlan(doc, key))
  const items = [...cur.items]
  if (e.role) {
    // a Warmer visszakerül a helyére (a Attendance után), és a „kimaradt lépések” közül is kikerül
    const att = items.findIndex((x) => x.role === 'attendance')
    items.splice(att + 1, 0, { ...e.item, role: e.role, id: e.itemId || e.item.id })
    return { ...doc, plans: { ...(doc.plans || {}), [key]: { ...cur, items, drop: (cur.drop || []).filter((r) => r !== e.role) } }, bank: doc.bank.filter((b) => b.id !== entryId) }
  }
  const at = items.findIndex((x) => x.role === 'homework' || x.role === 'reflection')
  items.splice(at >= 0 ? at : items.length, 0, { ...e.item })
  return { ...doc, plans: { ...(doc.plans || {}), [key]: { ...cur, items } }, bank: doc.bank.filter((b) => b.id !== entryId) }
}
// A gyűjteményből az óraterv menetébe (a Next homework / Self-reflection elé); másolat új azonosítóval
export function addFromBank(doc, entryId, key, { keep = false } = {}) {
  const e = (doc.bank || []).find((b) => b.id === entryId)
  if (!e) return doc
  const cur = withSkeleton(getPlan(doc, key))
  const items = [...cur.items]
  const at = items.findIndex((x) => x.role === 'homework' || x.role === 'reflection')
  items.splice(at >= 0 ? at : items.length, 0, { ...e.item, id: uid(), done: false })
  return { ...doc, plans: { ...(doc.plans || {}), [key]: { ...cur, items } }, bank: keep ? doc.bank : doc.bank.filter((b) => b.id !== entryId) }
}
export const removeFromBank = (doc, entryId) => ({ ...doc, bank: (doc.bank || []).filter((b) => b.id !== entryId) })

// A következő (vagy most zajló) óra kulcsa
export function nextLessonKey(doc, now = new Date()) {
  const today = dayKey(now)
  const nowTime = `${z2(now.getHours())}:${z2(now.getMinutes())}`
  return lessonTimeline(doc).find((k) => {
    const { date, time } = splitKey(k)
    if (date > today) return true
    if (date < today) return false
    return !time || addMinutes(lessonStart(doc, k), lessonLength(doc, k)) > nowTime
  }) || null
}

// Az adott óra előtti utolsó óra, amelyben van „Future homework” lépés
export function previousHomework(doc, key) {
  const keys = plannedKeys(doc).filter((k) => k < key).sort().reverse()
  for (const k of keys) {
    const items = getPlan(doc, k).items.filter((it) => !it.auto && it.tags?.includes('homework') && hasContent(it))
    if (items.length) return { key: k, items }
  }
  return null
}

// Hányadik óra – egyértelműen, hogy ne keveredjen a dátummal: „4th lesson”
export const periodLabel = (p) => `${p}${p % 100 >= 11 && p % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][p % 10] || 'th'} lesson`

// Felirat: dátum · kezdés · hányadik óra (· „short”). doc nélkül a kulcsban lévő időt írja ki.
export const lessonLabel = (key, opts = { weekday: 'short', day: 'numeric', month: 'short' }, doc = null) => {
  const { date, time } = splitKey(key)
  const d = parseDate(date).toLocaleDateString('en-GB', opts)
  if (!time) return d
  const p = periodOfTime(time)
  const start = doc ? lessonStart(doc, key) : time
  const short = doc && isShortDay(doc, date) ? ' · short' : ''
  return `${d} · ${start}${p >= 0 ? ` · ${periodLabel(p)}` : ''}${short}`
}

export const isAbsent = (doc, id, day = dayKey()) => doc.attendance?.[day]?.[id] === 'absent'

// ── Csoportkészítés („ne kerüljenek egy csoportba” párokkal) ──
export function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// adott számú, lehetőleg egyforma méretű csoport (a létszám különbsége legfeljebb 1)
export function makeGroupsByCount(ids, count, avoid = []) {
  const n = Math.max(1, Math.min(count, ids.length))
  const bad = new Set(avoid.flatMap(([a, b]) => [`${a}|${b}`, `${b}|${a}`]))
  let best = null
  let bestScore = Infinity
  for (let attempt = 0; attempt < 300; attempt++) {
    const order = shuffle(ids)
    const groups = Array.from({ length: n }, () => [])
    order.forEach((id, i) => groups[i % n].push(id))
    let score = 0
    for (const g of groups) for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) if (bad.has(`${g[i]}|${g[j]}`)) score++
    if (score < bestScore) { best = groups; bestScore = score }
    if (score === 0) break
  }
  return best
}

export function makeGroups(ids, size, avoid = []) {
  // pontos méretű csoportok; a maradék a végén külön kis csoport (ha 1 fő, a tanár dönt róla)
  const n = Math.max(1, Math.ceil(ids.length / size))
  const bad = new Set(avoid.flatMap(([a, b]) => [`${a}|${b}`, `${b}|${a}`]))
  let best = null
  let bestScore = Infinity
  for (let attempt = 0; attempt < 300; attempt++) {
    const order = shuffle(ids)
    const groups = Array.from({ length: n }, (_, i) => order.slice(i * size, (i + 1) * size)).filter((g) => g.length)
    let score = 0
    for (const g of groups) for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) if (bad.has(`${g[i]}|${g[j]}`)) score++
    if (score < bestScore) { best = groups; bestScore = score }
    if (score === 0) break
  }
  return best
}


export function download(name, text, type = 'text/csv;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const fmtTime = (s) => {
  const m = Math.floor(s / 60)
  return `${m}:${String(Math.max(0, s % 60)).padStart(2, '0')}`
}

// ── Egyszeri átállás angolra: a korábbi magyar alapértelmezések cseréje ──
// Csak a pontosan egyező, gyári magyar szövegeket cseréli (a saját átnevezéseket nem).
const HU_EN = {
  '5* dolgozat': 'Top mark (5) on a test',
  'Aktív órai részvétel': 'Active participation',
  'Csapatverseny 1. hely': 'Team challenge – 1st place',
  'Csapatverseny 2. hely': 'Team challenge – 2nd place',
  'Csapatverseny 3. hely': 'Team challenge – 3rd place',
  'Elkészített házi feladat': 'Homework done',
  'Hibátlan házi feladat': 'Perfect homework',
  'Hibátlan órai feladat': 'Perfect class task',
  'Jót mondtál/kérdeztél!': 'Great answer / question!',
  'Szorgalmi feladat': 'Extra task',
  'Szuper Quizlet-felelős voltál!': 'Super Quizlet monitor!',
  'Csúnya beszéd': 'Bad language',
  'Fegyelmezetlenség': 'Disruptive behaviour',
  'Gúnyolódás': 'Teasing others',
  'Hiányos felszerelés': 'Missing equipment',
  'Késés': 'Late',
  'Nincs házi feladat': 'No homework',
  'Vedd elő a füzeted': 'Take out your notebook',
  'Nyisd ki a könyvet az 50. oldalon': 'Open your book at page 50',
  'Dolgozz párban 10 percig': 'Work in pairs for 10 minutes',
}
export function migrateToEnglish(doc) {
  let changed = false
  const tr = (s) => { if (typeof s === 'string' && HU_EN[s]) { changed = true; return HU_EN[s] } return s }
  const grp = (s) => { const m = typeof s === 'string' && s.match(/^(\d+)\. csoport$/); if (m) { changed = true; return `Group ${m[1]}` } return s }
  const next = {
    ...doc,
    skills: doc.skills && {
      positive: (doc.skills.positive || []).map((k) => ({ ...k, name: tr(k.name) })),
      negative: (doc.skills.negative || []).map((k) => ({ ...k, name: tr(k.name) })),
    },
    events: (doc.events || []).map((e) => ({ ...e, n: tr(e.n) })),
    directions: (doc.directions || []).map(tr),
    groups: (doc.groups || []).map((g) => ({ ...g, name: grp(g.name) })),
  }
  return changed ? next : doc
}
