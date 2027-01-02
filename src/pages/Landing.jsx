import { lazy, Suspense, useEffect, useReducer, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useLanguage, useTranslation } from '../i18n/LanguageContext.jsx'
import { areaArt } from '../components/AreaIllustrations.jsx'
import { YearWheel } from '../arttherapy/HoursIcons.jsx'
// a IV. Béla-kártya jelenete (rókás tanár + diákavatarok) külön csomagban
const SchoolCardArt = lazy(() => import('../components/SchoolCardArt.jsx'))
const SchoolArt = () => <Suspense fallback={null}><SchoolCardArt /></Suspense>
// a jelszómodal (és vele az animációs könyvtár) csak kattintásra töltődik: a nyitóoldal így kicsi és gyors
const PasswordModal = lazy(() => import('../components/PasswordModal.jsx'))
import {
  areaPath, LANGUAGE_PROFILES, isLanguageArea, isUnlocked, unlockedLanguageAreas,
  refreshSession, onSessionChange, loadClasses, classIdOf,
} from '../lib/unlock.js'
import '../components/Hero.css'
import './Landing.css'
import './LandingLp.css'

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

// Antalfai-kártya: a hóráskönyv világa – lassan forgó évkör, keringő pályák, halvány jelképek
const HoursArt = () => (
  <span className="lp-hours" aria-hidden="true">
    <span className="lp-hours__orbit"><i /></span>
    <span className="lp-hours__orbit lp-hours__orbit--2"><i /></span>
    <YearWheel className="lp-hours__wheel" />
    <svg className="lp-hours__sym" viewBox="0 0 24 24"><path d="M15 3a9 9 0 1 0 6 15.5A7.5 7.5 0 0 1 15 3z" /></svg>
    <svg className="lp-hours__sym" viewBox="0 0 24 24"><path d="M12 4 21 20H3zM7 14h10" /></svg>
    <svg className="lp-hours__sym" viewBox="0 0 24 24"><path d="M12 3v18M3 12h18M6 6l12 12M18 6 6 18" /></svg>
    <svg className="lp-hours__sym" viewBox="0 0 24 24"><path d="M12 12a1.5 1.5 0 1 1 1.5 1.5A3 3 0 1 1 10.5 10.5 4.5 4.5 0 1 1 15 15a6 6 0 1 1-6-6" /></svg>
  </span>
)

const Arrow = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
)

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

  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('kp-theme') || 'dark' } catch { return 'dark' }
  })
  const flipTheme = () => setTheme((v) => {
    const n = v === 'dark' ? 'light' : 'dark'
    try { localStorage.setItem('kp-theme', n) } catch { /* privát mód */ }
    return n
  })
  const [main1, main2, third] = l.areas
  const ThirdArt = areaArt[third.key]
  const card = (a, i) => {
    const Art = a.key === 'arttherapy' ? HoursArt : a.key === 'language' ? SchoolArt : areaArt[a.key]
    const open = tileOpen(a.key)
    return (
      <Link
        key={a.key}
        to={a.to}
        className={`lp-card lp-card--${a.key} rise`}
        style={rise(i + 1).style}
        onClick={(e) => openArea(e, a.key)}
        aria-haspopup={open ? undefined : 'dialog'}
      >
        <span className="lp-card__lock"><LockIcon open={open} /></span>
        <span className="lp-card__art"><Art /></span>
        <span className="lp-card__title" lang={language}>{a.title}</span>
        <span className="lp-card__go">{t.gate.submit}<Arrow /></span>
      </Link>
    )
  }

  return (
    <div className={`home lp lp--${theme}`}>
      <header className="lp__bar container fade">
        <button type="button" className="lp__theme" onClick={flipTheme} aria-label={theme === 'dark' ? 'Light mode' : 'Dark mode'}>
          <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M8 1.8a6.2 6.2 0 0 1 0 12.4z" fill="currentColor" /></svg>
        </button>
        <div className="hero-controls lp__lang">
          <button className={`hc-lang ${language === 'hu' ? 'hc-lang--active' : ''}`} onClick={() => setLanguage('hu')}>HU</button>
          <span className="hc-divider" />
          <button className={`hc-lang ${language === 'en' ? 'hc-lang--active' : ''}`} onClick={() => setLanguage('en')}>EN</button>
        </div>
      </header>

      <main className="lp__main container">
        <h1 className="lp__brand rise" style={rise(0).style}>
          <Link to="/" aria-label={l.title}>
            <img src={theme === 'dark' ? '/images/logo-night.svg' : '/images/logo-light.svg'} alt={l.title} fetchPriority="high" />
          </Link>
        </h1>

        {/* két fő terület: legyezőben, mint a Fülbevaló könyvei */}
        <nav className="lp__fan" aria-label={l.title}>
          <span className="lp__spark" aria-hidden="true" /><span className="lp__spark" aria-hidden="true" /><span className="lp__spark" aria-hidden="true" /><span className="lp__spark" aria-hidden="true" />
          {card(main1, 0)}
          {card(main2, 1)}
        </nav>

        {/* harmadlagos: a UX/UI portfólió kis, halk linkként */}
        <Link
          to={third.to}
          className="lp-third rise"
          style={rise(3).style}
          onClick={(e) => openArea(e, third.key)}
          aria-haspopup={tileOpen(third.key) ? undefined : 'dialog'}
        >
          <span className="lp-third__art"><ThirdArt /></span>
          <span>{third.title}</span>
          <span className="lp-third__lock"><LockIcon open={tileOpen(third.key)} /></span>
        </Link>

        <section className="lp-apps rise" aria-labelledby="apps-label" style={rise(4).style}>
          <h2 id="apps-label" className="lp-apps__label">{l.appsLabel}</h2>
          <div className="lp-apps__row">
            {l.apps.map((app) => (
              <a key={app.key} href={app.url} target="_blank" rel="noopener noreferrer" className={`lp-app lp-app--${app.key}`}>
                <span className="lp-app__tile">
                  {app.key === 'gombarat'
                    ? <span className="app__badge"><img src={app.logo} alt="" loading="lazy" /></span>
                    : <img src={app.logo} alt="" className="lp-app__logo" loading="lazy" />}
                </span>
                <span className="lp-app__text">
                  <span className="lp-app__name">{app.name}</span>
                  <span className="lp-app__tagline">{app.tagline}</span>
                </span>
                <span className="lp-app__ext" aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </section>
      </main>

      <footer className="lp__foot container">© {new Date().getFullYear()} H. Óvári Kitti</footer>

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
