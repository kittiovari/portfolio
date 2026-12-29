import { lazy, Suspense, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from '../i18n/LanguageContext.jsx'
import { classArt } from '../components/AreaIllustrations.jsx'
import { LANGUAGE_PROFILES, onSessionChange, loadClasses, logoutAll } from '../lib/unlock.js'
import '../components/Hero.css'
import './Landing.css'

// A pontozó tabló külön csomagban töltődik (a nyilvános oldalt nem lassítja)
const ClassBoard = lazy(() => import('../classroom/ClassBoard.jsx'))

// Egy nyelvoktatási csoport saját oldala (pl. /ivbela/nyek9b).
// A cím nyilvános, a bevezető és minden további tartalom a csoport védett
// tartalmából jön (csak az adott csoport jelszavával érhető el).
// Alatta a tanári Osztályterem csak olvasható nézete: pozitív pontok,
// csoportok, mai napirend, utasítások (a szerver szűri).
function ClassPage({ id }) {
  const t = useTranslation()
  // a cím az osztály tanár által megadott neve (szerver-nyilvántartás); csak ha az nem jött meg, az alapértelmezett
  const [, rerender] = useState(0)
  const [signedIn, setSignedIn] = useState(false)
  useEffect(() => { const off = onSessionChange(() => rerender((n) => n + 1)); loadClasses(); return off }, [])
  const title = LANGUAGE_PROFILES.find((p) => p.id === id)?.label ?? t.topics.classes?.[id]?.title ?? id.toUpperCase()
  const Art = classArt(`language-${id}`)
  // a böngészőfül címe a csoport neve (nem a portfólió címe)
  useEffect(() => {
    const prev = document.title
    document.title = `${title} · English`
    return () => { document.title = prev }
  }, [title])

  const heading = (
    <h1 className={`bento-portfolio-title class-title ${signedIn ? 'class-title--small' : ''}`}>
      {Art && <span className={`class-title__badge pw-profile__circle--language-${id}`} aria-hidden="true"><Art /></span>}
      {title}
    </h1>
  )

  return (
    <main className="landing">
      <div className="container landing__inner">
        <header className="bento-header">
          <div className="bento-header__titles">
            <div className="class-topbar">
              <div className="class-topbar__left">
                <Link to="/" className="bento-back">← {t.topics.back}</Link>
                {/* belépett diák: az osztálynév kicsiben, a vissza gomb mellett */}
                {signedIn && heading}
              </div>
              {/* kijelentkezés minden területről, utána a nyitóoldal */}
              <button type="button" className="class-logout" onClick={logoutAll}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 8l4 4-4 4M19 12H9" /></svg>
                Log out
              </button>
            </div>
            {!signedIn && heading}
          </div>
        </header>
        <Suspense fallback={<div className="cr-skeleton" />}>
          <ClassBoard cls={id} onSignedIn={setSignedIn} />
        </Suspense>
      </div>
    </main>
  )
}

export default ClassPage
