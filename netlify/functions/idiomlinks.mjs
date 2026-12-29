// Az Idiom of the day Wiktionary-linkjeinek ellenőrzése: létező oldalra mutatnak-e.
//   GET /api/idiomlinks → { links: { [id]: 'ok' | 'dead' | 'unknown' }, checked }
// Csak a Wiktionary API-tól kérdezzük meg, hogy az oldal létezik-e (cím szerint) – az oldalak szövegét nem töltjük le.
// Az eredmény egy napig a függvény memóriájában marad.
import { hasSession, json } from '../lib/security.mjs'
import { IDIOMS } from '../lib/idioms.mjs'

const DAY = 24 * 3600 * 1000
let cache = null
const titleOf = (url) => {
  const m = String(url).match(/^https:\/\/en\.wiktionary\.org\/wiki\/(.+)$/)
  return m ? decodeURIComponent(m[1]).replace(/_/g, ' ') : null
}

export async function check() {
  const items = IDIOMS.map((x) => ({ id: x.id, t: titleOf(x.link) })).filter((x) => x.t)
  const links = Object.fromEntries(items.map((x) => [x.id, 'unknown']))
  for (let i = 0; i < items.length; i += 40) {
    const part = items.slice(i, i + 40)
    const url = `https://en.wiktionary.org/w/api.php?action=query&format=json&formatversion=2&titles=${encodeURIComponent(part.map((x) => x.t).join('|'))}`
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'classroom-link-check/1.0' }, signal: AbortSignal.timeout(8000) })
      if (!r.ok) continue
      const j = await r.json()
      const norm = Object.fromEntries((j.query?.normalized || []).map((n) => [n.from, n.to]))
      const pages = Object.fromEntries((j.query?.pages || []).map((p) => [p.title, !p.missing && !p.invalid]))
      for (const x of part) { const ok = pages[norm[x.t] || x.t]; if (ok !== undefined) links[x.id] = ok ? 'ok' : 'dead' }
    } catch { /* hálózati hiba: marad 'unknown' */ }
  }
  return { links, checked: new Date().toISOString() }
}

export default async (req) => {
  if (req.method !== 'GET') return json(405, { error: 'method' }, { Allow: 'GET' })
  if (!hasSession(req, 'teacher')) return json(401, { error: 'locked' })
  // ha valamelyiket nem sikerült ellenőrizni, 10 perc múlva újra próbáljuk
  const ttl = cache && Object.values(cache.data.links).includes('unknown') ? 10 * 60 * 1000 : DAY
  const fresh = cache && Date.now() - cache.at < ttl
  if (!fresh) cache = { at: Date.now(), data: await check() }
  return json(200, cache.data, { 'Cache-Control': 'private, max-age=3600' })
}

export const config = { path: '/api/idiomlinks' }
