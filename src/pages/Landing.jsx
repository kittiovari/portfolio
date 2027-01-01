import { lazy, Suspense, useEffect, useReducer, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useLanguage, useTranslation } from '../i18n/LanguageContext.jsx'
import { areaArt } from '../components/AreaIllustrations.jsx'
// a jelszómodal (és vele az animációs könyvtár) csak kattintásra töltődik: a nyitóoldal így kicsi és gyors
const PasswordModal = lazy(() => import('../components/PasswordModal.jsx'))
import {
  areaPath, LANGUAGE_PROFILES, isLanguageArea, isUnlocked, unlockedLanguageAreas,
  refreshSession, onSessionChange, loadClasses, classIdOf,
} from '../lib/unlock.js'
import '../components/Hero.css'
import './Landing.css'

// belépő animáció CSS-ből (Landing.css: .rise), elemenként késleltetve
const rise = (i) => ({ className: 'rise', style: { '--d': `${0.1 + i * 0.1}s` } })

function LockIcon({ open }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <rect x="3.5" y="7" width="9" height="6.5" rx="1.8" />
      <path d={open ? 'M5.5 7V5.2a2.5 2.5 0 0 1 4.9-.7' : 'M5.5 7V5.2a2.5 2.5 0 0 1 5 0V7'} />
    </svg>
  )
}

/*
  A nyitóoldal két módban fut:
  - sima nyitóoldal (/): a csempére kattintva nyílik a jelszómodal,
    helyes jelszó után a területi aloldalra navigálunk;
  - „kapu” mód (gateArea): ha valaki közvetlen URL-lel érkezik egy zárolt
    aloldalra, a nyitóoldal homályosítva látszik, előtte a modal. Helyes
    jelszó után az aloldal betölt (az URL marad), bezáráskor a nyitóoldalra
    kerül vissza.
*/
function Landing({ gateArea = null, onUnlock }) {
  const { language, setLanguage } = useLanguage()
  const t = useTranslation()
  const l = t.landing
  const navigate = useNavigate()
  const [pending, setPending] = useState(gateArea)
  // a tanári osztályoldalon (/classroom/9b) a csoport jelszava is elfogadott – az a csoportoldalt nyitja
  const { pathname } = useLocation()
  const classParam = gateArea === 'teacher' ? (pathname.match(/^\/classroom\/([a-z0-9]{1,24})\/?$/i) || [])[1] : null
  const altArea = classParam ? `language-${classIdOf(classParam.toLowerCase())}` : null

  // A lakat ikonok állapotát a szervertől kérdezzük (a süti HttpOnly, a JS nem látja)
  const [, rerender] = useReducer((x) => x + 1, 0)
  useEffect(() => {
    const off = onSessionChange(rerender)
    if (!gateArea) refreshSession()
    else loadClasses() // a profilválasztóban az osztályok aktuális neve
    return off
  }, [gateArea])

  // A Nyelvoktatás csempe mögött csoportonként külön terület van (language-9b, …)
  const tileKey = (key) => (isLanguageArea(key) ? 'language' : key)
  const titleOf = (key) => l.areas.find((a) => a.key === tileKey(key))?.title ?? (key === 'teacher' ? 'Classroom' : '')
  const tileOpen = (key) => (key === 'language' ? unlockedLanguageAreas().length > 0 : isUnlocked(key))

  const openArea = (e, key) => {
    e.preventDefault()
    if (key === 'language') {
      // Ha pontosan egy csoport van feloldva, egyenesen annak az oldalára megyünk
      const open = unlockedLanguageAreas()
      if (open.length === 1) navigate(areaPath(open[0]))
      else setPending('language')
      return
    }
    if (isUnlocked(key)) navigate(areaPath(key))
    else setPending(key)
  }

  // A modal a ténylegesen feloldott terület azonosítójával hív vissza
  const handleSuccess = (unlockedArea) => {
    setPending(null)
    if (gateArea && unlockedArea === gateArea) onUnlock?.()
    else navigate(areaPath(unlockedArea))
  }

  const handleClose = () => {
    setPending(null)
    if (gateArea) navigate('/', { replace: true })
  }

  return (
    <div className="home">
      {/* Fejléc: logó + nyelvváltó */}
      <header className="home__bar container fade">
        <h1 className="home__brand">
          <Link to="/" aria-label={l.title}><img src="/images/logo-light.svg" alt={l.title} fetchPriority="high" /></Link>
        </h1>
        <div className="hero-controls">
          <button className={`hc-lang ${language === 'hu' ? 'hc-lang--active' : ''}`} onClick={() => setLanguage('hu')}>HU</button>
          <span className="hc-divider" />
          <button className={`hc-lang ${language === 'en' ? 'hc-lang--active' : ''}`} onClick={() => setLanguage('en')}>EN</button>
        </div>
      </header>

      <main className="home__main container">
        {/* Három terület – a fő hangsúly */}
        <nav className="areas" aria-label={l.title}>
          {l.areas.map((a, i) => {
            const Art = areaArt[a.key]
            const open = tileOpen(a.key)
            return (
              <div key={a.key} className="areas__cell rise" style={rise(i).style}>
                <Link
                  to={a.to}
                  className={`area area--${a.key}`}
                  onClick={(e) => openArea(e, a.key)}
                  aria-haspopup={open ? undefined : 'dialog'}
                >
                  <span className="area__lock"><LockIcon open={open} /></span>
                  <span className="area__art"><Art /></span>
                  <span className="area__foot">
                    <span className="area__title" lang={language}>{a.title}</span>
                    <span className="area__go" aria-hidden="true">
                      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
                    </span>
                  </span>
                </Link>
              </div>
            )
          })}
        </nav>

        {/* Saját appok – vonallal leválasztva, középen, kompakt kártyákon */}
        <section className="apps rise" aria-labelledby="apps-label" style={rise(3).style}>
          <div className="apps__divider" role="presentation">
            <span />
            <h2 id="apps-label" className="apps__label">{l.appsLabel}</h2>
            <span />
          </div>
          <div className="apps__row">
            {l.apps.map((app) => (
              <a key={app.key} href={app.url} target="_blank" rel="noopener noreferrer" className={`app app--${app.key}`}>
                <span className="app__tile">
                  {app.key === 'gombarat'
                    ? <span className="app__badge"><img src={app.logo} alt="" loading="lazy" /></span>
                    : <img src={app.logo} alt="" className="app__logo" loading="lazy" />}
                </span>
                <span className="app__text">
                  <span className="app__name">{app.name}</span>
                  <span className="app__tagline">{app.tagline}</span>
                </span>
                <span className="app__ext" aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </section>
      </main>

      <footer className="home__foot container">© {new Date().getFullYear()} H. Óvári Kitti</footer>

      <Suspense fallback={null}>
        {pending && (
          <PasswordModal
            key={isLanguageArea(pending) ? 'language' : pending}
            area={pending}
            title={titleOf(pending)}
            // Nyelvoktatás: profilválasztó; közvetlen osztály-URL-nél előre kijelölve
            profiles={isLanguageArea(pending) ? LANGUAGE_PROFILES : null}
            initialProfile={pending !== 'language' && isLanguageArea(pending) ? pending : null}
            onSuccess={handleSuccess}
            onClose={handleClose}
            altArea={pending === 'teacher' ? altArea : null}
          />
        )}
      </Suspense>
    </div>
  )
}

export default Landing
