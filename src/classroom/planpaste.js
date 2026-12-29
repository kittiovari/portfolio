// Claude-ban generált óraterv / warmer / Kréta-házi beillesztése – tiszta szövegfeldolgozás.
//
// Elvárt (de toleránsan kezelt) forma – lásd skills/angol-ora-asszisztens:
//   Unit 2 – Neighbours online · SB p. 29 · 45'
//   1. Attendance – 2'
//   2. Warmer – 5'
//      Aim: …   Activity: …   Org: In pairs   Tags: Speaking
//   …
//   Extra task: …
// Egyetlen lépés („Warmer – 5'” + mezők) vagy egy Kréta-házi („Homework for Monday …”) is beilleszthető.
// A megoldókulcs (Answers:) és a tanári megjegyzés (Teacher:/Note:) kimarad, mert a diákok látják a leírást.

import { newItem, withSkeleton } from './model.js'

const ROLE_RX = [
  ['attendance', /^attendance\b/i],
  ['hwreview', /^(homework|hw)\s+(review|check)|^check(ing)?\s+(the\s+)?homework/i],
  ['homework', /^(next\s+|future\s+)?homework\b/i],
  ['reflection', /^self[- ]?reflection|^reflection\b|^overall evaluation/i],
  ['warmer', /^warm(er|[- ]up)\b|^lead[- ]in\b|^bemeleg|^ráhangol/i],
  ['extra', /^extra task\b/i],
]
export const roleOfTitle = (t) => (ROLE_RX.find(([, rx]) => rx.test(t.trim())) || [null])[0]

const ORG_RX = [
  ['pairs', /\bpairs?\b|pair ?work|\bpw\b|\bss?\s*[-–—]\s*ss?\b|párban|páros/i],
  ['groups', /\bgroups?\b|group ?work|\bgw\b|\bteams?\b|csoport/i],
  ['individual', /individual|alone|on (?:their|your) own|\biw\b|önálló|egyéni/i],
  ['frontal', /frontal|whole[- ]class|plenary|class discussion|\bt\s*[-–—]\s*ss\b|frontális|közös/i],
]
// több munkaforma esetén („Individual → pairs”) az elsőként említett
const orgOf = (s) => ORG_RX.map(([id, rx]) => [id, s.search(rx)]).filter(([, i]) => i >= 0).sort((a, b) => a[1] - b[1])[0]?.[0] || ''

const TAG_RX = [
  ['reading', /read/i], ['listening', /listen/i], ['speaking', /speak/i], ['writing', /writ/i],
  ['grammar', /grammar/i], ['pronunciation', /pronunc/i], ['vocabulary', /vocab/i],
]
const tagsOf = (s) => TAG_RX.filter(([, rx]) => rx.test(s)).map(([id]) => id)

// „2. Warmer – 5'” / „Reading: Neighbours online – 12 min” / „Warmer – 5'” (szám nélkül csak fix lépésnél)
// elfogadott változatok: „2. Warmer – 5'”, „2) Warmer (5 min)”, „Step 2: Warmer · 5'”, „Warmer: 5 perc”
const HEAD = /^\s*(?:step\s*)?(?:(\d{1,2})[.):]\s*)?(.+?)\s*(?:[–—\-·:|,]\s*\(?|\()\s*(\d{1,3})\s*(?:['’′]|perc|min(?:ute)?s?\.?)\s*\)?\s*$/i
// „Extra task: <szöveg>” (régi forma) vagy „Extra task – <cím>” + Activity sor; zárójeles megjegyzés elhagyható
const EXTRA = /^\s*extra task\b(?:\s*\([^)]*\))?\s*(?:([:–—-])\s*(.*))?$/i
// forrás a cím helyett a leírás elején: „Student's Book p. 51 Ex 1–2.” / „WB p. 46, Ex 3:” / „SB p. 51 –”
const SRC_LEAD = /^\s*(student'?s book|workbook|sb|wb)\s*,?\s*p(?:age|\.)?\s*(\d+(?:\s*[–-]\s*\d+)?)\s*,?\s*(ex(?:ercises?|\.)?\s*\d+(?:\s*(?:[–\-,&]|and)\s*\d+)*)?\s*(?:[.:–—-]\s*|$)/i
const SRC_IN_TITLE = /\b(SB|WB|student'?s book|workbook)\b|\bp\.\s*\d/i
// Claude ellenőrizendő jelölései („[ellenőrizd: WB p. 27]”) – a diákok nem láthatják, Kittinek külön jelezzük
const CHECK = /\s*\[(?:ellenőrizd|check)\b[^\]]*\]/gi
// a munkaforma többféle néven érkezhet: Org, Organisation (form), Interaction, Grouping, Work form, Mode, Munkaforma
const FIELD = /^\s*[-*•]?\s*(aim|activity|org|organi[sz]ation(?:\s*form)?|interaction(?:\s*pattern)?|grouping|work(?:ing)?\s*(?:form|mode)|mode|munkaforma|tags?|skills?|answers?|key|teacher(?:'s)?(?: notes?)?|notes?|equipment|materials?|why|how|board(?:\/prompt)?|prompt)\s*(?::|\s[–—]\s)\s*(.*)$/i
const FIELD_OF = {
  aim: 'aim', activity: 'activity', how: 'activity', board: 'activity', 'board/prompt': 'activity', prompt: 'activity',
  org: 'org', grouping: 'org', mode: 'org', munkaforma: 'org', tag: 'tags', tags: 'tags', skill: 'tags', skills: 'tags',
  equipment: 'equipment', material: 'equipment', materials: 'equipment', why: 'skip',
}
// answers, notes, teacher notes → kimarad
const fieldKey = (k) => (/^(organi[sz]ation|interaction|work)/i.test(k) ? 'org' : FIELD_OF[k.toLowerCase()] || 'skip')

const clean = (line) => line.replace(/\*\*|__/g, '').replace(/^\s*#{1,6}\s*/, '').replace(/\s+$/, '')

// Kréta-házi szöveg → { aim, activity }: az első „Homework for …” sor elhagyható (az app tudja a dátumot),
// a könyv/oldal sora lesz a cím, ha van ilyen
export function homeworkFromText(lines) {
  const ls = [...lines]
  while (ls.length && !ls[0].trim()) ls.shift()
  if (ls[0] && /^\s*homework\b.*\bfor\b/i.test(ls[0])) ls.shift()
  while (ls.length && !ls[0].trim()) ls.shift()
  let aim = ''
  if (ls[0] && /(student'?s book|workbook|\bSB\b|\bWB\b|p\.\s*\d)/i.test(ls[0]) && !/^\s*[-*•]/.test(ls[0])) aim = ls.shift().trim()
  return { aim, activity: tidy(ls) }
}

function tidy(lines) {
  const out = []
  for (const l of lines) {
    const t = l.replace(/^\s{2,}(?=\S)/, '') // a beillesztett behúzás eltávolítása (a felsorolásjel megmarad)
    if (!t.trim() && (!out.length || !out[out.length - 1].trim())) continue
    out.push(t.trimEnd())
  }
  while (out.length && !out[out.length - 1].trim()) out.pop()
  return out.join('\n')
}

export function parsePastedPlan(raw) {
  const lines = String(raw || '').replace(/\r\n?/g, '\n').split('\n')
    .filter((l) => !/^\s*```/.test(l))
    .map(clean)
  const checks = []
  for (let i = 0; i < lines.length; i++) {
    lines[i] = lines[i].replace(CHECK, (m) => {
      const t = m.trim().slice(1, -1).replace(/^(ellenőrizd|check)\s*:?\s*/i, '').trim()
      if (t) checks.push(t)
      return ''
    })
  }
  const steps = []
  let title = ''
  let cur = null
  let field = null
  let started = false
  const buf = () => { cur._lines ||= { activity: [], aim: [], equipment: [] }; return cur._lines }

  for (const line of lines) {
    if (started && /^\s*(-{3,}|_{3,}|\*{3,})\s*$/.test(line)) break // a terv utáni magyar megjegyzés
    const h = line.match(HEAD)
    const hRole = h && roleOfTitle(h[2])
    if (h && (h[1] || hRole)) {
      started = true
      cur = { role: hRole, title: h[2].trim(), minutes: Number(h[3]), org: '', tags: [] }
      steps.push(cur); field = 'activity'
      continue
    }
    const x = line.match(EXTRA)
    if (x && started) {
      cur = { role: 'extra', title: '', minutes: 0, org: 'individual', tags: [] }
      steps.push(cur); field = 'activity'
      const v = (x[2] || '').trim()
      if (v) (x[1] === ':' ? buf().activity : buf().aim).push(v)
      continue
    }
    if (!started) {
      if (!title && line.trim() && !FIELD.test(line) && !/^\s*homework\b.*\bfor\b/i.test(line)) {
        title = line.replace(/\s*[·|]\s*\d{1,3}\s*['’′]?\s*(min\w*)?\s*$/i, '').trim()
      }
      continue
    }
    const f = line.match(FIELD)
    if (f) {
      field = fieldKey(f[1])
      const v = f[2].trim()
      if (field === 'org') cur.org = orgOf(v) || cur.org
      else if (field === 'tags') cur.tags = [...new Set([...cur.tags, ...tagsOf(v)])]
      else if (field !== 'skip' && v) buf()[field].push(v)
      // az Org / Tags egysoros: ami utána jön (pl. a házi feladatsorai az „Org: Frontal” alatt), az ismét a leírás
      if (field === 'org' || field === 'tags') field = 'activity'
      continue
    }
    if (field && field !== 'skip') buf()[field].push(line)
  }

  const items = steps.map((s) => {
    const l = s._lines || { activity: [], aim: [], equipment: [] }
    let aim = l.aim.join(' ').trim()
    let activity = tidy(l.activity)
    if (s.role === 'homework') {
      const hw = homeworkFromText(l.activity)
      activity = hw.activity
      aim = aim || hw.aim
    }
    // saját feladatnál a fejléc a cím; fix lépésnél a fejléc csak a szerep neve
    if (!s.role) aim = s.title.replace(/^task\s*\d*\s*[:–-]\s*/i, '') || aim
    // ha a forrás nem a fejlécben, hanem a leírás elején áll („Student's Book p. 51 Ex 3. Read …”),
    // átkerül a címbe („Read and check – SB p. 51 Ex 3”), a diákszövegből pedig kimarad
    if (!s.role && aim && !SRC_IN_TITLE.test(aim)) {
      const m = activity.match(SRC_LEAD)
      if (m) {
        const book = /^w/i.test(m[1]) ? 'WB' : 'SB'
        aim = `${aim} – ${book} p. ${m[2]}${m[3] ? ` ${m[3].replace(/^ex(?:ercises?|\.)?\s*/i, 'Ex ').trim()}` : ''}`
        activity = activity.slice(m[0].length).replace(/^\s+/, '')
      }
    }
    return {
      role: s.role, aim, activity, minutes: s.minutes,
      org: s.org, tags: s.role ? [] : s.tags, equipment: l.equipment.join(' ').trim(),
    }
  })

  if (!items.length) {
    // nincs lépés: Kréta-házi? (Homework for … / Ex 2: … sorok)
    const text = lines.join('\n')
    if (/^\s*homework\b.*\bfor\b/im.test(text) || /^\s*[-*•]\s*ex(ercise)?\s*\d/im.test(text)) {
      const hw = homeworkFromText(lines)
      if (hw.activity || hw.aim) return { title: '', items: [{ role: 'homework', aim: hw.aim, activity: hw.activity, minutes: null, org: '', tags: [], equipment: '' }], kind: 'homework', checks }
    }
    return { title: '', items: [], kind: 'empty', checks }
  }
  const own = items.filter((it) => !it.role).length
  return { title, items, kind: own > 0 || items.length >= 3 ? 'plan' : 'steps', checks }
}

const hasContent = (it) => Boolean((it.aim || '').trim() || (it.activity || '').trim() || it.resources?.length)

// A beolvasott lépések alkalmazása egy (withSkeleton-nal kiegészített) tervre.
//  - 'plan': a terv lépései lecserélődnek (a fix lépések azonosítója és fájljai megmaradnak; a szorgalmi is)
//  - 'steps' / 'homework': csak a megadott lépések frissülnek / kerülnek be (Next homework / Self-reflection elé)
export function applyPasted(plan0, parsed) {
  // a beillesztett fix lépések (pl. Next homework) akkor is a saját helyükre kerülnek, ha ennél az óránál
  // korábban törölve voltak: visszatesszük őket a vázba, és azt töltjük ki (különben üres másolat is maradna)
  const roles0 = new Set(parsed.items.map((p) => p.role).filter(Boolean))
  const plan = withSkeleton({ ...plan0, drop: (plan0.drop || []).filter((r) => !roles0.has(r)) })
  const old = plan.items || []
  const byRole = (r) => old.find((x) => x.role === r)
  const fill = (base, p) => {
    const out = { ...base }
    if (p.aim && !(base.role === 'attendance' || base.role === 'reflection')) out.aim = p.aim
    if (p.activity) out.activity = p.activity
    if (Number.isFinite(p.minutes) && p.minutes >= 0) out.minutes = p.minutes
    if (p.org) out.org = p.org
    if (p.equipment) out.equipment = p.equipment
    if (!base.role && p.tags?.length) out.tags = p.tags
    return out
  }
  const fresh = (p) => fill({ ...newItem(), org: p.org || '', tags: p.tags || [] }, p)
  const roles = new Set(parsed.items.map((p) => p.role).filter(Boolean))
  const drop = (plan.drop || []).filter((r) => !roles.has(r))

  if (parsed.kind === 'plan') {
    const used = new Set()
    const items = parsed.items.map((p) => {
      const base = p.role && !used.has(p.role) ? byRole(p.role) : null
      if (base) { used.add(p.role); return fill(base, p) }
      if (p.role === 'homework') return { ...fresh(p), tags: ['homework'] } // második házi
      return fresh({ ...p, role: null })
    })
    // a be nem illesztett, de tartalommal bíró fix lépések (pl. szorgalmi) megmaradnak
    for (const it of old) {
      if (!it.role || used.has(it.role) || !hasContent(it)) continue
      const refl = items.findIndex((x) => x.role === 'reflection')
      items.splice(it.role === 'reflection' || refl < 0 ? items.length : refl, 0, it)
    }
    return { ...plan, title: parsed.title || plan.title || '', items, drop }
  }

  let items = [...old]
  for (const p of parsed.items) {
    const base = p.role && items.find((x) => x.role === p.role)
    if (base) { items = items.map((x) => (x === base ? fill(x, p) : x)); continue }
    const it = p.role === 'homework' ? { ...fresh(p), tags: ['homework'] } : fresh({ ...p, role: null })
    const at = ['homework', 'reflection'].map((r) => items.findIndex((x) => x.role === r)).find((i) => i >= 0)
    items.splice(at ?? items.length, 0, it)
  }
  return { ...plan, title: plan.title || parsed.title || '', items, drop }
}

// Átadás más nézetből (pl. a dosszié óravázlata) az óratervező „Paste from Claude” mezőjébe
let pendingPlan = null
export function handoffPlan(text) {
  pendingPlan = String(text || '')
  window.dispatchEvent(new Event('cr-plan-handoff'))
}
export function takeHandoff() { const t = pendingPlan; pendingPlan = null; return t }
