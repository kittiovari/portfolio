// GET /api/curriculum?unit=Unit%204 – a unit tananyaga a tanári oldalnak (a tanári anyagokkal együtt)
import { json, hasSession } from '../lib/security.mjs'
import { unitInfo } from '../lib/curriculum.mjs'

export default async (req) => {
  if (req.method !== 'GET') return json(405, { error: 'method' }, { Allow: 'GET' })
  if (!hasSession(req, 'teacher')) return json(401, { error: 'locked' })
  const unit = new URL(req.url).searchParams.get('unit') || ''
  return json(200, { info: unitInfo(unit, { teacher: true }) }, { 'Cache-Control': 'private, max-age=300' })
}

export const config = { path: '/api/curriculum' }
