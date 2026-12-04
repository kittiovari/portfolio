// GET /api/schedules → [{ id, label, schedule }] – az összes (nem elrejtett) osztály heti órarendje.
// Csak tanári munkamenet-sütivel: a tanári órarendhez kell (egy osztály nézetében a többi osztály
// óráit is mutatjuk, módosíthatatlanul).
import { hasSession, json } from '../lib/security.mjs'
import { loadRegistry, loadClass } from '../lib/classroomStore.mjs'

export default async (req) => {
  if (req.method !== 'GET') return json(405, { error: 'method' }, { Allow: 'GET' })
  if (!hasSession(req, 'teacher')) return json(401, { error: 'locked' })
  const list = (await loadRegistry()).filter((c) => !c.archived)
  const classes = await Promise.all(list.map(async (c) => {
    const doc = await loadClass(c.id).catch(() => null)
    const schedule = (doc?.schedule || []).map((s) => ({ id: s.id, day: s.day, ...(Number.isInteger(s.period) ? { period: s.period } : { time: s.time }) }))
    return { id: c.id, label: c.label, schedule }
  }))
  return json(200, { classes }, { 'Cache-Control': 'no-store', Vary: 'Cookie' })
}

export const config = { path: '/api/schedules' }
