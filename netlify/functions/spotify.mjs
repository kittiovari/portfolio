// A tanár Spotify-kapcsolata eszközök között (automatikus bejelentkezés)
//   GET    /api/spotify            → { refresh } vagy { refresh: null }   – csak tanár
//   PUT    /api/spotify { refresh } → mentés (titkosítva a Blobs tárolóban) – csak tanár
//   DELETE /api/spotify            → a mentett kapcsolat törlése (Kapcsolat bontása)
// Így elég egyszer, egy eszközön összekötni a Spotifyt: a többi eszköz (pl. a telefon) a tanári
// belépés után ezt veszi át. A token frissítésekor (rotáció) a kliens az újat visszaküldi.
import { hasSession, json, sameOrigin } from '../lib/security.mjs'
import { loadSealedJson, saveSealedJson } from '../lib/classroomStore.mjs'

const KEY = 'spotify-teacher'
const TOKEN = /^[A-Za-z0-9_\-.~+/=]{20,600}$/

export default async (req) => {
  if (!hasSession(req, 'teacher')) return json(401, { error: 'locked' })
  try {
    if (req.method === 'GET') {
      const v = await loadSealedJson(KEY).catch(() => null)
      return json(200, { refresh: v?.refresh || null }, { 'Cache-Control': 'no-store', Vary: 'Cookie' })
    }
    if (!sameOrigin(req)) return json(403, { error: 'origin' })
    if (req.method === 'DELETE') {
      await saveSealedJson(KEY, { refresh: null, at: Date.now() })
      return json(200, { ok: true })
    }
    if (req.method !== 'PUT') return json(405, { error: 'method' }, { Allow: 'GET, PUT, DELETE' })
    const text = await req.text()
    if (text.length > 2000) return json(413, { error: 'too-large' })
    const refresh = String(JSON.parse(text)?.refresh || '')
    if (!TOKEN.test(refresh)) return json(400, { error: 'token' })
    await saveSealedJson(KEY, { refresh, at: Date.now() })
    return json(200, { ok: true })
  } catch (err) {
    console.error('spotify store failed', err?.message)
    return json(500, { error: 'store' })
  }
}

export const config = { path: '/api/spotify' }
