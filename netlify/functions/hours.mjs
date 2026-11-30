// Hóráskönyv – a művészetterápiás gyűjtemény elemei (egy titkosított JSON-dokumentum)
//   GET    /api/hours        – lista + hónaponkénti sorrend (művészetterápia- vagy tanári sütivel)
//   POST   /api/hours        – új elem / módosítás: { item }; vagy sorrend: { order: { month, ids } }
//   DELETE /api/hours/:id    – törlés (a hozzá tartozó kép és csatolmány is törlődik)
// Szerkeszteni a művészetterápia jelszavával is lehet (Kitti döntése: nincs külön szerkesztői kód).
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
  const at = raw.attachment
  const attachment = at && typeof at === 'object' && typeof at.id === 'string' && FILE_ID.test(at.id)
    ? { id: at.id, name: str(at.name, 120) || 'fájl', type: str(at.type, 80) }
    : null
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
    site: str(raw.site, 80),
    attachment,
    createdAt: prev?.createdAt || now,
    updatedAt: now,
  }
}

// sorrendben szereplő azonosítók: saját elemek és a forrásból ajánlott (beépített) elemek
const ORDER_ID = /^(i[A-Za-z0-9_-]{8,24}|kkm-[A-Za-z0-9_-]{1,60})$/
// a csatolmány csak akkor törlődik, ha más elem nem használja
async function dropFile(items, id) {
  if (id && !items.some((x) => x.image === id || x.attachment?.id === id)) await deleteFile('hours', id).catch(() => {})
}
// a kép csak akkor törlődik, ha más elem nem használja
async function dropImage(items, image) {
  if (image && !items.some((x) => x.image === image || x.attachment?.id === image)) await deleteFile('hours', image).catch(() => {})
  // (a beépített elemek előnézeti képeit a hívó ellenőrzi)
}

export default async (req, context) => {
  const id = context?.params?.id
  const owner = hasSession(req, 'teacher') || hasSession(req, 'arttherapy')
  if (!owner) return json(401, { error: 'locked' })

  try {
    const doc = (await loadSealedJson(KEY)) || { items: [] }
    doc.order ||= {}
    doc.overrides ||= {}
    doc.hidden ||= []

    if (req.method === 'GET') return json(200, { items: doc.items, order: doc.order, overrides: doc.overrides, hidden: doc.hidden, canEdit: owner }, { Vary: 'Cookie' })

    if (!owner) return json(403, { error: 'owner' })
    if (!sameOrigin(req)) return json(403, { error: 'origin' })

    if (req.method === 'DELETE') {
      // forrásból beépített elem (ajánlott, órai, mese): elrejtés a gyűjteményből
      if (/^kkm-[A-Za-z0-9_-]{1,60}$/.test(id || '')) {
        if (!doc.hidden.includes(id)) doc.hidden.push(id)
        const prevImg = doc.overrides[id]?.image
        delete doc.overrides[id]
        for (const m of Object.keys(doc.order)) doc.order[m] = doc.order[m].filter((x) => x !== id)
        await saveSealedJson(KEY, doc)
        if (prevImg && !Object.values(doc.overrides).some((o) => o.image === prevImg)) await dropImage(doc.items, prevImg)
        return json(200, { ok: true })
      }
      if (!ITEM_ID.test(id || '')) return json(404, { error: 'item' })
      const item = doc.items.find((x) => x.id === id)
      if (!item) return json(404, { error: 'item' })
      doc.items = doc.items.filter((x) => x.id !== id)
      await saveSealedJson(KEY, doc)
      await dropImage(doc.items, item.image)
      await dropFile(doc.items, item.attachment?.id)
      for (const m of Object.keys(doc.order)) doc.order[m] = doc.order[m].filter((x) => x !== id)
      return json(200, { ok: true })
    }

    if (req.method === 'POST' && !id) {
      const body = await req.json().catch(() => null)
      // a forrásból ajánlott (beépített) elemekhez fűzött link és előnézeti kép
      if (body?.override) {
        const { id: oid } = body.override
        if (typeof oid !== 'string' || !/^kkm-[A-Za-z0-9_-]{1,60}$/.test(oid)) return json(400, { error: 'invalid' })
        let link = str(body.override.link, 500)
        if (link && !/^https?:\/\//i.test(link)) link = ''
        const image = typeof body.override.image === 'string' && FILE_ID.test(body.override.image) ? body.override.image : ''
        const prevImg = doc.overrides[oid]?.image
        if (link) doc.overrides[oid] = { link, image, site: str(body.override.site, 80) }
        else delete doc.overrides[oid]
        await saveSealedJson(KEY, doc)
        if (prevImg && prevImg !== image && !Object.values(doc.overrides).some((o) => o.image === prevImg)) await dropImage(doc.items, prevImg)
        return json(200, { override: doc.overrides[oid] || null })
      }
      if (body?.order) {
        const { month, ids } = body.order
        if (!MONTHS.includes(month) || !Array.isArray(ids)) return json(400, { error: 'invalid' })
        doc.order[month] = [...new Set(ids.filter((x) => typeof x === 'string' && ORDER_ID.test(x)))].slice(0, 500)
        await saveSealedJson(KEY, doc)
        return json(200, { ok: true })
      }
      const raw = body?.item
      const prev = raw?.id ? doc.items.find((x) => x.id === raw.id) : null
      if (raw?.id && !prev) return json(404, { error: 'item' })
      const item = clean(raw, prev)
      if (!item) return json(400, { error: 'invalid' })
      doc.items = prev ? doc.items.map((x) => (x.id === prev.id ? item : x)) : [...doc.items, item]
      await saveSealedJson(KEY, doc)
      if (prev && prev.image !== item.image) await dropImage(doc.items, prev.image)
      if (prev?.attachment?.id && prev.attachment.id !== item.attachment?.id) await dropFile(doc.items, prev.attachment.id)
      return json(200, { item })
    }

    return json(405, { error: 'method' }, { Allow: 'GET, POST, DELETE' })
  } catch (err) {
    console.error('hours failed', err?.message)
    return json(500, { error: 'store' })
  }
}

export const config = { path: ['/api/hours', '/api/hours/:id'] }
