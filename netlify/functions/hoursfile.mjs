// Hóráskönyv – képek (titkosítva a Blobs tárolóban)
//   POST /api/hoursfile       – feltöltés (csak tanárként); törzs: a nyers kép, fejléc: Content-Type
//   GET  /api/hoursfile/:id   – kép (művészetterápia- vagy tanári sütivel)
import crypto from 'node:crypto'
import { hasSession, json, sameOrigin } from '../lib/security.mjs'
import { saveFile, loadFile, fileExists, FILE_ID } from '../lib/classroomStore.mjs'

const MAX_BYTES = 5.5 * 1024 * 1024 // a Netlify-függvények kéréshatára alatt
const ALLOWED = /^(image\/(png|jpeg|gif|webp)|application\/pdf|audio\/(mpeg|mp4|x-m4a|aac|ogg|wav|x-wav|webm|flac))$/

export default async (req, context) => {
  const id = context?.params?.id
  const owner = hasSession(req, 'teacher') || hasSession(req, 'arttherapy')
  if (!owner) return json(401, { error: 'locked' })

  try {
    if (req.method === 'GET' && id) {
      if (!FILE_ID.test(id)) return json(404, { error: 'file' })
      const file = await loadFile('hours', id)
      if (!file) return json(404, { error: 'file' })
      return new Response(file.data, {
        status: 200,
        headers: {
          'Content-Type': file.meta.type || 'application/octet-stream',
          'Content-Length': String(file.data.length),
          // tartalom szerinti azonosító → sosem változik, a böngésző megjegyezheti
          'Cache-Control': 'private, max-age=604800, immutable',
          'X-Content-Type-Options': 'nosniff',
          'X-Robots-Tag': 'noindex, nofollow',
          // PDF-nél nincs 'sandbox' (a böngésző PDF-nézője mellette nem mindig nyílik meg)
          'Content-Security-Policy': file.meta.type === 'application/pdf' ? "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'" : "default-src 'none'; sandbox",
          ...(file.meta.name ? { 'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(file.meta.name)}` } : {}),
        },
      })
    }

    if (req.method === 'POST' && !id) {
      if (!owner) return json(403, { error: 'owner' })
      if (!sameOrigin(req)) return json(403, { error: 'origin' })
      const type = (req.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
      if (!ALLOWED.test(type)) return json(415, { error: 'type' })
      if (Number(req.headers.get('content-length') || 0) > MAX_BYTES) return json(413, { error: 'too-large' })
      const data = Buffer.from(await req.arrayBuffer())
      if (!data.length) return json(400, { error: 'empty' })
      if (data.length > MAX_BYTES) return json(413, { error: 'too-large' })
      const fileId = 'h' + crypto.createHash('sha256').update(data).digest('base64url').slice(0, 27)
      let name = ''
      try { name = decodeURIComponent(req.headers.get('x-file-name') || '') } catch { /* */ }
      name = name.replace(/[\\/\r\n"]/g, '_').slice(0, 120)
      if (!(await fileExists('hours', fileId))) await saveFile('hours', fileId, data, { type, name, size: data.length, at: Date.now() })
      return json(200, { id: fileId })
    }

    return json(405, { error: 'method' }, { Allow: 'GET, POST' })
  } catch (err) {
    console.error('hoursfile failed', err?.message)
    return json(500, { error: 'store' })
  }
}

export const config = { path: ['/api/hoursfile', '/api/hoursfile/:id'] }
