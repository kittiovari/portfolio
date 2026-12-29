// A diákok saját munkáinak közös logikája (szorgalmi beadás, kiváltság-kérés):
// személyes kódos azonosítás, feladat-kulcs, automatikus javítás és a belőlük
// képzett pont-események. A pont-események NEM kerülnek az osztály dokumentumába:
// olvasáskor fésüljük rá (src: 'x'), a tanári mentés pedig kiszűri őket – így a
// tanár épp nyitva lévő (régebbi) példánya sem írhatja felül a diák beadását.
import crypto from 'node:crypto'
import { hasSession, json, clientIp } from './security.mjs'
import { loadClass, loadWork, STUDENT_ID } from './classroomStore.mjs'
import { lockedFor, registerFailure, registerSuccess } from './rateLimit.mjs'

const normCode = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12)
const same = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b))

// Személyes kód + (opcionálisan) a kiválasztott diák azonosítója → { doc, s } vagy { res }
// Feltétel: az osztály jelszavas munkamenete vagy tanári süti, és a helyes kód.
export async function authStudent(req, context, cls, body) {
  if (!hasSession(req, `language-${cls}`) && !hasSession(req, 'teacher')) return { res: json(401, { error: 'locked' }) }
  const code = normCode(body?.code)
  const area = `code-${cls}`
  const ip = clientIp(req, context)
  const wait = await lockedFor(ip, area)
  if (wait > 0) return { res: json(429, { error: 'locked', retryAfter: wait }, { 'Retry-After': String(wait) }) }
  const doc = await loadClass(cls)
  const want = typeof body?.id === 'string' ? body.id : null
  const found = code.length >= 6 ? (doc?.students || []).find((x) => x.code && same(normCode(x.code), code)) : null
  // a kód csak ahhoz a diákhoz nyit, akinek az avatarjára kattintottak
  const s = found && (!want || found.id === want) ? found : null
  if (!s) {
    const { remaining, lockedSeconds } = await registerFailure(ip, area)
    if (lockedSeconds) return { res: json(429, { error: 'locked', retryAfter: lockedSeconds }, { 'Retry-After': String(lockedSeconds) }) }
    return { res: json(401, { error: 'wrong', remaining }) }
  }
  await registerSuccess(ip, area)
  return { doc, s, ip }
}

// ── Szorgalmi feladat ──
// taskId = '<óra kulcsa>~<lépés azonosítója>' (óraterv lépése, role 'extra')
//        vagy 'x~<azonosító>' (önálló szorgalmi a tanári szekcióból: doc.extras); beállítás: item.xt
export const TASK_ID = /^(\d{4}-\d{2}-\d{2}(@\d{2}:\d{2})?|x)~[A-Za-z0-9_-]{1,40}$/
export function findTask(doc, taskId) {
  if (!TASK_ID.test(taskId || '')) return null
  const [key, itemId] = taskId.split('~')
  const item = key === 'x'
    ? (doc?.extras || []).find((e) => e.id === itemId)
    : (doc?.plans?.[key]?.items || []).find((it) => it.id === itemId && it.role === 'extra')
  return item ? { key, item, xt: cleanXt(item.xt) } : null
}
// Egyénileg kiosztott (önálló) szorgalmi: item.to = [diák-azonosítók]. Üres/hiányzó → az egész osztályé.
// A személyes feladat csak a címzett(ek) saját, kódos nézetében jelenik meg, és csak ők adhatják be.
export const assignedTo = (item) => (Array.isArray(item?.to) ? item.to.filter((x) => typeof x === 'string') : [])
export const isPersonal = (item) => assignedTo(item).length > 0
export const canSee = (item, sid) => !isPersonal(item) || assignedTo(item).includes(sid)
const cleanRes = (r) => (r.type === 'file'
  ? { id: r.id, type: 'file', fileId: r.fileId, name: r.name, mime: r.mime, size: r.size }
  : { id: r.id, type: 'link', url: r.url, name: r.name })
// a diákoknak kimenő feladatleírás – a megoldókulcs és a megoldás SOSEM megy ki
export const taskMeta = (xt) => {
  const x = cleanXt(xt)
  return { kinds: x.items.map((i) => (i.open ? 'o' : 'c')), px: x.px, py: x.py, steps: x.steps, skills: x.skills, topic: x.topic, current: x.current, gain: x.gain, hand: x.hand }
}
export const publicExtra = (e, personal = false) => ({
  id: e.id, role: 'extra', aim: e.aim || '', activity: e.activity || '', at: e.at || 0, unit: typeof e.unit === 'string' ? e.unit.slice(0, 40) : null,
  resources: (e.resources || []).map(cleanRes), task: taskMeta(e.xt), ...(personal ? { personal: true } : {}),
})
const XT_SKILLS = ['reading', 'listening', 'speaking', 'writing', 'grammar', 'pronunciation', 'vocabulary']
export function cleanXt(xt) {
  const items = Array.isArray(xt?.items) ? xt.items.slice(0, 60).map((x) => ({ a: String(x?.a || '').slice(0, 300), open: Boolean(x?.open) })) : []
  const n = (v, d) => (Number.isFinite(Number(v)) ? Math.max(0, Math.min(20, Math.round(Number(v)))) : d)
  // steps: hány állomást ér az útlevél-utazásban (1–5); skills / topic: miről szól (a diák ebből dönti el, mit fejleszt vele)
  const steps = Number.isFinite(Number(xt?.steps)) ? Math.max(1, Math.min(5, Math.round(Number(xt.steps)))) : 1
  const skills = (Array.isArray(xt?.skills) ? xt.skills : []).filter((k) => XT_SKILLS.includes(k)).slice(0, 4)
  const topic = String(xt?.topic || '').replace(/\s+/g, ' ').trim().slice(0, 30)
  // megoldás: a diák a beadás UTÁN látja (szöveg + fájlok); az osztály-nézetbe sosem kerül ki
  const solution = String(xt?.solution || '').replace(/\r\n?/g, '\n').slice(0, 4000)
  const sres = (Array.isArray(xt?.sres) ? xt.sres : []).slice(0, 6).filter((r) => r && typeof r.id === 'string').map((r) => (r.type === 'file'
    ? { id: String(r.id).slice(0, 40), type: 'file', fileId: String(r.fileId || '').slice(0, 40), name: String(r.name || '').slice(0, 120), mime: String(r.mime || '').slice(0, 80), size: Number(r.size) || 0 }
    : { id: String(r.id).slice(0, 40), type: 'link', url: String(r.url || '').slice(0, 500), name: String(r.name || '').slice(0, 120) }))
  // aktualitás: a tanár jelöli, hogy a feladat szinkronban van-e az aktuális tananyaggal (nincs határidő);
  // a nem aktuális feladatok az „Extra work archive”-ba kerülnek, és bármikor megnyithatók. A régi (határidős) feladat
  // addig aktuális, amíg a régi határideje le nem jár.
  const legacyDue = /^\d{4}-\d{2}-\d{2}$/.test(xt?.due || '') ? xt.due : ''
  const current = typeof xt?.current === 'boolean' ? xt.current : !legacyDue || legacyDue >= huToday()
  // gain: a javasolt szorgalmi joker (½ vagy 1), hand: mit kell beadni Teamsen (pl. „photo of the mind map”)
  const gain = Number(xt?.gain) === 0.5 ? 0.5 : Number(xt?.gain) === 1 ? 1 : null
  const hand = String(xt?.hand || '').replace(/\s+/g, ' ').trim().slice(0, 80)
  return { items, px: n(xt?.px, 1), py: n(xt?.py, 1), steps, skills, topic, solution, sres, current, gain, hand }
}

// kis- és nagybetű, szóköz és írásjel nem számít; '/' = elfogadható változatok
export const normAnswer = (s) => String(s || '').normalize('NFKC').toLowerCase()
  .replace(/[’‘`´]/g, "'").replace(/[^\p{L}\p{N}\s]/gu, '').replace(/\s+/g, ' ').trim()
export function checkAnswers(xt, answers) {
  return xt.items.map((it, i) => {
    if (it.open) return null
    const alts = it.a.split('/').map(normAnswer).filter(Boolean)
    const a = normAnswer(answers?.[i])
    return Boolean(a) && alts.includes(a)
  })
}

// határidő: a megadott nap végéig (magyar idő szerint)
const huToday = () => {
  const hu = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Budapest' }))
  const z = (n) => String(n).padStart(2, '0')
  return `${hu.getFullYear()}-${z(hu.getMonth() + 1)}-${z(hu.getDate())}`
}
// már nincs határidő: a beadás nem zárul le dátum szerint (csak a tanári elfogadás zár)
export const pastDue = () => false

// ── Pont-események a diák munkáiból ──
const h10 = (s) => crypto.createHash('sha256').update(s).digest('base64url').slice(0, 10)
const skillId = (doc, key) => [...(doc?.skills?.positive || []), ...(doc?.skills?.negative || [])].find((k) => k.key === key)?.id
export function workEvents(doc, sid, w) {
  const out = []
  const kx = skillId(doc, 'extra_hw'), kp = skillId(doc, 'perfect_hw')
  for (const [taskId, sub] of Object.entries(w?.subs || {})) {
    const base = { s: sid, l: sub.l, st: sub.st, sn: sub.sn || 'Extra task', src: 'x' }
    if (sub.draft) continue // még nincs leadva (csak a fotók vannak feltöltve)
    if (sub.subOk !== false) out.push({ ...base, id: `xs-${h10(taskId)}-${sid}`, k: kx, n: 'Extra task submitted', i: 'art:extra_hw', v: sub.px ?? 1, sp: sub.sp ?? 1, t: sub.at })
    if (sub.flaw) out.push({ ...base, id: `xf-${h10(taskId)}-${sid}`, k: kp, n: 'Flawless extra task', i: 'art:perfect_hw', v: sub.py ?? 1, t: sub.ft || sub.at })
  }
  for (const r of w?.reqs || []) {
    if (r.status !== 'approved') continue
    out.push({ id: `pr-${r.id}`, s: sid, n: `Privilege: ${r.name}`, i: 'art:ticket', v: -Math.abs(Number(r.cost) || 0) || 0, t: r.dt || r.at, src: 'x', redeem: true, ...(r.choice ? { dj: r.choice } : {}) })
  }
  return out
}
export function allWorkEvents(doc, map) {
  return Object.entries(map || {}).flatMap(([sid, w]) => ((doc?.students || []).some((s) => s.id === sid) ? workEvents(doc, sid, w) : []))
}
export const stripWorkEvents = (events = []) => events.filter((e) => e?.src !== 'x')

// ── Üzenetek (diák ↔ tanár, privát): w.msgs = [{ id, from: 's' | 't', text, at, read }] ──
export const MSG_MAX = 1000
export const MSG_THREAD_MAX = 300
export const cleanMsg = (t) => String(t ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, MSG_MAX)
export const pushMsg = (w, from, text) => {
  const m = { id: crypto.randomBytes(8).toString('base64url'), from, text, at: Date.now(), read: false }
  w.msgs = [...(w.msgs || []), m].slice(-MSG_THREAD_MAX)
  return m
}

// a diáknak visszaadott beadás (a nyitott kérdéseknél a tanár jelölése)
export const publicSub = (sub) => sub && ({
  a: sub.a || [], open: sub.open || '', photos: sub.photos || [], at: sub.at, upd: sub.upd,
  res: (sub.res || []).map((r, i) => (r == null ? (sub.marks?.[i] ?? null) : r)),
  checked: Boolean(sub.checked), flaw: Boolean(sub.flaw), subOk: sub.subOk !== false, px: sub.px, py: sub.py, sp: sub.sp ?? 1, first: Boolean(sub.first), draft: Boolean(sub.draft), paper: Boolean(sub.paper), pdel: sub.pdel || null,
})

// A diákok munkáinak beolvasása párhuzamosan (egyszerre 8 blob), időkerettel: egy nagy osztálynál
// az egymás utáni olvasás kifuthatott a Netlify-függvény időkorlátjából, és a tanári oldal nem töltött be.
// budgetMs után a még be nem olvasott diákokat kihagyja (az oldal így mindig betölt).
export async function loadAllWorkFast(cls, ids, { budgetMs = 4000, concurrency = 8 } = {}) {
  const list = (ids || []).filter((id) => STUDENT_ID.test(id))
  const out = {}
  const deadline = Date.now() + budgetMs
  let i = 0
  let complete = true
  const worker = async () => {
    while (i < list.length) {
      if (Date.now() > deadline) { complete = false; return }
      const sid = list[i++]
      try {
        const w = await loadWork(cls, sid)
        if (Object.keys(w.subs).length || w.reqs.length || w.msgs.length) out[sid] = w
      } catch { /* egy hibás blob ne akassza meg a többit */ }
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, list.length || 1) }, worker))
  return Object.defineProperty(out, 'complete', { value: complete, enumerable: false })
}
