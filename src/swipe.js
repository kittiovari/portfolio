// Húzásos lapozás érintőképernyőn (telefon, tablet, érintős tábla) – egyetlen, közös megoldás.
// Ahol egy nézetben van előre / vissza lépés, a gombokra elég ráírni:
//   data-swipe-next  – balra húzás ezt nyomja meg
//   data-swipe-prev  – jobbra húzás ezt nyomja meg
// A húzás a legközelebbi [data-swipe] tárolóra, ha nincs ilyen, a legfelső nyitott panelre / teljes képernyőre vonatkozik
// (a főoldalon, nyitott panel nélkül csak [data-swipe] tárolóban lapoz).
// Nem lapoz, ha a húzás szövegmezőben, rajzlapon, vízszintesen görgethető sávban vagy [data-noswipe] elemen indul.

const MIN_DX = 60
const MAX_MS = 800
const SKIP = 'input, textarea, select, [contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"], canvas, [data-noswipe]'

let start = null

function scope(el) {
  const own = el.closest('[data-swipe]')
  if (own) return own
  return el.closest('.cr-overlay, .cr-full, .pw-overlay')
}

// vízszintesen görgethető elem (pl. fejezetsáv, kártyasor) a húzás útjában – ott a görgetés az elsődleges
function scrollsX(el, stop) {
  for (let e = el; e && e !== stop && e !== document.body; e = e.parentElement) {
    if (e.scrollWidth > e.clientWidth + 2) {
      const o = getComputedStyle(e).overflowX
      if (o === 'auto' || o === 'scroll') return true
    }
  }
  return false
}

const visible = (b) => !b.disabled && b.getAttribute('aria-disabled') !== 'true' && b.getClientRects().length > 0

function onStart(e) {
  if (e.touches.length !== 1) { start = null; return }
  const t = e.touches[0]
  const el = e.target instanceof Element ? e.target : null
  if (!el || el.closest(SKIP)) { start = null; return }
  const box = scope(el)
  if (!box || scrollsX(el, box)) { start = null; return }
  start = { x: t.clientX, y: t.clientY, at: Date.now(), box }
}

function onEnd(e) {
  const s = start
  start = null
  if (!s || e.changedTouches.length !== 1) return
  const t = e.changedTouches[0]
  const dx = t.clientX - s.x
  const dy = t.clientY - s.y
  if (Date.now() - s.at > MAX_MS || Math.abs(dx) < MIN_DX || Math.abs(dx) < Math.abs(dy) * 1.5) return
  // ha közben szöveget jelölt ki, nem lapozunk
  if (String(window.getSelection?.() || '').length > 0) return
  const attr = dx < 0 ? '[data-swipe-next]' : '[data-swipe-prev]'
  const btns = [...s.box.querySelectorAll(attr)].filter(visible)
  const b = btns[btns.length - 1]
  if (!b) return
  b.click()
  // rövid visszajelzés: a tároló egy picit a húzás irányába „billen”
  s.box.classList.remove('is-swiped-next', 'is-swiped-prev')
  void s.box.offsetWidth
  s.box.classList.add(dx < 0 ? 'is-swiped-next' : 'is-swiped-prev')
  setTimeout(() => s.box.classList.remove('is-swiped-next', 'is-swiped-prev'), 320)
}

let on = false
export function installSwipe() {
  if (on || typeof document === 'undefined') return
  on = true
  document.addEventListener('touchstart', onStart, { passive: true })
  document.addEventListener('touchend', onEnd, { passive: true })
  document.addEventListener('touchcancel', () => { start = null }, { passive: true })
}
