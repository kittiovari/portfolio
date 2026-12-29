// Tanári dosszié unitonként – CSAK tanári belépéssel (diák-munkamenettel és belépés nélkül 401).
//   GET  /api/dossier?unit=3  → { md | null, units }
//   PUT  /api/dossier?unit=3  (text/markdown törzs) → új verzió (a régit lecseréli)
// A tartalom nem a repóban van (az nyilvános), hanem titkosítva a tárhelyen; a forrás a Claude-projektben lévő dokumentum.
import { hasSession, json, sameOrigin } from '../lib/security.mjs'
import { loadDossier, loadDossierIndex, saveDossier } from '../lib/classroomStore.mjs'

const MAX_BYTES = 400 * 1024

export default async (req) => {
  if (!hasSession(req, 'teacher')) return json(401, { error: 'locked' })
  const n = Number(new URL(req.url).searchParams.get('unit'))
  const unitOk = Number.isInteger(n) && n >= 0 && n <= 20
  try {
    if (req.method === 'GET') {
      const units = await loadDossierIndex()
      return json(200, { md: unitOk ? await loadDossier(n) : null, units }, { 'Cache-Control': 'no-store', Vary: 'Cookie' })
    }
    if (req.method !== 'PUT') return json(405, { error: 'method' }, { Allow: 'GET, PUT' })
    if (!sameOrigin(req)) return json(403, { error: 'origin' })
    if (!unitOk) return json(400, { error: 'unit' })
    const raw = Buffer.from(await req.arrayBuffer())
    if (!raw.length || raw.length > MAX_BYTES) return json(413, { error: 'size' })
    const text = raw.toString('utf8')
    if (!/^#\s/m.test(text)) return json(400, { error: 'not-markdown' })
    await saveDossier(n, text)
    return json(200, { ok: true, units: await loadDossierIndex() })
  } catch {
    return json(500, { error: 'store' })
  }
}

export const config = { path: '/api/dossier' }
