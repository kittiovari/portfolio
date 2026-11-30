// Hóráskönyv – link-előnézet
//   POST /api/hourspreview  { url }  (a művészetterápia jelszavával)
//   → { image: fájl-azonosító | '', title, site, kind }
// A link előnézeti képét (YouTube / Vimeo / Spotify borító, og:image, vagy maga a kép)
// a szerver letölti és titkosítva eltárolja a Blobs tárolóban (mint a feltöltött képeket),
// így a böngésző mindig a saját oldalunkról tölti be – a CSP-t nem kell lazítani.
//
// SSRF-védelem: csak http(s), csak nyilvános IP-címre feloldódó host (minden átirányításnál
// újra ellenőrizve), időkorlát, méretkorlát, legfeljebb 3 átirányítás.
import crypto from 'node:crypto'
import dns from 'node:dns/promises'
import net from 'node:net'
import { hasSession, json, sameOrigin } from '../lib/security.mjs'
import { saveFile, fileExists } from '../lib/classroomStore.mjs'

const UA = 'Mozilla/5.0 (compatible; HoraskonyvPreview/1.0)'
const HTML_MAX = 1.5 * 1024 * 1024
const IMG_MAX = 5 * 1024 * 1024
const IMG_TYPES = /^image\/(png|jpeg|webp|gif)$/

function privateIp(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number)
    return a === 0 || a === 10 || a === 127 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || a >= 224
  }
  const v = ip.toLowerCase()
  if (v.startsWith('::ffff:')) return privateIp(v.slice(7))
  return v === '::1' || v === '::' || v.startsWith('fc') || v.startsWith('fd') || v.startsWith('fe8') || v.startsWith('fe9') || v.startsWith('fea') || v.startsWith('feb')
}

async function safeUrl(raw) {
  let u
  try { u = new URL(raw) } catch { return null }
  if (!/^https?:$/.test(u.protocol) || u.username || u.password) return null
  if (u.port && !['80', '443'].includes(u.port)) return null
  const host = u.hostname.replace(/^\[|\]$/g, '')
  if (!host || host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) return null
  const addrs = net.isIP(host) ? [{ address: host }] : await dns.lookup(host, { all: true }).catch(() => [])
  if (!addrs.length || addrs.some((a) => privateIp(a.address))) return null
  return u
}

// Biztonságos letöltés: kézi átirányítás-kezelés, minden lépésben újra ellenőrzött host, méretkorlát
async function safeFetch(raw, max, accept = '*/*') {
  let url = raw
  for (let hop = 0; hop < 4; hop++) {
    const u = await safeUrl(url)
    if (!u) return null
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 7000)
    try {
      const res = await fetch(u, { redirect: 'manual', signal: ctrl.signal, headers: { 'User-Agent': UA, Accept: accept, 'Accept-Language': 'hu,en;q=0.8' } })
      if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
        url = new URL(res.headers.get('location'), u).toString()
        continue
      }
      if (!res.ok || !res.body) return null
      const type = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
      const chunks = []
      let size = 0
      for await (const c of res.body) {
        size += c.length
        if (size > max) { ctrl.abort(); break }
        chunks.push(c)
      }
      if (size > max && type.startsWith('image/')) return null
      return { url: u.toString(), type, body: Buffer.concat(chunks) }
    } catch {
      return null
    } finally {
      clearTimeout(timer)
    }
  }
  return null
}

const decode = (s) => String(s || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).trim()

function meta(html, keys) {
  for (const k of keys) {
    const re1 = new RegExp(`<meta[^>]+(?:property|name)=["']${k}["'][^>]*content=["']([^"']+)["']`, 'i')
    const re2 = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["']${k}["']`, 'i')
    const m = html.match(re1) || html.match(re2)
    if (m) return decode(m[1])
  }
  return ''
}

async function oembed(endpoint) {
  const r = await safeFetch(endpoint, 200 * 1024, 'application/json')
  if (!r) return null
  try { return JSON.parse(r.body.toString('utf8')) } catch { return null }
}

// Az előnézet forrásának meghatározása: { imageUrl, title, site, kind }
async function resolve(link) {
  const u = new URL(link)
  const host = u.hostname.replace(/^www\./, '')
  const yt = host === 'youtu.be' ? u.pathname.slice(1) : (/(^|\.)youtube\.com$/.test(host) ? (u.searchParams.get('v') || u.pathname.match(/\/(?:shorts|embed|live)\/([\w-]{6,})/)?.[1]) : null)
  if (yt && /^[\w-]{6,20}$/.test(yt)) {
    const o = await oembed(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(link)}`)
    return { imageUrl: `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`, title: o?.title || '', site: 'YouTube', kind: 'video' }
  }
  if (/(^|\.)vimeo\.com$/.test(host)) {
    const o = await oembed(`https://vimeo.com/api/oembed.json?url=${encodeURIComponent(link)}`)
    if (o) return { imageUrl: o.thumbnail_url, title: o.title || '', site: 'Vimeo', kind: 'video' }
  }
  if (host === 'open.spotify.com') {
    const o = await oembed(`https://open.spotify.com/oembed?url=${encodeURIComponent(link)}`)
    if (o) return { imageUrl: o.thumbnail_url, title: o.title || '', site: 'Spotify', kind: 'audio' }
  }
  if (/(^|\.)soundcloud\.com$/.test(host)) {
    const o = await oembed(`https://soundcloud.com/oembed?format=json&url=${encodeURIComponent(link)}`)
    if (o) return { imageUrl: o.thumbnail_url, title: o.title || '', site: 'SoundCloud', kind: 'audio' }
  }
  const page = await safeFetch(link, HTML_MAX, 'text/html,application/xhtml+xml,image/*;q=0.8,*/*;q=0.5')
  if (!page) return { imageUrl: '', title: '', site: host, kind: 'link' }
  if (IMG_TYPES.test(page.type)) return { imageUrl: page.url, title: '', site: host, kind: 'image', prefetched: page }
  if (page.type === 'application/pdf') return { imageUrl: '', title: '', site: host, kind: 'pdf' }
  if (/^(audio|video)\//.test(page.type)) return { imageUrl: '', title: '', site: host, kind: page.type.split('/')[0] }
  const html = page.body.toString('utf8')
  let img = meta(html, ['og:image:secure_url', 'og:image', 'twitter:image', 'twitter:image:src'])
  if (!img) img = decode(html.match(/<link[^>]+rel=["']image_src["'][^>]*href=["']([^"']+)["']/i)?.[1])
  const title = meta(html, ['og:title', 'twitter:title']) || decode(html.match(/<title[^>]*>([^<]{1,200})<\/title>/i)?.[1])
  const site = meta(html, ['og:site_name']) || host
  return { imageUrl: img ? new URL(img, page.url).toString() : '', title, site, kind: 'link' }
}

export default async (req) => {
  if (!hasSession(req, 'teacher') && !hasSession(req, 'arttherapy')) return json(401, { error: 'locked' })
  if (!sameOrigin(req)) return json(403, { error: 'origin' })
  if (req.method !== 'POST') return json(405, { error: 'method' }, { Allow: 'POST' })
  const body = await req.json().catch(() => null)
  const link = typeof body?.url === 'string' ? body.url.trim().slice(0, 500) : ''
  if (!/^https?:\/\//i.test(link) || !(await safeUrl(link))) return json(400, { error: 'url' })

  try {
    const r = await resolve(link)
    let image = ''
    if (r.imageUrl) {
      const got = r.prefetched || await safeFetch(r.imageUrl, IMG_MAX, 'image/*')
      if (got && IMG_TYPES.test(got.type) && got.body.length && got.body.length <= IMG_MAX) {
        const id = 'h' + crypto.createHash('sha256').update(got.body).digest('base64url').slice(0, 27)
        if (!(await fileExists('hours', id))) await saveFile('hours', id, got.body, { type: got.type, size: got.body.length, at: Date.now(), from: 'preview' })
        image = id
      }
    }
    return json(200, { image, title: (r.title || '').slice(0, 200), site: (r.site || '').slice(0, 80), kind: r.kind })
  } catch (err) {
    console.error('hourspreview failed', err?.message)
    return json(200, { image: '', title: '', site: '', kind: 'link' })
  }
}

export const config = { path: '/api/hourspreview' }
