// Act it out – a közös munkamenet kliensoldala (kivetítő, telefon, előnézet)
import { useCallback, useEffect, useRef, useState } from 'react'

export const ACT_PATH = '/act'
export const actUrl = (code) => `${window.location.origin}${ACT_PATH}/${code}`

async function call(method, body, query) {
  const r = await fetch(`/api/actit${query ? `?${new URLSearchParams(query)}` : ''}`, {
    method, credentials: 'same-origin', headers: method === 'POST' ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined,
  })
  const data = await r.json().catch(() => ({}))
  if (!r.ok) throw Object.assign(new Error(data.error || String(r.status)), { status: r.status })
  return data
}
export const createAct = (opts) => call('POST', { op: 'create', ...opts })

// a munkamenet állapota: rendszeres lekérdezés + műveletek; a szerver órájához igazítva
export function useAct(code, as = 'screen', every = 1000) {
  const [st, setSt] = useState(null)
  const [err, setErr] = useState('')
  const off = useRef(0)
  const seen = useRef(0)
  const take = useCallback((d) => { if (d.v >= seen.current) { seen.current = d.v; off.current = d.now - Date.now(); setSt(d) } }, [])
  useEffect(() => {
    if (!code) return undefined
    let live = true
    const tick = () => call('GET', null, { code, as }).then((d) => { if (live) { setErr(''); take(d) } }).catch((e) => { if (live) setErr(e.status === 404 ? 'gone' : 'offline') })
    tick()
    const id = setInterval(tick, every)
    const vis = () => { if (document.visibilityState === 'visible') tick() }
    document.addEventListener('visibilitychange', vis)
    return () => { live = false; clearInterval(id); document.removeEventListener('visibilitychange', vis) }
  }, [code, as, every, take])
  const act = useCallback((op, extra = {}) => call('POST', { op, code, as: as === 'phone' ? 'phone' : 'screen', ...extra }).then((d) => { take(d); return d }).catch((e) => { setErr(e.status === 404 ? 'gone' : 'offline') }), [code, as, take])
  return { st, err, act, offset: off }
}

// hátralévő másodpercek (futó óránál negyedmásodpercenként frissül)
export function useLeft(st, offset) {
  const [, force] = useState(0)
  useEffect(() => {
    if (!st?.endsAt) return undefined
    const id = setInterval(() => force((x) => x + 1), 250)
    return () => clearInterval(id)
  }, [st?.endsAt])
  if (!st) return 0
  if (!st.endsAt) return st.left ?? st.secs
  return Math.max(0, Math.ceil((st.endsAt - (Date.now() + (offset?.current || 0))) / 1000))
}

// QR-kód SVG-ként (qrcode-generator), a kivetítőn a telefon csatlakozásához
export async function qrSvg(text) {
  const { default: qrcode } = await import('qrcode-generator')
  const q = qrcode(0, 'M'); q.addData(text); q.make()
  const n = q.getModuleCount(); let d = ''
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + 2} ${r + 2}h1v1h-1z`
  return { d, size: n + 4 }
}
