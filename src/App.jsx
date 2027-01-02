import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom'
import Landing from './pages/Landing.jsx'
// a többi oldal külön csomagban: a nyitóoldal csak a saját kódját tölti le
const UX = lazy(() => import('./pages/UX.jsx'))
const CV = lazy(() => import('./pages/CV.jsx'))
const ClassPage = lazy(() => import('./pages/ClassPage.jsx'))
// Az Osztályterem külön csomagban töltődik (a nyilvános oldalt nem lassítja)
const Classroom = lazy(() => import('./pages/Classroom.jsx'))
const ClassroomIndex = lazy(() => import('./pages/Classroom.jsx').then((m) => ({ default: m.ClassroomIndex })))
const SpotifyCallback = lazy(() => import('./classroom/session.jsx').then((m) => ({ default: m.SpotifyCallback })))
// A művészetterápiás hóráskönyv is külön csomagban
const BookOfHours = lazy(() => import('./arttherapy/BookOfHours.jsx'))
const ActPhone = lazy(() => import('./act/ActPhone.jsx'))
const lazyEl = (el) => <Suspense fallback={<div className="home" aria-busy="true" />}>{el}</Suspense>
import { areaPath, fetchContent, logoutArea, refreshSession, unlockedLanguageAreas, classIdOf, classSlugOf, classesReady } from './lib/unlock.js'
import { useProtectedContent } from './i18n/LanguageContext.jsx'

// Oldalváltáskor az új oldal tetejére ugrunk; #horgonynál a horgonyhoz.
function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) { window.scrollTo(0, 0); return }
    const id = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant', block: 'start' }), 80)
    return () => clearTimeout(id)
  }, [pathname, hash])
  return null
}

/*
  Kilépés az osztályoldalról: ha a tanári Osztályteremből vagy egy csoport oldaláról
  bármerre továbblépünk (pl. vissza a kittipedia nyitóoldalára, a böngésző Vissza
  gombjával is), a belépés megszűnik – újra be kell írni a jelszót.
*/
const protectedGroup = (pathname) => {
  if (/^\/(classroom|osztalyterem)(\/|$)/.test(pathname)) return 'teacher'
  const m = pathname.match(/^\/(?:ivbela|nyelvoktatas)\/([a-z0-9]{1,24})(\/|$)/)
  return m ? `language-${classIdOf(m[1])}` : null
}
function SessionGuard() {
  const { pathname } = useLocation()
  const { removeProtected } = useProtectedContent()
  const prev = useRef(protectedGroup(pathname))
  useEffect(() => {
    const was = prev.current
    const now = protectedGroup(pathname)
    prev.current = now
    if (was && was !== now) { removeProtected(was); logoutArea(was) }
  }, [pathname, removeProtected])
  return null
}

/*
  Zárolt területi oldal. A tartalom NINCS benne a letöltött kódban: a szerver
  csak érvényes (HttpOnly) munkamenet-süti mellett adja ki. Esetek:
  - érvényes süti (csempéről jött, frissít, könyvjelző a 7 napos érvényességen belül)
    → a tartalom letöltődik, az oldal megjelenik;
  - nincs/lejárt süti (közvetlen URL, megosztott link, más böngésző)
    → a nyitóoldal homályosítva, előtte a jelszómodal;
      helyes jelszó → a szerver sütit ad, a tartalom letöltődik, az URL marad
      (#horgonyt is követi); bezárás (X, Esc, háttér) → vissza a nyitóoldalra.
  - a szerver nem elérhető → szintén a jelszómodal, ami jelzi a hibát.
*/
function Gated({ area, children }) {
  const { hash } = useLocation()
  const { protectedContent, addProtected } = useProtectedContent()
  const [state, setState] = useState(() => (protectedContent[area] ? 'open' : 'checking'))

  const load = useCallback(async () => {
    const res = await fetchContent(area)
    if (res.status === 200) {
      addProtected(area, res.data)
      setState('open')
    } else {
      setState('locked')
    }
  }, [area, addProtected])

  useEffect(() => {
    if (state === 'checking') load()
  }, [state, load])

  useEffect(() => {
    if (state !== 'open' || !hash) return
    const id = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant', block: 'start' }), 120)
    return () => clearTimeout(id)
  }, [state, hash])

  if (state === 'open') return children
  if (state === 'checking') return <div className="home" aria-busy="true" />
  return <Landing gateArea={area} onUnlock={() => setState('checking')} />
}

/*
  /ivbela – csoportválasztó belépési pont (régi címe: /nyelvoktatas).
  - ha pontosan egy csoport van feloldva ebben a böngészőben → egyenesen oda;
  - különben a nyitóoldal homályosítva, előtte a profilválasztós jelszómodal;
    azonosítás után a kiválasztott csoport saját aloldalára érkezünk.
*/
function LanguageHub() {
  const [target, setTarget] = useState(undefined)
  useEffect(() => {
    let alive = true
    refreshSession().then(() => {
      if (!alive) return
      const open = unlockedLanguageAreas()
      setTarget(open.length === 1 ? areaPath(open[0]) : null)
    })
    return () => { alive = false }
  }, [])
  if (target === undefined) return <div className="home" aria-busy="true" />
  if (target) return <Navigate to={target} replace />
  return <Landing gateArea="language" />
}

// Bármely nyelvi csoport oldala (az osztálynyilvántartás alapján) – saját jelszóval
// Régi csoportcím (/nyelvoktatas/:id) → /ivbela/:id (a #hash is megmarad)
function OldClassPage() {
  const { id } = useParams()
  const { hash } = useLocation()
  return <Navigate to={`/ivbela/${id}${hash}`} replace />
}
// Régi tanári cím (/osztalyterem/:cls) → /classroom/:cls
function OldClassroom() {
  const { cls } = useParams()
  return <Navigate to={`/classroom/${cls}`} replace />
}

// A címben a csoport URL-neve (nyek9b), régi azonosítója (9b) vagy névből képzett aliasa (ifonkupiz)
// állhat: feloldjuk az adatkulcsra (id), és a fő címre (URL-név) irányítunk át.
function useClassParam(param) {
  const [ready, setReady] = useState(false)
  useEffect(() => { let alive = true; classesReady().then(() => { if (alive) setReady(true) }); return () => { alive = false } }, [])
  if (!ready) return null
  const id = classIdOf(param)
  return { id, slug: classSlugOf(id) }
}
function ClassRoute() {
  const { id: param = '' } = useParams()
  const { hash } = useLocation()
  const c = useClassParam(param)
  if (!/^[a-z0-9]{1,24}$/.test(param)) return <Navigate to="/ivbela" replace />
  if (!c) return <div className="home" aria-busy="true" />
  if (c.slug !== param) return <Navigate to={`/ivbela/${c.slug}${hash}`} replace />
  return <Gated area={`language-${c.id}`} key={`language-${c.id}`}>{lazyEl(<ClassPage id={c.id} />)}</Gated>
}
function TeacherClassRoute() {
  const { cls: param = '' } = useParams()
  const { hash } = useLocation()
  const c = useClassParam(param)
  if (!c) return <div className="home" aria-busy="true" />
  if (c.slug !== param) return <Navigate to={`/classroom/${c.slug}${hash}`} replace />
  return lazyEl(<Classroom clsId={c.id} />)
}

function App() {
  return (
    <>
      <ScrollToTop />
      <SessionGuard />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/ux" element={<Gated area="ux" key="ux">{lazyEl(<UX />)}</Gated>} />
        <Route path="/ivbela" element={<LanguageHub />} />
        <Route path="/ivbela/:id" element={<ClassRoute />} />
        {/* az Antalfai alatt most csak a hóráskönyv van: belépés után rögtön az nyílik */}
        <Route path="/muveszetterapia" element={<Navigate to="/muveszetterapia/horaskonyv" replace />} />
        <Route path="/muveszetterapia/horaskonyv/:month?" element={<Gated area="arttherapy" key="arttherapy">{lazyEl(<BookOfHours />)}</Gated>} />
        {/* Tanári Osztályterem (pontozás, jelenlét, órai eszközök) – külön tanári jelszóval */}
        <Route path="/classroom" element={<Gated area="teacher" key="teacher">{lazyEl(<ClassroomIndex />)}</Gated>} />
        <Route path="/osztalyterem/spotify" element={lazyEl(<SpotifyCallback />)} />
        <Route path="/classroom/:cls" element={<Gated area="teacher" key="teacher"><TeacherClassRoute /></Gated>} />
        {/* Act it out: a tanár telefonja a kivetítőn látható kóddal (belépés nélkül) */}
        <Route path="/act/:code?" element={lazyEl(<ActPhone />)} />
        <Route path="/cv" element={lazyEl(<CV />)} />
        {/* Rövid / alternatív címek */}
        <Route path="/osztalyterem" element={<Navigate to="/classroom" replace />} />
        <Route path="/osztalyterem/:cls" element={<OldClassroom />} />
        <Route path="/oktatas" element={<Navigate to="/ivbela" replace />} />
        {/* régi címek: /nyelvoktatas → /ivbela (a diákoknál kint lévő linkek miatt) */}
        <Route path="/nyelvoktatas" element={<Navigate to="/ivbela" replace />} />
        <Route path="/nyelvoktatas/:id" element={<OldClassPage />} />
        <Route path="/muveszet" element={<Navigate to="/muveszetterapia/horaskonyv" replace />} />
        {/* Ismeretlen cím → nyitóoldal */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default App
