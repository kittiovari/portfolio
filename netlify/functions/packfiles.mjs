// Óracsomagok csatolmányai (állomáskártyák, megoldókulcsok, válaszlapok) – minden osztálynak közös lista.
//   GET /api/packfiles                       → { files: { [kód]: [forrás] } }   (csak tanár)
//   PUT /api/packfiles { code, files: [...] } → egy csomag listájának mentése  (csak tanár)
// A fájlok maguk az osztály tárolójában vannak (/api/classfile/:cls/:id); a forrás megjegyzi, melyik osztályéban (cls).
import { hasSession, json, sameOrigin } from '../lib/security.mjs'
import { loadPackFiles, savePackFiles, CLASS_ID, FILE_ID } from '../lib/classroomStore.mjs'
import { LESSON_PACKS } from '../lib/lessonpacks.mjs'

const CODES = new Set(LESSON_PACKS.map((p) => p.code))
const str = (x, n) => String(x ?? '').slice(0, n)
const cleanRes = (r) => {
  if (!r || typeof r !== 'object') return null
  const id = str(r.id, 40)
  if (r.type === 'file') {
    if (!FILE_ID.test(String(r.fileId || '')) || !CLASS_ID.test(String(r.cls || ''))) return null
    return { id, type: 'file', fileId: r.fileId, cls: r.cls, name: str(r.name, 160), mime: str(r.mime, 120), size: Number(r.size) || 0 }
  }
  if (r.type === 'link' && /^https?:\/\//i.test(String(r.url || ''))) return { id, type: 'link', url: str(r.url, 1000), name: str(r.name, 160) }
  return null
}

export default async (req) => {
  if (!hasSession(req, 'teacher')) return json(401, { error: 'locked' })
  try {
    if (req.method === 'GET') return json(200, { files: await loadPackFiles() }, { 'Cache-Control': 'no-store' })
    if (req.method !== 'PUT') return json(405, { error: 'method' }, { Allow: 'GET, PUT' })
    if (!sameOrigin(req)) return json(403, { error: 'origin' })
    const text = await req.text()
    if (text.length > 64 * 1024) return json(413, { error: 'too-large' })
    const body = JSON.parse(text)
    if (!CODES.has(body?.code)) return json(400, { error: 'pack' })
    const list = (Array.isArray(body.files) ? body.files : []).slice(0, 40).map(cleanRes).filter(Boolean)
    const all = await loadPackFiles()
    if (list.length) all[body.code] = list; else delete all[body.code]
    await savePackFiles(all)
    return json(200, { ok: true, files: list })
  } catch (err) {
    console.error('packfiles failed', err?.message)
    return json(500, { error: 'store' })
  }
}

export const config = { path: '/api/packfiles' }
