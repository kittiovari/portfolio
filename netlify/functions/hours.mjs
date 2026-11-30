// Hóráskönyv – a művészetterápiás gyűjtemény elemei (egy titkosított JSON-dokumentum)
//   GET    /api/hours        – lista (művészetterápia- vagy tanári sütivel); canEdit: tanári süti
//   POST   /api/hours        – új elem / módosítás (csak tanárként); törzs: { item }
//   DELETE /api/hours/:id    – törlés (csak tanárként; a hozzá tartozó kép is törlődik)
import crypto from 'node:crypto'
import { hasSession, json, sameOrigin } from '../lib/security.mjs'
import { loadSealedJson, saveSealedJson, deleteFile, FILE_ID } from '../lib/classroomStore.mjs'

const KEY = 'hours-items'
const ITEM_ID = /^i[A-Za-z0-9_-]{8,24}$/
// az évkör hónapjai: 2026-09 … 2027-08 (lásd src/arttherapy/calendarium.js)
const MONTHS = ['2026-09', '2026-10', '2026-11', '2026-12', '2027-01', '2027-02', '2027-03', '2027-04', '2027-05', '2027-06', '2027-07', '2027-08']
// a gyűjtemény típusai; a régiek csak a korábban mentett elemek miatt maradnak érvényesek
const TYPES = ['music', 'poem', 'prose', 'artwork', 'tradition', 'myth', 'feast', 'own', 'reflection']
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

function clean(raw, prev) {
  if (!raw || typeof raw !== 'object') return null
  if (!MONTHS.includes(raw.month) || !TYPES.includes(raw.type)) return null
  const title = str(raw.title, 200)
  if (!title) return null
  let link = str(raw.link, 500)
  if (link && !/^https?:\/\//i.test(link)) link = ''
  const image = typeof raw.image === 'string' && FILE_ID.test(raw.image) ? raw.image : ''
  const now = Date.now()
  return {
    id: prev?.id || 'i' + crypto.randomBytes(9).toString('base64url'),
    month: raw.month,
    type: raw.type,
    title,
    creator: str(raw.creator, 200),
    when: str(raw.when, 80),
    text: str(raw.text, 12000),
    link,
    image,
    createdAt: prev?.createdAt || now,
    updatedAt: now,
  }
}

// a kép csak akkor törlődik, ha más elem nem használja
async function dropImage(items, image) {
  if (image && !items.some((x) => x.image === image)) await deleteFile('hours', image).catch(() => {})
}

export default async (req, context) => {
  const id = context?.params?.id
  const owner = hasSession(req, 'teacher')
  if (!owner && !hasSession(req, 'arttherapy')) return json(401, { error: 'locked' })

  try {
    const doc = (await loadSealedJson(KEY)) || { items: [] }

    if (req.method === 'GET') return json(200, { items: doc.items, canEdit: owner }, { Vary: 'Cookie' })

    if (!owner) return json(403, { error: 'owner' })
    if (!sameOrigin(req)) return json(403, { error: 'origin' })

    if (req.method === 'DELETE') {
      if (!ITEM_ID.test(id || '')) return json(404, { error: 'item' })
      const item = doc.items.find((x) => x.id === id)
      if (!item) return json(404, { error: 'item' })
      doc.items = doc.items.filter((x) => x.id !== id)
      await saveSealedJson(KEY, doc)
      await dropImage(doc.items, item.image)
      return json(200, { ok: true })
    }

    if (req.method === 'POST' && !id) {
      const body = await req.json().catch(() => null)
      const raw = body?.item
      const prev = raw?.id ? doc.items.find((x) => x.id === raw.id) : null
      if (raw?.id && !prev) return json(404, { error: 'item' })
      const item = clean(raw, prev)
      if (!item) return json(400, { error: 'invalid' })
      doc.items = prev ? doc.items.map((x) => (x.id === prev.id ? item : x)) : [...doc.items, item]
      await saveSealedJson(KEY, doc)
      if (prev && prev.image !== item.image) await dropImage(doc.items, prev.image)
      return json(200, { item })
    }

    return json(405, { error: 'method' }, { Allow: 'GET, POST, DELETE' })
  } catch (err) {
    console.error('hours failed', err?.message)
    return json(500, { error: 'store' })
  }
}

export const config = { path: ['/api/hours', '/api/hours/:id'] }
