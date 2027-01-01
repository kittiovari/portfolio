import { useEffect, useRef } from 'react'

// A telefon / böngésző „vissza” gombja először a legfelső nyitott panelt (lap, fiók, játék,
// menü) zárja be, és csak akkor lép el az oldalról, ha már semmi sincs nyitva.
// Egyetlen „őr” bejegyzést tartunk az előzményekben, amíg van nyitott panel; ugyanazon az URL-en,
// a router állapotát megtartva, így az útvonal nem változik.
const stack = []
let guarded = false
let skip = 0
let bound = false

const live = () => stack.filter((e) => !e.closing)

function guard() {
  if (guarded) return
  guarded = true
  window.history.pushState({ ...(window.history.state || {}), crBack: 1 }, '')
}

function settle() {
  // a bezárás animációja alatt a panel még a veremben van; ami „closing”, az már nem számít
  if (live().length) guard()
  else if (guarded) {
    guarded = false
    // csak a saját őrbejegyzésünket vesszük vissza – ha közben a router máshová navigált, nem lépünk vissza
    if (window.history.state?.crBack) { skip += 1; window.history.back() }
  }
}

// ha közben új panel nyílt, és a „vissza” épp az ő őrbejegyzését vitte el, tegyünk vissza egyet –
// különben a következő „vissza” váratlanul elhagyná az oldalt
function reconcile() {
  if (live().length && !window.history.state?.crBack) { guarded = false; guard() }
}

function onPop() {
  if (skip) { skip -= 1; setTimeout(reconcile, 0); return }
  if (!guarded) return
  guarded = false
  const l = live()
  const top = l[l.length - 1]
  if (!top) return
  top.closing = true
  top.close()
  // ha alatta még van nyitott panel, a következő „vissza” azt zárja
  setTimeout(settle, 0)
  // ha a panel nem zárult be (pl. csak egy lépést lépett vissza, vagy a bezárást lemondták), maradjon „élő”
  setTimeout(() => { if (stack.includes(top) && top.closing) { top.closing = false; settle() } }, 900)
}

export function useBackClose(onClose, active = true) {
  const ref = useRef(onClose)
  ref.current = onClose
  useEffect(() => {
    if (!active || typeof window === 'undefined') return undefined
    if (!bound) { bound = true; window.addEventListener('popstate', onPop) }
    const entry = { close: () => ref.current?.(), closing: false }
    stack.push(entry)
    guard()
    return () => {
      const i = stack.indexOf(entry)
      if (i >= 0) stack.splice(i, 1)
      // kis késleltetés: ha egy panel bezárul és rögtön másik nyílik, ne ugráljon az előzmény
      setTimeout(settle, 30)
    }
  }, [active])
}
