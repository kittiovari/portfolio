// GET /api/learn/:cls?key=read:R3A-B1 – egy, a tanár által KIADOTT anyag a diáknak (az osztály jelszavával vagy tanárként).
// Ami nincs kiadva, azt diák-munkamenettel nem adjuk ki (404) – így URL-ből sem érhető el.
import { hasSession, json } from '../lib/security.mjs'
import { isClass, loadClass } from '../lib/classroomStore.mjs'
import { learnItem } from '../lib/learn.mjs'

export default async (req, context) => {
  if (req.method !== 'GET') return json(405, { error: 'method' }, { Allow: 'GET' })
  const cls = context?.params?.cls
  if (!(await isClass(cls))) return json(404, { error: 'class' })
  const teacher = hasSession(req, 'teacher')
  if (!teacher && !hasSession(req, `language-${cls}`)) return json(401, { error: 'locked' })
  const key = new URL(req.url).searchParams.get('key') || ''
  try {
    if (!teacher) {
      const doc = await loadClass(cls)
      if (!doc?.share?.items?.[key]) return json(404, { error: 'not-shared' })
    }
    const item = learnItem(key)
    return item ? json(200, item, { 'Cache-Control': 'private, no-store', Vary: 'Cookie' }) : json(404, { error: 'unknown' })
  } catch {
    return json(500, { error: 'store' })
  }
}

export const config = { path: '/api/learn/:cls' }
