// POST /api/studentview/:cls  { code } – egy diák SAJÁT, teljes riportja.
// Feltétel: az osztály jelszavával (language-<cls>) vagy tanárként belépve,
// ÉS a tanártól kapott személyes kód. Csak annak az egy diáknak az adatai
// kerülnek ki (a negatív bejegyzésekkel, E-Kréta-számlálókkal együtt).
// Rossz kódra ugyanaz a próbálkozáskorlát érvényes, mint a jelszavaknál.
import { json, sameOrigin } from '../lib/security.mjs'
import { isClass, loadArchive, loadAvatars, saveAvatars, cleanAvatar, loadWork } from '../lib/classroomStore.mjs'
import { authStudent, workEvents, publicSub, publicExtra, assignedTo, allWorkEvents, loadAllWorkFast } from '../lib/studentWork.mjs'
import { trackOf, trackFor, trackOpts, STEPS } from '../../src/classroom/track.js'
import { resultsFor } from '../../src/classroom/results.js'
import { levelIndex, positiveTotal, avatarAllowed } from '../../src/classroom/levels.js'

export default async (req, context) => {
  if (req.method !== 'POST') return json(405, { error: 'method' }, { Allow: 'POST' })
  if (!sameOrigin(req)) return json(403, { error: 'origin' })
  const cls = context?.params?.cls
  if (!(await isClass(cls))) return json(404, { error: 'class' })

  let body
  try { body = await req.json() } catch { return json(400, { error: 'body' }) }

  try {
    const auth = await authStudent(req, context, cls, body)
    if (auth.res) return auth.res
    const { doc, s } = auth
    const avatars = await loadAvatars(cls)
    const past = []
    for (const y of doc.previousYears || []) {
      const a = await loadArchive(cls, y).catch(() => null)
      if (a) past.push(...(a.events || []).filter((e) => e.s === s.id))
    }
    const work = await loadWork(cls, s.id)
    const all = [...past, ...(doc.events || []).filter((e) => e.src !== 'x'), ...workEvents(doc, s.id, work)].filter((e) => e.s === s.id)
    // a saját avatar módosítása (csak érvényes értékekkel; a szinthez kötött elemek csak
    // a szint elérése után – kivéve, ha a tanár már beállította neki)
    if (body?.avatar !== undefined) {
      const a = cleanAvatar(body.avatar)
      if (!a) return json(400, { error: 'avatar' })
      const current = avatars[s.id]?.a || s.avatar || {}
      if (!avatarAllowed(a, levelIndex(positiveTotal(all)), current)) return json(403, { error: 'level' })
      avatars[s.id] = { a, prev: avatars[s.id]?.a || s.avatar || null, at: Date.now() }
      await saveAvatars(cls, avatars)
      return json(200, { ok: true, avatar: a }, { 'Cache-Control': 'no-store' })
    }
    const events = all
      .map((e) => ({ id: e.id, s: e.s, k: e.k, n: e.n, i: e.i, v: e.v, t: e.t, l: e.l, sn: e.sn, auto: e.auto, redeem: e.redeem, src: e.src, sp: e.sp, xw: e.xw, tr: e.tr, jk: e.jk, jt: e.jt }))
    // a saját pálya: a szerver számolja az EGÉSZ csoport bejegyzéseiből (a régi pontok átszámolásához kell,
    // ki volt az óra legjobbjai között) – a diák csak a saját eredményét kapja meg
    let track = null
    let near = []
    try {
      const ids = new Set((doc.students || []).map((x) => x.id))
      const others = await loadAllWorkFast(cls, [...ids].filter((x) => x !== s.id), { budgetMs: 2500 }).catch(() => ({}))
      const classEvents = [...(doc.events || []).filter((e) => e.src !== 'x' && ids.has(e.s)), ...allWorkEvents(doc, { ...others, [s.id]: work })]
      const map = trackOf(classEvents, trackOpts(doc))
      const st = trackFor(map, s.id)
      track = { ...st, history: st.history.map(({ fixId, ...x }) => x) }
      // a pályán csak a hozzá legközelebb álló néhány diák látszik – név és azonosító nélkül
      const dist = (x) => x.finishes * STEPS + x.pos
      const meAt = dist(st)
      near = (doc.students || []).filter((x) => x.id !== s.id)
        .map((x) => { const o = trackFor(map, x.id); return { pos: o.pos, finishes: o.finishes, avatar: avatars[x.id]?.a || x.avatar, d: dist(o) - meAt } })
        .sort((a, b) => Math.abs(a.d) - Math.abs(b.d)).slice(0, 4)
        .map(({ d, ...x }) => ({ ...x, ahead: d > 0 }))
    } catch (err) { console.error('track failed', cls, err?.message) }
    const attendance = Object.entries(doc.attendance || {})
      .filter(([, m]) => m?.[s.id]).map(([date, m]) => ({ date, status: m[s.id] }))
    const subs = Object.fromEntries(Object.entries(work.subs).map(([k, v]) => [k, publicSub(v)]))
    // csak neki kiosztott szorgalmik (a közös osztálynézetben nem látszanak)
    const extraTasks = (doc.extras || []).filter((e) => assignedTo(e).includes(s.id) && ((e.aim || '').trim() || e.xt)).map((e) => publicExtra(e, true))
    return json(200, { id: s.id, avatar: avatars[s.id]?.a || s.avatar, events, track, near, results: resultsFor(doc, s.id), resets: doc.resets?.[s.id] || {}, attendance, subs, reqs: work.reqs, msgs: work.msgs || [], extraTasks }, { 'Cache-Control': 'no-store' })
  } catch (err) {
    console.error('studentview failed', cls, err?.message)
    return json(500, { error: 'store' })
  }
}

export const config = { path: '/api/studentview/:cls' }
