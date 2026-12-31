// /api/actit – Act it out: közös munkamenet a kivetítő (laptop) és a tanári telefon között.
// A laptop (tanári belépéssel) hoz létre egy munkamenetet; a telefon a rövid kóddal, belépés nélkül vezérli.
// A titkos jelenet csak a telefonnak megy ki (és a laptopnak az 5 mp-es „Show card to actors” előnézetben);
// a kivetítő csak felfedés után kapja meg. Diákadat nincs benne; a munkamenet 3 óra múlva lejár.
import crypto from 'node:crypto'
import { json, hasSession, sameOrigin } from '../lib/security.mjs'
import { ACT_CARDS } from '../lib/actitout.mjs'

const TTL = 3 * 3600 * 1000
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // félreolvasható betűk nélkül
const CODE = /^[A-HJ-NP-Z2-9]{6}$/
const BY_ID = Object.fromEntries(ACT_CARDS.map((c) => [c.id, c]))

let storePromise = null
async function store() {
  if (!(process.env.NETLIFY || process.env.LAMBDA_TASK_ROOT || process.env.NETLIFY_BLOBS_CONTEXT)) return null
  if (!storePromise) storePromise = import('@netlify/blobs').catch(() => { storePromise = null; return null })
  const mod = await storePromise
  try { return mod ? mod.getStore({ name: 'actit', consistency: 'strong' }) : null } catch { return null }
}
const mem = (globalThis.__actit ||= new Map()) // helyi fejlesztés
async function load(code) {
  const s = await store()
  const st = s ? await s.get(`s-${code}`, { type: 'json' }) : mem.get(code) || null
  if (st && st.exp < Date.now()) { if (s) await s.delete(`s-${code}`); else mem.delete(code); return null }
  return st
}
async function save(st) {
  st.v = (st.v || 0) + 1
  const s = await store()
  if (s) await s.setJSON(`s-${st.code}`, st); else mem.set(st.code, st)
}

const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [b[i], b[j]] = [b[j], b[i]] } return b }
const newCode = () => Array.from({ length: 6 }, () => ALPHA[crypto.randomInt(ALPHA.length)]).join('')
const clampSecs = (x) => Math.min(300, Math.max(15, Math.round(Number(x) || 90)))

// a pakli a beállítások szerint: unitok, nehézség, szereplőszám
function deckFor({ units = [], diff = 'mixed', actors = [] }) {
  const us = new Set(units.map(Number)), as = new Set(actors.map(Number))
  return shuffle(ACT_CARDS.filter((c) => (!us.size || us.has(c.u)) && (diff === 'mixed' || c.d === diff) && (!as.size || as.has(c.n))).map((c) => c.id))
}
// mennyi idő van hátra (mp); futó óránál a szerver ideje szerint
const leftOf = (st) => (st.endsAt ? Math.max(0, Math.ceil((st.endsAt - Date.now()) / 1000)) : st.left ?? st.secs)

// ki mit láthat: a kivetítő csak a szereplőszámot és a nyelvtani súgót, felfedés után a jelenetet is
function view(st, as, teacher) {
  const c = st.card ? BY_ID[st.card] : null
  const peeking = st.peekUntil > Date.now()
  const open = st.revealed || as === 'phone' || (as === 'peek' && teacher && peeking)
  return {
    code: st.code, v: st.v, now: Date.now(), phase: st.phase, done: !!st.done, secs: st.secs, endsAt: st.endsAt || null, left: leftOf(st),
    score: st.score, names: st.names || [], revealed: !!st.revealed, peeking, peekUntil: st.peekUntil || 0, solvedBy: st.solvedBy ?? null,
    pos: st.i + (st.card ? 1 : 0), rest: st.card ? st.deck.length - st.i : 0, settings: st.settings,
    card: c ? { n: c.n, g: c.g, u: c.u, d: c.d, ...(open ? { s: c.s, a: c.a } : {}), ...(as === 'phone' ? { k: c.k } : {}) } : null,
  }
}

export default async (req) => {
  const url = new URL(req.url)
  const teacher = hasSession(req, 'teacher')
  if (req.method === 'GET') {
    const code = String(url.searchParams.get('code') || '').toUpperCase()
    if (!CODE.test(code)) return json(400, { error: 'code' })
    const st = await load(code)
    if (!st) return json(404, { error: 'gone' })
    const as = ['phone', 'peek'].includes(url.searchParams.get('as')) ? url.searchParams.get('as') : 'screen'
    return json(200, view(st, as, teacher))
  }
  if (req.method !== 'POST') return json(405, { error: 'method' }, { Allow: 'GET, POST' })
  if (!sameOrigin(req)) return json(403, { error: 'origin' })
  let b
  try { b = await req.json() } catch { return json(400, { error: 'body' }) }
  const as = b.as === 'phone' ? 'phone' : 'screen'

  if (b.op === 'create') {
    if (!teacher) return json(401, { error: 'locked' })
    const settings = { units: (b.units || []).map(Number).filter((u) => u >= 1 && u <= 8), diff: ['easy', 'medium', 'hard'].includes(b.diff) ? b.diff : 'mixed', actors: (b.actors || []).map(Number).filter((n) => n >= 1 && n <= 3) }
    const deck = deckFor(settings)
    if (!deck.length) return json(400, { error: 'empty' })
    let code = newCode()
    while (await load(code)) code = newCode()
    const st = { code, exp: Date.now() + TTL, settings, deck, i: 0, card: deck[0], phase: 'ready', secs: clampSecs(b.secs), endsAt: null, left: null, score: Array(Math.min(6, Math.max(1, Math.round(Number(b.teams) || 2)))).fill(0), names: (Array.isArray(b.names) ? b.names : []).slice(0, 6).map((x) => String(x).replace(/[^\p{L}\p{N} '-]/gu, '').slice(0, 40)), revealed: false, peekUntil: 0, solvedBy: null, done: false, v: 0 }
    await save(st)
    return json(200, view(st, 'screen', teacher))
  }

  const code = String(b.code || '').toUpperCase()
  if (!CODE.test(code)) return json(400, { error: 'code' })
  const st = await load(code)
  if (!st) return json(404, { error: 'gone' })
  const freeze = () => { st.left = leftOf(st); st.endsAt = null }
  const advance = () => {
    st.i += 1
    st.card = st.deck[st.i] ?? null
    st.done = !st.card
    Object.assign(st, { phase: st.card ? 'ready' : 'over', endsAt: null, left: null, revealed: false, peekUntil: 0, solvedBy: null })
  }
  switch (b.op) {
    case 'next': if (!st.done) advance(); break
    case 'start': if (st.card) { st.endsAt = Date.now() + (st.left && st.left > 0 && st.phase === 'paused' ? st.left : st.secs) * 1000; st.phase = 'acting'; st.left = null } break
    case 'pause': if (st.endsAt) { freeze(); st.phase = 'paused' } break
    case 'correct': {
      const t = Number(b.team)
      if (st.card && Number.isInteger(t) && t >= 0 && t < st.score.length && st.solvedBy == null) { st.score[t] += 1; st.solvedBy = t; freeze(); st.phase = 'solved'; st.revealed = true }
      break
    }
    case 'skip': // a kártya a pakli végére kerül, pont nélkül
      if (st.card) { st.deck.push(st.card); advance() }
      break
    case 'reveal': if (st.card) { st.revealed = true; freeze(); if (st.phase !== 'solved') st.phase = 'revealed' } break
    case 'peek': if (st.card && teacher && as === 'screen') st.peekUntil = Date.now() + 5000; break
    case 'secs': st.secs = clampSecs(b.secs); if (!st.endsAt) st.left = null; break
    case 'score': if (Array.isArray(b.score) && b.score.length === st.score.length) st.score = b.score.map((x) => Math.max(0, Math.round(Number(x) || 0))); break
    case 'end': st.done = true; st.phase = 'over'; freeze(); break
    default: return json(400, { error: 'op' })
  }
  await save(st)
  return json(200, view(st, as === 'phone' ? 'phone' : b.peek ? 'peek' : 'screen', teacher))
}

export const config = { path: '/api/actit' }
