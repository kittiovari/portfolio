import { useEffect, useState } from 'react'
import Avatar from './Avatar.jsx'
import { AVATAR } from './model.js'

/*
  Közös hibaképernyő (diák- és tanári oldal): saját illusztráció, rövid emberi szöveg, „Try again”.
    kind: 'error'   – szerver- vagy egyéb hiba (az adatok biztonságban vannak)
          'offline' – nincs internet (visszatéréskor magától újratölt)
          'locked'  – lejárt belépés („Log in again”)
    details: technikai ok (csak a tanári oldalon adjuk át – a diák nem lát hibakódot)
*/
const COPY = {
  error: { title: 'Something went wrong on our side', text: 'Your data is safe. Give it a moment and try again.' },
  offline: { title: 'You seem to be offline', text: 'Check your Wi‑Fi or mobile data – the page reloads by itself when you’re back.' },
  locked: { title: 'Your session has expired', text: 'For safety, you were logged out. Log in again to continue.' },
}

export function ErrorState({ kind = 'error', onRetry, details = '', loginHref = '' }) {
  const [offline, setOffline] = useState(() => typeof navigator !== 'undefined' && navigator.onLine === false)
  useEffect(() => {
    const on = () => { setOffline(false); if (kind !== 'locked') onRetry?.() }
    const off = () => setOffline(true)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off) }
  }, [kind, onRetry])
  const k = kind === 'locked' ? 'locked' : offline ? 'offline' : kind
  const c = COPY[k] || COPY.error
  return (
    <div className={`cr-errstate cr-errstate--${k}`} role="alert">
      <ErrorArt kind={k} />
      <h2 className="cr-errstate__title">{c.title}</h2>
      <p className="cr-errstate__text">{c.text}</p>
      <div className="cr-errstate__actions">
        {k === 'locked'
          ? <a className="cr-btn cr-btn--primary" href={loginHref || window.location.pathname}>Log in again</a>
          : <button type="button" className="cr-btn cr-btn--primary" onClick={() => onRetry?.()}>Try again</button>}
      </div>
      {details && k === 'error' && (
        <details className="cr-errstate__details">
          <summary>Details</summary>
          <code>{details}</code>
        </details>
      )}
    </div>
  )
}

// Az osztály saját avatar-szörnyecskéje (a lap avatar-családjában), finoman animálva;
// mellette egy kis kellék: kihúzott dugó (hiba), áthúzott wifi (offline), kulcs (lejárt belépés)
const FACE = {
  error: { c: 0, b: 1, e: 'big', m: 'o', x: 2, h: 0, hc: 0 },
  offline: { c: 2, b: 3, e: 'sleepy', m: 'cat', x: 3, h: 7, hc: 4 },
  locked: { c: 4, b: 0, e: 'wink', m: 'smile', x: 1, h: 0, hc: 0 },
}
const toIdx = (f) => ({ ...f, e: AVATAR.eyes.indexOf(f.e), m: AVATAR.mouths.indexOf(f.m) })

function ErrorArt({ kind }) {
  return (
    <div className="cr-errart" aria-hidden="true">
      <span className="cr-errart__mon"><Avatar a={toIdx(FACE[kind] || FACE.error)} /></span>
      <svg className={`cr-errart__prop cr-errart__prop--${kind}`} viewBox="0 0 48 48">
        {kind === 'error' && <>
          <path d="M4 40c8 0 10-10 16-14" className="cr-errart__cable" />
          <rect x="18" y="16" width="12" height="13" rx="3" className="cr-errart__fill" transform="rotate(-25 24 22)" />
          <path d="M28 12l3-6M33 17l6-3M36 24h6" className="cr-errart__spark" />
        </>}
        {kind === 'offline' && <>
          <path d="M8 22a23 23 0 0 1 32 0" className="cr-errart__faded" />
          <path d="M14 28a14 14 0 0 1 20 0" className="cr-errart__faded" />
          <circle cx="24" cy="35" r="2.6" className="cr-errart__dot" />
          <path d="M9 12l30 28" className="cr-errart__strike" />
        </>}
        {kind === 'locked' && <>
          <circle cx="15" cy="24" r="8" className="cr-errart__fill" />
          <circle cx="15" cy="24" r="2.6" className="cr-errart__hole" />
          <path d="M23 24h20M37 24v6M42 24v4" className="cr-errart__line" />
        </>}
      </svg>
    </div>
  )
}
