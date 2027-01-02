// A területi oldalak feloldása – a böngésző oldaláról.
// Itt NINCS jelszó, hash vagy védett tartalom: minden ellenőrzés a szerveren
// (Netlify Functions) történik, a feloldást egy HttpOnly süti tartja nyilván,
// amit a JavaScript nem is lát. Ez a modul csak kérdez és megjegyzi a választ.

export const AREAS = {
  'language-9b': { path: '/ivbela/9b' },
  'language-9d': { path: '/ivbela/9d' },
  arttherapy: { path: '/muveszetterapia/horaskonyv' },
  ux: { path: '/ux' },
  teacher: { path: '/classroom' },
}

// Egy terület oldala (a nyelvi csoportoké dinamikus: /ivbela/<id>)
export const areaPath = (area) => (area?.startsWith('language-') ? `/ivbela/${classSlugOf(area.slice(9))}` : AREAS[area]?.path || '/')

// A Nyelvoktatás csempe mögötti csoportok (profilválasztó a jelszómodalban).
// Az alap lista a 9b/9d; a többit a szerver osztálynyilvántartása adja (loadClasses).
export const LANGUAGE_PROFILES = [
  { area: 'language-9b', id: '9b', label: 'NYEK9B', slug: 'nyek9b', alias: 'nyek9b' },
  { area: 'language-9d', id: '9d', label: 'NYEK9D', slug: 'nyek9d', alias: 'nyek9d' },
  // Tanári belépés ugyanitt (külön tanári jelszóval) → Osztályterem
  { area: 'teacher', id: 'tanar', label: 'Teacher' },
]
// A csoport címe (URL-név, pl. nyek9b) ↔ az adatok kulcsa (id, pl. 9b). A címben az id, az URL-név
// és a megjelenített névből képzett alias (pl. ifonkupiz) is elfogadott; a fő cím az URL-név.
const groups = () => LANGUAGE_PROFILES.filter((p) => p.area.startsWith('language-'))
export const classIdOf = (p) => {
  const g = groups()
  return (g.find((c) => c.id === p) || g.find((c) => c.slug === p) || g.find((c) => c.alias === p))?.id || p
}
// a fő cím a csoport megjelenített nevéből képzett álnév (pl. ifonkupiz); ha az ütközne egy másik
// csoport címével, az URL-név (nyek9b). A régi címek (9b, nyek9b) ide irányítanak.
export const classSlugOf = (id) => {
  const c = groups().find((x) => x.id === id)
  if (!c) return id
  return c.alias && classIdOf(c.alias) === id ? c.alias : c.slug || id
}
let classesPromise = null
// az osztálylista egyszeri betöltése (a címek feloldásához; hiba esetén az alap lista marad)
export const classesReady = () => (classesPromise ||= loadClasses())
export const isLanguageArea = (area) => area === 'language' || area.startsWith('language-')
export const unlockedLanguageAreas = () => LANGUAGE_PROFILES.filter((p) => p.area.startsWith('language-') && isUnlocked(p.area)).map((p) => p.area)

// A szervertől utoljára kapott állapot (csak a lakat ikonokhoz / gyors navigációhoz)
let known = new Set()
const listeners = new Set()
const emit = () => listeners.forEach((fn) => fn())

export const isUnlocked = (area) => known.has(area)

export function onSessionChange(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function markUnlocked(area) {
  known.add(area)
  emit()
}

export async function loadClasses() {
  try {
    const res = await fetch('/api/classes', { credentials: 'same-origin', cache: 'no-store' })
    if (!res.ok) return
    const { classes = [] } = await res.json()
    const teacher = LANGUAGE_PROFILES.filter((p) => p.area === 'teacher')
    const list = classes.filter((c) => !c.archived).map((c) => ({ area: `language-${c.id}`, id: c.id, label: c.label, slug: c.slug || c.id, alias: c.alias || '' }))
    if (!list.length) return
    LANGUAGE_PROFILES.splice(0, LANGUAGE_PROFILES.length, ...list, ...teacher)
    emit()
  } catch { /* marad az alap lista */ }
}

export async function refreshSession() {
  loadClasses()
  try {
    const res = await fetch('/api/session', { credentials: 'same-origin', cache: 'no-store' })
    if (res.ok) {
      const data = await res.json()
      known = new Set(Array.isArray(data.unlocked) ? data.unlocked : [])
      emit()
    }
  } catch {
    /* hálózati hiba: marad a korábbi állapot */
  }
  return known
}

// Jelszó ellenőrzése a szerveren.
// Visszatérés: { ok: true } vagy { ok: false, reason: 'wrong'|'locked'|'unavailable', retryAfter? }
export async function checkPassword(area, password, alt = null) {
  if (!password.trim()) return { ok: false, reason: 'wrong' }
  try {
    const res = await fetch('/api/unlock', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ area, password, ...(alt ? { alt } : {}) }),
    })
    if (res.ok) {
      // a tanári kapun a csoport jelszavával: a csoport területe nyílik meg
      const data = await res.json().catch(() => ({}))
      const opened = data.area || area
      markUnlocked(opened)
      return { ok: true, area: opened }
    }
    const data = await res.json().catch(() => ({}))
    if (res.status === 429) return { ok: false, reason: 'locked', retryAfter: data.retryAfter }
    if (res.status === 401) return { ok: false, reason: 'wrong' }
    return { ok: false, reason: 'unavailable' }
  } catch {
    return { ok: false, reason: 'unavailable' }
  }
}

// Kijelentkezés egy területről (a süti törlése a szerveren, az emlékezett állapot is)
export async function logoutArea(area) {
  known.delete(area)
  emit()
  try {
    await fetch('/api/session', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ area }),
    })
  } catch { /* a süti 7 nap után úgyis lejár */ }
}

// Kijelentkezés MINDEN területről (tanári és diák nézet „Log out” gombja), utána a nyitóoldal
export async function logoutAll() {
  known.clear()
  emit()
  try { Object.keys(sessionStorage).filter((k) => k.startsWith('kp-code-')).forEach((k) => sessionStorage.removeItem(k)) } catch { /* */ }
  try {
    await fetch('/api/session', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ logout: true }),
    })
  } catch { /* a süti 7 nap után úgyis lejár */ }
  window.location.assign('/')
}

// Védett tartalom lekérése. { status: 200, data } | { status: 401 } | { status: 0 }
export async function fetchContent(area) {
  try {
    const res = await fetch(`/api/content/${area}`, { credentials: 'same-origin', cache: 'no-store' })
    if (res.status === 401) {
      known.delete(area)
      emit()
      return { status: 401 }
    }
    if (!res.ok) return { status: res.status }
    markUnlocked(area)
    return { status: 200, data: await res.json() }
  } catch {
    return { status: 0 }
  }
}
