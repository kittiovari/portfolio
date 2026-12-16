// A diákok saját munkái – szorgalmi feladat beadása (+ fotók) és kiváltság-kérés
//   POST /api/studentwork/:cls  { code, id, action, … }        – diák, személyes kóddal
//        action: submit { task, answers[], open } | photo { task, data(base64 JPEG) }
//                delphoto { task, photo } | getphoto { task, photo }
//                request { pid, choice? } | cancel { req }
//   GET  /api/studentwork/:cls                                 – tanár: minden beadás és kérés
//   GET  /api/studentwork/:cls?photo=<id>                      – tanár: egy beadott fotó
//   POST /api/studentwork/:cls  { action: 'mark', sid, task, subOk?, flaw?, marks?, checked? } – tanár
//   POST /api/studentwork/:cls  { action: 'decide', sid, req, approve }                         – tanár
//   POST /api/studentwork/:cls  { action: 'purge', sid, task }   – tanár: a beadás végleges törlése (fotókkal, lépésekkel)
//   POST /api/studentwork/:cls  { code, id, action: 'msg', text } | { action: 'msgread' }       – diák: privát üzenet a tanárnak / a válaszok olvasottra
//   POST /api/studentwork/:cls  { action: 'reply', sid, text } | { action: 'tread', sid } | { action: 'mdel', sid, mid } – tanár: válasz / olvasottra / törlés
// Minden diákadat titkosítva, diákonként külön blobban (classroomStore: work-<cls>-<id>).
// Pont csak a beadásért / hibátlanért / beváltásért keletkezik, és csak az adott diák látja.
// MI-alapú javítás nincs: a zárt kérdéseket egyszerű szövegegyezés ellenőrzi.
import crypto from 'node:crypto'
import { hasSession, json, sameOrigin } from '../lib/security.mjs'
import { isClass, loadClass, loadWork, saveWork, savePhoto, loadPhoto, deletePhoto, PHOTO_ID, STUDENT_ID } from '../lib/classroomStore.mjs'
import { allowHit } from '../lib/rateLimit.mjs'
import { notifyTeacher, notifyStudent } from '../lib/mail.mjs'
import { loadRegistry } from '../lib/classroomStore.mjs'
import { privilegesOf, levelOf } from '../lib/privileges.mjs'
import { cleanMsg, pushMsg, authStudent, findTask, checkAnswers, pastDue, allWorkEvents, workEvents, publicSub, TASK_ID, loadAllWorkFast, canSee } from '../lib/studentWork.mjs'

// új beadás (vagy fotós piszkozat) a feladat jelenlegi beállításai szerint
const newSub = (t, now, extra = {}) => ({
  at: now, l: t.key === 'x' ? null : t.key, st: t.item.id, sn: `Extra task${(t.item.aim || '').trim() ? `: ${t.item.aim.trim().slice(0, 80)}` : ''}`,
  px: t.xt.px, py: t.xt.py, sp: t.xt.steps, photos: [], ps: {}, ...extra,
})
const labelOf = async (cls) => (await loadRegistry().catch(() => [])).find((c) => c.id === cls)?.label || cls.toUpperCase()
const MAX_BODY = 3.4 * 1024 * 1024 // egy fotó base64-ben + tartalék
const MAX_PHOTO = 2.3 * 1024 * 1024 // a kliens 1 MB körülire tömöríti; ez csak a biztonsági korlát
const MAX_PHOTOS = 10 // több oldalas feladathoz
const MAX_TOTAL = 9 * 1024 * 1024 // egy beadás összes fotója
const isJpeg = (b) => b.length > 4 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff

const editable = (sub, xt) => !sub?.checked && !pastDue(xt)

export default async (req, context) => {
  const cls = context?.params?.cls
  if (!(await isClass(cls))) return json(404, { error: 'class' })
  const teacher = hasSession(req, 'teacher')

  try {
    // ── tanár: lista és fotó ──
    if (req.method === 'GET') {
      if (!teacher) return json(401, { error: 'locked' })
      const photo = new URL(req.url).searchParams.get('photo')
      if (photo) {
        if (!PHOTO_ID.test(photo)) return json(404, { error: 'photo' })
        const data = await loadPhoto(cls, photo)
        if (!data) return json(404, { error: 'photo' })
        return new Response(data, { status: 200, headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=86400', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox" } })
      }
      const doc = await loadClass(cls)
      const work = await loadAllWorkFast(cls, (doc?.students || []).map((s) => s.id), { budgetMs: 6000 })
      return json(200, { work, events: allWorkEvents(doc, work) }, { 'Cache-Control': 'no-store' })
    }
    if (req.method !== 'POST') return json(405, { error: 'method' }, { Allow: 'GET, POST' })
    if (!sameOrigin(req)) return json(403, { error: 'origin' })
    if (Number(req.headers.get('content-length') || 0) > MAX_BODY) return json(413, { error: 'too-large' })
    const raw = Buffer.from(await req.arrayBuffer())
    if (raw.length > MAX_BODY) return json(413, { error: 'too-large' })
    let body
    try { body = JSON.parse(raw.toString('utf8')) } catch { return json(400, { error: 'body' }) }

    // ── tanár: javítás / jóváhagyás ──
    if (['mark', 'decide', 'reply', 'tread', 'mdel', 'paper', 'accept', 'reject', 'purge'].includes(body?.action)) {
      if (!teacher) return json(401, { error: 'locked' })
      const sid = String(body.sid || '')
      if (!STUDENT_ID.test(sid)) return json(400, { error: 'student' })
      const doc = await loadClass(cls)
      if (!(doc?.students || []).some((s) => s.id === sid)) return json(404, { error: 'student' })
      const w = await loadWork(cls, sid)
      if (body.action === 'mark') {
        const sub = w.subs[body.task]
        if (!sub) return json(404, { error: 'task' })
        if (typeof body.subOk === 'boolean') sub.subOk = body.subOk
        if (typeof body.flaw === 'boolean') { sub.flaw = body.flaw; sub.ft = body.flaw ? Date.now() : null }
        if (body.marks && typeof body.marks === 'object') {
          sub.marks = { ...(sub.marks || {}) }
          for (const [i, v] of Object.entries(body.marks)) if (/^\d{1,2}$/.test(i)) { if (v === null) delete sub.marks[i]; else sub.marks[i] = Boolean(v) }
        }
        if (typeof body.checked === 'boolean') sub.checked = body.checked
        else sub.checked = true // bármilyen tanári jelölés lezárja a beadást
      } else if (body.action === 'paper' || body.action === 'accept' || body.action === 'reject') {
        const taskId = String(body.task || '')
        if (!TASK_ID.test(taskId)) return json(400, { error: 'task' })
        const now = Date.now()
        let sub = w.subs[taskId]
        if (body.action === 'paper') {
          // papíron leadta: a tanár látta a munkát, fotó nem kell; a lépések azonnal végleges
          const t = findTask(doc, taskId)
          if (!t) return json(404, { error: 'task' })
          if (!sub) sub = newSub(t, now)
          for (const p of sub.photos || []) await deletePhoto(cls, p).catch(() => {})
          Object.assign(sub, { photos: [], ps: {}, paper: true, draft: false, checked: true, subOk: true, at: sub.draft || !sub.at ? now : sub.at, upd: now, px: t.xt.px, py: t.xt.py, sp: t.xt.steps, a: [], open: '', res: [] })
          w.subs[taskId] = sub
        } else {
          // elfogadás / elutasítás: a fotók törlődnek (csak addig kellenek, amíg a tanár átnézi)
          if (!sub) return json(404, { error: 'task' })
          for (const p of sub.photos || []) await deletePhoto(cls, p).catch(() => {})
          Object.assign(sub, { photos: [], ps: {}, checked: true, subOk: body.action === 'accept', pdel: now, upd: now })
        }
      } else if (body.action === 'purge') {
        // végleges törlés: a beadás, a fotói és a belőle képzett pontok/lépések is eltűnnek
        const taskId = String(body.task || '')
        const sub = w.subs[taskId]
        if (!sub) return json(404, { error: 'task' })
        for (const p of sub.photos || []) await deletePhoto(cls, p).catch(() => {})
        delete w.subs[taskId]
      } else if (body.action === 'reply') {
        const text = cleanMsg(body.text)
        if (!text) return json(400, { error: 'text' })
        pushMsg(w, 't', text)
        const stu = (doc?.students || []).find((x) => x.id === sid)
        if (stu) await notifyStudent({ cls, label: await labelOf(cls), student: stu, w }).catch(() => {})
      } else if (body.action === 'tread') {
        w.msgs = (w.msgs || []).map((m) => (m.from === 's' && !m.read ? { ...m, read: true } : m))
      } else if (body.action === 'mdel') {
        w.msgs = (w.msgs || []).filter((m) => m.id !== body.mid)
      } else {
        const r = w.reqs.find((x) => x.id === body.req)
        if (!r || r.status !== 'pending') return json(404, { error: 'request' })
        r.status = body.approve ? 'approved' : 'declined'
        r.dt = Date.now()
      }
      await saveWork(cls, sid, w)
      return json(200, { ok: true, work: w, events: workEvents(doc, sid, w) })
    }

    // ── diák: személyes kóddal ──
    const auth = await authStudent(req, context, cls, body)
    if (auth.res) return auth.res
    const { doc, s } = auth
    if (!(await allowHit(`${cls}|${s.id}`, 'studentwork', 60, 600))) return json(429, { error: 'slow-down', retryAfter: 600 })
    const w = await loadWork(cls, s.id)
    const action = body?.action

    if (['submit', 'photo', 'delphoto', 'getphoto', 'reorder', 'getsolution'].includes(action)) {
      const taskId = String(body.task || '')
      if (!TASK_ID.test(taskId)) return json(400, { error: 'task' })
      const t = findTask(doc, taskId)
      // egyénileg kiosztott szorgalmit csak a címzett nyithat meg / adhat be
      if (!t || !canSee(t.item, s.id)) return json(404, { error: 'task' })
      let sub = w.subs[taskId]

      if (action === 'getphoto') {
        if (!sub?.photos?.includes(body.photo) || !PHOTO_ID.test(body.photo)) return json(404, { error: 'photo' })
        const data = await loadPhoto(cls, body.photo)
        return data ? new Response(data, { status: 200, headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } }) : json(404, { error: 'photo' })
      }
      // a megoldás csak a leadás UTÁN látszik (a diák ebből ellenőrzi a saját munkáját)
      if (action === 'getsolution') {
        if (!sub || sub.draft) return json(403, { error: 'submit-first' })
        return json(200, { ok: true, solution: t.xt.solution || '', files: t.xt.sres || [] }, { 'Cache-Control': 'no-store' })
      }
      // fotós beadás: nincs begépelt kulcs – a fotó a bizonyíték
      const photoMode = t.xt.items.length === 0
      if (sub && !editable(sub, t.xt)) return json(409, { error: sub.checked ? 'checked' : 'closed', sub: publicSub(sub) })
      if (!sub && pastDue(t.xt)) return json(409, { error: 'closed' })

      if (action === 'submit' && photoMode) {
        if (!sub || !(sub.photos || []).length) return json(409, { error: 'photo-required', sub: sub ? publicSub(sub) : null })
        const now = Date.now()
        if (sub.draft) Object.assign(sub, { draft: false, at: now, px: t.xt.px, py: t.xt.py, sp: t.xt.steps })
        Object.assign(sub, { a: [], res: [], open: String(body.open ?? '').slice(0, 500), upd: now })
        w.subs[taskId] = sub
        await saveWork(cls, s.id, w)
        return json(200, { ok: true, sub: publicSub(sub), events: workEvents(doc, s.id, w) })
      }
      if (action === 'submit') {
        const answers = Array.isArray(body.answers) ? body.answers.slice(0, t.xt.items.length).map((x) => String(x ?? '').slice(0, 300)) : []
        const openText = String(body.open ?? '').slice(0, 5000)
        const res = checkAnswers(t.xt, answers)
        const now = Date.now()
        if (!sub) {
          const closed = res.filter((r) => r !== null)
          const hasOpen = res.some((r) => r === null)
          // automatikus „hibátlan”: csak az első beadásnál, ha minden zárt kérdés jó és nincs nyitott
          const auto = closed.length > 0 && !hasOpen && closed.every(Boolean)
          sub = {
            at: now, l: t.key === 'x' ? null : t.key, st: t.item.id, sn: `Extra task${(t.item.aim || '').trim() ? `: ${t.item.aim.trim().slice(0, 80)}` : ''}`,
            px: t.xt.px, py: t.xt.py, sp: t.xt.steps, photos: [], first: auto, ...(auto ? { flaw: true, ft: now } : {}),
          }
        }
        Object.assign(sub, { a: answers, open: openText, res, upd: now })
        w.subs[taskId] = sub
        await saveWork(cls, s.id, w)
        return json(200, { ok: true, sub: publicSub(sub), events: workEvents(doc, s.id, w) })
      }
      if (!sub && action === 'photo' && photoMode) {
        sub = newSub(t, Date.now(), { draft: true })
        w.subs[taskId] = sub
      }
      if (!sub) return json(409, { error: 'submit-first' })
      if (action === 'reorder') {
        const order = Array.isArray(body.order) ? body.order.map(String) : []
        const cur = sub.photos || []
        if (order.length !== cur.length || !order.every((p) => cur.includes(p)) || new Set(order).size !== order.length) return json(400, { error: 'order' })
        sub.photos = order
        sub.upd = Date.now()
        await saveWork(cls, s.id, w)
        return json(200, { ok: true, sub: publicSub(sub) })
      }
      if (action === 'photo') {
        if ((sub.photos || []).length >= MAX_PHOTOS) return json(409, { error: 'max-photos' })
        const data = Buffer.from(String(body.data || ''), 'base64')
        if (!data.length || data.length > MAX_PHOTO) return json(413, { error: 'photo-size' })
        if (!isJpeg(data)) return json(415, { error: 'photo-type' })
        const used = Object.values(sub.ps || {}).reduce((a, n) => a + (Number(n) || 0), 0)
        if (used + data.length > MAX_TOTAL) return json(413, { error: 'photo-total' })
        const id = 'p' + crypto.randomBytes(15).toString('base64url')
        await savePhoto(cls, id, data)
        sub.photos = [...(sub.photos || []), id]
        sub.ps = { ...(sub.ps || {}), [id]: data.length }
        sub.upd = Date.now()
        await saveWork(cls, s.id, w)
        return json(200, { ok: true, sub: publicSub(sub) })
      }
      if (action === 'delphoto') {
        if (!sub.photos?.includes(body.photo)) return json(404, { error: 'photo' })
        if (photoMode && !sub.draft && sub.photos.length <= 1) return json(409, { error: 'photo-required', sub: publicSub(sub) })
        await deletePhoto(cls, body.photo).catch(() => {})
        sub.photos = sub.photos.filter((p) => p !== body.photo)
        if (sub.ps) { const { [body.photo]: _drop, ...rest } = sub.ps; sub.ps = rest } // eslint-disable-line no-unused-vars
        sub.upd = Date.now()
        await saveWork(cls, s.id, w)
        return json(200, { ok: true, sub: publicSub(sub) })
      }
    }

    // ── üzenet a tanárnak (privát; csak a diák és a tanár látja) ──
    if (action === 'msg') {
      if (!(await allowHit(`${cls}|${s.id}`, 'studentmsg', 30, 3600))) return json(429, { error: 'slow-down', retryAfter: 3600 })
      const text = cleanMsg(body.text)
      if (!text) return json(400, { error: 'text' })
      pushMsg(w, 's', text)
      await notifyTeacher({ cls, label: await labelOf(cls), student: s, w }).catch(() => {})
      await saveWork(cls, s.id, w)
      return json(200, { ok: true, msgs: w.msgs })
    }
    if (action === 'msgread') {
      w.msgs = (w.msgs || []).map((m) => (m.from === 't' && !m.read ? { ...m, read: true } : m))
      await saveWork(cls, s.id, w)
      return json(200, { ok: true, msgs: w.msgs })
    }

    // ── kiváltság-kérés ──
    if (action === 'request') {
      const p = privilegesOf(doc).find((x) => x.id === body.pid)
      if (!p) return json(404, { error: 'privilege' })
      if (w.reqs.filter((r) => r.status === 'pending').length >= 3) return json(409, { error: 'too-many' })
      const level = await levelOf(cls, doc, s.id, w)
      if (level < p.level) return json(409, { error: 'level', need: p.level })
      const choice = p.dj && ['relax', 'active'].includes(body.choice) ? body.choice : undefined
      w.reqs = [...w.reqs.slice(-40), { id: crypto.randomBytes(8).toString('base64url'), pid: p.id, name: p.name, level: p.level, at: Date.now(), status: 'pending', ...(choice ? { choice } : {}) }]
      await saveWork(cls, s.id, w)
      return json(200, { ok: true, reqs: w.reqs })
    }
    if (action === 'cancel') {
      const r = w.reqs.find((x) => x.id === body.req && x.status === 'pending')
      if (!r) return json(404, { error: 'request' })
      w.reqs = w.reqs.filter((x) => x !== r)
      await saveWork(cls, s.id, w)
      return json(200, { ok: true, reqs: w.reqs })
    }
    return json(400, { error: 'action' })
  } catch (err) {
    console.error('studentwork failed', cls, err?.message)
    return json(500, { error: 'store' })
  }
}

export const config = { path: '/api/studentwork/:cls' }
