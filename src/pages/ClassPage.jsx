import { lazy, Suspense, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage, useTranslation } from '../i18n/LanguageContext.jsx'
import { profileArt, classArt } from '../components/AreaIllustrations.jsx'
import { LANGUAGE_PROFILES, onSessionChange, loadClasses, classSlugOf } from '../lib/unlock.js'
import '../components/Hero.css'
import './Landing.css'

// A pontozó tabló külön csomagban töltődik (a nyilvános oldalt nem lassítja)
const ClassBoard = lazy(() => import('../classroom/ClassBoard.jsx'))

// Egy nyelvoktatási csoport saját oldala (pl. /nyelvoktatas/9b).
// A cím nyilvános, a bevezető és minden további tartalom a csoport védett
// tartalmából jön (csak az adott csoport jelszavával érhető el).
// Alatta a tanári Osztályterem csak olvasható nézete: pozitív pontok,
// csoportok, mai napirend, utasítások (a szerver szűri).
function ClassPage({ id }) {
  const { language, setLanguage } = useLanguage()
  const t = useTranslation()
  // a cím az osztály tanár által megadott neve (szerver-nyilvántartás); csak ha az nem jött meg, az alapértelmezett
  const [, rerender] = useState(0)
  useEffect(() => { const off = onSessionChange(() => rerender((n) => n + 1)); loadClasses(); return off }, [])
  const title = LANGUAGE_PROFILES.find((p) => p.id === id)?.label ?? t.topics.classes?.[id]?.title ?? id.toUpperCase()
  const Art = classArt(`language-${id}`)
  const TeacherArt = profileArt.teacher
  // a böngészőfül címe a csoport neve (nem a portfólió címe)
  useEffect(() => {
    const prev = document.title
    document.title = `${title} · English`
    return () => { document.title = prev }
  }, [title])

  return (
    <main className="landing">
      <div className="container landing__inner">
        <header className="bento-header">
          <div className="bento-header__titles">
            <Link to="/" className="bento-back">← {t.topics.back}</Link>
            <h1 className="bento-portfolio-title class-title">
              {Art && <span className={`class-title__badge pw-profile__circle--language-${id}`} aria-hidden="true"><Art /></span>}
              {title}
            </h1>
          </div>
          <div className="class-header__right">
            {/* Tanári belépés: az Osztályterembe (külön tanári jelszó) */}
            <Link to={`/classroom/${classSlugOf(id)}`} className="class-teacher-link" title="Teacher view (Classroom)">
              {TeacherArt && <span className="class-teacher-link__icon pw-profile__circle--teacher" aria-hidden="true"><TeacherArt /></span>}
              Teacher view
            </Link>
            <div className="hero-controls">
              <button className={`hc-lang ${language === 'hu' ? 'hc-lang--active' : ''}`} onClick={() => setLanguage('hu')}>HU</button>
              <span className="hc-divider" />
              <button className={`hc-lang ${language === 'en' ? 'hc-lang--active' : ''}`} onClick={() => setLanguage('en')}>EN</button>
            </div>
          </div>
        </header>
        <Suspense fallback={<div className="cr-skeleton" />}>
          <ClassBoard cls={id} />
        </Suspense>
      </div>
    </main>
  )
}

export default ClassPage
