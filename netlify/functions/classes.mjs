// GET   /api/classes → [{ id, label }] (nyilvános: a belépőképernyő csoportválasztójához)
// POST  /api/classes { id, label, password } → új osztály (csak tanár)
// PATCH /api/classes { id, label?, password?, archived?, slug? } → módosítás (csak tanár)
// URL-név (slug): a csoport címe (kittipedia.hu/nyelvoktatas/<slug>); az adatok kulcsa (id) NEM változik.
//   Alias: a megjelenített névből képzett cím (pl. „iFonKupiz” → ifonkupiz) – az is a csoportra visz.
// DELETE /api/classes { id, confirm } → az osztály VÉGLEGES törlése minden adatával (csak tanár;
//   csak elrejtett osztályra, és ha a confirm pontosan az osztály neve)
// A diákjelszó scrypt-hashként kerül a (titkosított) nyilvántartásba.
import { hasSession, json, sameOrigin, hashPassword } from '../lib/security.mjs'
import { loadRegistry, saveRegistry, CLASS_ID, deleteClassData } from '../lib/classroomStore.mjs'

const clean = (s, n) => String(s || '').trim().slice(0, n)
const urlSlug = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '').slice(0, 24)
// a két eredeti csoport (9b, 9d) alapértelmezett címe a csoport hivatalos neve: nyek9b, nyek9d
const urlNameOf = (c) => c.slug || (['9b', '9d'].includes(c.id) ? `nyek${c.id}` : c.id)
const SLUG = /^[a-z0-9]{2,24}$/

export default async (req) => {
  try {
    const list = await loadRegistry()
    if (req.method === 'GET') {
      const teacher = hasSession(req, 'teacher')
      return json(200, {
        classes: list.filter((c) => teacher || !c.archived).map((c) => ({ id: c.id, label: c.label, slug: urlNameOf(c), alias: urlSlug(c.label), archived: Boolean(c.archived), ...(teacher ? { hasPassword: Boolean(c.pw) || ['9b', '9d'].includes(c.id) } : {}) })),
      }, { 'Cache-Control': 'no-store', Vary: 'Cookie' })
    }
    if (!hasSession(req, 'teacher')) return json(401, { error: 'locked' })
    if (!sameOrigin(req)) return json(403, { error: 'origin' })
    const body = await req.json().catch(() => ({}))
    const id = clean(body.id, 12).toLowerCase()
    if (!CLASS_ID.test(id)) return json(400, { error: 'id' })
    const label = clean(body.label, 24)
    const password = typeof body.password === 'string' ? body.password.trim().slice(0, 200) : ''

    if (req.method === 'POST') {
      if (list.some((c) => c.id === id)) return json(409, { error: 'exists' })
      // a „hours” a hóráskönyv tárolókulcsainak foglalt (file-hours-…)
      if (id === 'hours') return json(409, { error: 'exists' })
      if (!label) return json(400, { error: 'label' })
      if (password.length < 6) return json(400, { error: 'password' })
      const next = [...list, { id, label, pw: hashPassword(password), createdAt: Date.now() }]
      await saveRegistry(next)
      return json(200, { ok: true })
    }
    if (req.method === 'PATCH') {
      const c = list.find((x) => x.id === id)
      if (!c) return json(404, { error: 'class' })
      if (password && password.length < 6) return json(400, { error: 'password' })
      let slug = null
      if (typeof body.slug === 'string') {
        slug = urlSlug(body.slug)
        if (!SLUG.test(slug)) return json(400, { error: 'slug' })
        // foglalt: egy másik csoport azonosítója, címe vagy névből képzett címe
        if (list.some((x) => x.id !== id && [x.id, urlNameOf(x), urlSlug(x.label)].includes(slug))) return json(409, { error: 'slug-taken' })
      }
      const next = list.map((x) => (x.id === id ? {
        ...x,
        ...(slug ? { slug } : {}),
        ...(label ? { label } : {}),
        ...(password ? { pw: hashPassword(password) } : {}),
        ...(typeof body.archived === 'boolean' ? { archived: body.archived } : {}),
      } : x))
      await saveRegistry(next)
      return json(200, { ok: true })
    }
    if (req.method === 'DELETE') {
      const c = list.find((x) => x.id === id)
      if (!c) return json(404, { error: 'class' })
      if (!c.archived) return json(409, { error: 'not-hidden' })
      if (String(body.confirm || '').trim() !== c.label) return json(400, { error: 'confirm' })
      const removed = await deleteClassData(id)
      await saveRegistry(list.filter((x) => x.id !== id))
      return json(200, { ok: true, removed })
    }
    return json(405, { error: 'method' }, { Allow: 'GET, POST, PATCH, DELETE' })
  } catch (err) {
    console.error('classes failed', err?.message)
    return json(500, { error: 'store' })
  }
}

export const config = { path: '/api/classes' }
