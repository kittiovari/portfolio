import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext.jsx'
import PasswordModal from '../components/PasswordModal.jsx'
import { MONTHS, MONTH_NAMES, WEEKDAYS, CALENDAR, KINDS, TYPE_IDS, monthById, currentMonthId } from './calendarium.js'
import { LITERATURE, PERIODS } from './kalendarium-data.js'
import { ARCHETYPES, HAMANN } from './archetipus-data.js'
import { DAY_IMAGES } from './kalendarium-kepek.js'
import { JANKOVICS, JK_DAYS, JK_SIGNS, JK_MONTHS } from './forras-jankovics.js'
import { SILVERMAN, SV_SIGNS, SV_ELEMENTS } from './forras-silverman.js'
import { ARISTOTLE, COSMOS } from './forras-arisztotelesz.js'
import { ANTALFAI, KKM_INTRO, KKM_SEASONS, KKM_TRANSITIONS, KKM_ELEMENTS, KKM_MONTHS, SEASON_OF } from './forras-antalfai.js'
import { MoonIcon, SEASON_ICON, TYPE_ICON, Search, Plus, Lock, Close, Pencil, Trash, ImageIcon, LinkIcon } from './HoursIcons.jsx'
import '../components/Hero.css'
import '../pages/Landing.css'
import { monthPhases, dayPhase, formatPhaseTime } from './moon.js'
import './BookOfHours.css'

/*
  Hóráskönyv – /muveszetterapia/horaskonyv/:month
  Bal oldalon az évkör 12 hónapja (2026. szept. – 2027. aug.), jobbra a kiválasztott
  hónap naptára (jeles napok, csillagjegy) és a hónap gyűjteménye rácsban.
  - Olvasás: a művészetterápia jelszavával.
  - Hozzáadás/szerkesztés: csak a tanári (saját) jelszóval – a szerver ellenőrzi.
*/

const L = {
  hu: {
    back: 'Antalfai művészetterápia',
    title: 'Hóráskönyv',
    months: 'Évkör',
    semester: 'Félév',
    now: 'Most',
    search: 'Keresés a gyűjteményben…',
    allTypes: 'Mind',
    add: 'Új elem',
    edit: 'Szerkesztés',
    editHint: 'Szerkesztéshez a saját (tanári) jelszavad kell.',
    ownerTitle: 'Hóráskönyv szerkesztése',
    kinds: { folk: 'Népi', religious: 'Vallási', astro: 'Asztrológiai', symbol: 'Jelkép' },
    zodiac: 'Csillagjegy',
    zodiacEmpty: 'Még nincs megadva',
    daysTitle: 'Jeles napok',
    moon: 'Holdfázisok',
    moonNote: 'Budapesti idő szerint',
    phases: { new: 'Újhold', first: 'Első negyed', full: 'Telihold', last: 'Utolsó negyed' },
    lit: (n) => `${n}% megvilágítva`,
    daysEmpty: 'Ehhez a hónaphoz még nincs forrásból feltöltött jeles nap.',
    from: (d) => `${d}. naptól`,
    to: (d) => `${d}. napig`,
    element: 'Elem',
    east: 'Keleten',
    exalted: 'Erőben',
    domicile: 'Otthon',
    exile: 'Száműzetésben',
    decans: 'Dekanátusai',
    customs: 'Népszokás',
    source: 'Forrás',
    literature: 'Felhasznált irodalom',
    periods: 'Időszakok',
    commons: 'Wikimedia Commons',
    zodiacSheets: 'A hónap csillagjegyei',
    kkm: { title: 'Művészetterápia', about: 'Az évkör a Katarzisz Komplex Művészetterápiában', archetype: 'Archetípusa', christian: 'Keresztény hagyomány', folkName: 'Népi név', element: 'Eleme', lifeStage: 'Életkori analógia', content: 'Lelki tartalma', goal: 'Művészetterápiás cél', symptoms: 'Tünetileg', decor: 'Asztali dísz', theory: 'Elmélet, felvezető téma', warmup: 'Ráhangoló gyakorlat', poems: 'Versek', music: 'Zene', home: 'Otthoni feladat', season: 'Évszak', elements: 'A négy elem az évkörben', empty: 'Ehhez a hónaphoz még nincs foglalkozástervezet a forrásból.' },
    symbol: 'Jelkép',
    monthSymbols: 'A hónap jelképei (Jankovics)',
    cosmos: 'A világ rendje (Arisztotelész)',
    spheres: 'A kozmosz rétegei kívülről befelé',
    seasons: 'Évszakok, a Nap járása',
    arch: {
      title: 'Archetípus (Hamann)', message: 'Kulcsmondat', keywords: 'Kulcsszavak', period: 'Időszaka', quality: 'Minősége', ruler: 'Uralkodója',
      house: 'Háza', opposite: 'Szemközti jegy', theme: 'Témája', goal: 'Célja', learning: 'Tanulási feladata', tale: 'Meséje',
      corr: 'Megfelelések', psyche: 'Lélektana (Silverman)', essence: 'Lényege', shadow: 'Árnyoldala', growth: 'Fejlődési iránya', elementTitle: 'Eleme', symbols: 'Jelképei (Jankovics)', colors: 'Színei', scents: 'Illatai', trees: 'Fái, bokrai', flowers: 'Virágai', spices: 'Fűszerei',
      herbs: 'Gyógynövényei', minerals: 'Ásványai', day: 'Napja',
    },
    collection: 'Gyűjtemény',
    emptyMonth: 'Ebben a hónapban még nincs elem.',
    noResults: 'Nincs találat.',
    results: (n) => `${n} találat`,
    count: (n) => `${n} elem`,
    searchAll: (q) => `Találatok az egész évkörben: „${q}”`,
    clear: 'Keresés törlése',
    loading: 'Betöltés…',
    loadError: 'A gyűjteményt most nem sikerült betölteni.',
    retry: 'Újra',
    types: { artwork: 'Műalkotás', tradition: 'Hagyomány', myth: 'Mitológia', feast: 'Ünnep', own: 'Saját alkotás', reflection: 'Reflexió' },
    form: {
      newTitle: 'Új elem', editTitle: 'Elem szerkesztése',
      month: 'Hónap', type: 'Típus', title: 'Cím', creator: 'Alkotó / forrás', when: 'Idő / keletkezés',
      text: 'Jegyzet, leírás, reflexió', link: 'Link (nem kötelező)', image: 'Kép',
      addImage: 'Kép kiválasztása', changeImage: 'Másik kép', removeImage: 'Kép eltávolítása',
      save: 'Mentés', saving: 'Mentés…', cancel: 'Mégse',
      titlePh: 'pl. Szüret', creatorPh: 'pl. Limbourg fivérek', whenPh: 'pl. 1412–1416 k.',
      required: 'A cím kötelező.', saveError: 'A mentés nem sikerült.', imageError: 'A képet nem sikerült feltölteni (max. 5 MB, JPG/PNG/WebP/GIF).',
    },
    del: 'Törlés', confirmDel: 'Biztosan törlöd ezt az elemet? A hozzá tartozó kép is törlődik, és ez nem vonható vissza.',
    close: 'Bezárás', open: 'Megnyitás',
  },
  en: {
    back: 'Antalfai art therapy',
    title: 'Book of Hours',
    months: 'The year',
    semester: 'Semester',
    now: 'Now',
    search: 'Search the collection…',
    allTypes: 'All',
    add: 'New item',
    edit: 'Edit',
    editHint: 'Editing needs your own (teacher) password.',
    ownerTitle: 'Edit the Book of Hours',
    kinds: { folk: 'Folk', religious: 'Religious', astro: 'Astrological', symbol: 'Symbol' },
    zodiac: 'Zodiac sign',
    zodiacEmpty: 'Not set yet',
    daysTitle: 'Notable days',
    moon: 'Moon phases',
    moonNote: 'Budapest time',
    phases: { new: 'New moon', first: 'First quarter', full: 'Full moon', last: 'Last quarter' },
    lit: (n) => `${n}% illuminated`,
    daysEmpty: 'No notable days from sources for this month yet.',
    from: (d) => `from day ${d}`,
    to: (d) => `until day ${d}`,
    element: 'Element',
    east: 'In the East',
    exalted: 'Exalted',
    domicile: 'Domicile',
    exile: 'Fall',
    decans: 'Decans',
    customs: 'Folk custom',
    source: 'Source',
    literature: 'Literature',
    periods: 'Periods',
    commons: 'Wikimedia Commons',
    zodiacSheets: 'Zodiac signs of the month',
    kkm: { title: 'Art therapy', about: 'The cycle of the year in Katharsis Complex Art Therapy', archetype: 'Archetype', christian: 'Christian tradition', folkName: 'Folk name', element: 'Element', lifeStage: 'Life-stage analogy', content: 'Psychological content', goal: 'Therapeutic goal', symptoms: 'Symptoms', decor: 'Table decoration', theory: 'Theory, introductory theme', warmup: 'Warm-up exercise', poems: 'Poems', music: 'Music', home: 'Homework', season: 'Season', elements: 'The four elements in the year', empty: 'No session plan from the source for this month yet.' },
    symbol: 'Symbol',
    monthSymbols: 'Symbols of the month (Jankovics)',
    cosmos: 'The order of the world (Aristotle)',
    spheres: 'Layers of the cosmos, outside in',
    seasons: 'Seasons, the course of the Sun',
    arch: {
      title: 'Archetype (Hamann)', message: 'Key sentence', keywords: 'Keywords', period: 'Period', quality: 'Quality', ruler: 'Ruler',
      house: 'House', opposite: 'Opposite sign', theme: 'Theme', goal: 'Goal', learning: 'Learning task', tale: 'Fairy tale',
      corr: 'Correspondences', psyche: 'Psychology (Silverman)', essence: 'Essence', shadow: 'Shadow', growth: 'Growth', elementTitle: 'Element', symbols: 'Symbols (Jankovics)', colors: 'Colours', scents: 'Scents', trees: 'Trees, shrubs', flowers: 'Flowers', spices: 'Spices',
      herbs: 'Herbs', minerals: 'Minerals', day: 'Day',
    },
    collection: 'Collection',
    emptyMonth: 'Nothing here yet for this month.',
    noResults: 'No results.',
    results: (n) => `${n} result${n === 1 ? '' : 's'}`,
    count: (n) => `${n} item${n === 1 ? '' : 's'}`,
    searchAll: (q) => `Results across the whole year: “${q}”`,
    clear: 'Clear search',
    loading: 'Loading…',
    loadError: 'The collection could not be loaded right now.',
    retry: 'Retry',
    types: { artwork: 'Artwork', tradition: 'Tradition', myth: 'Mythology', feast: 'Feast', own: 'Own work', reflection: 'Reflection' },
    form: {
      newTitle: 'New item', editTitle: 'Edit item',
      month: 'Month', type: 'Type', title: 'Title', creator: 'Creator / source', when: 'Date / period',
      text: 'Notes, description, reflection', link: 'Link (optional)', image: 'Image',
      addImage: 'Choose image', changeImage: 'Replace image', removeImage: 'Remove image',
      save: 'Save', saving: 'Saving…', cancel: 'Cancel',
      titlePh: 'e.g. Grape harvest', creatorPh: 'e.g. Limbourg brothers', whenPh: 'e.g. c. 1412–1416',
      required: 'Title is required.', saveError: 'Saving failed.', imageError: 'Image upload failed (max 5 MB, JPG/PNG/WebP/GIF).',
    },
    del: 'Delete', confirmDel: 'Delete this item? Its image is deleted too, and this cannot be undone.',
    close: 'Close', open: 'Open',
  },
}

// ── API ──
const api = {
  async list() {
    const res = await fetch('/api/hours', { credentials: 'same-origin', cache: 'no-store' })
    if (!res.ok) throw new Error(String(res.status))
    return res.json()
  },
  async save(item) {
    const res = await fetch('/api/hours', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ item }),
    })
    if (!res.ok) throw new Error(String(res.status))
    return (await res.json()).item
  },
  async remove(id) {
    const res = await fetch(`/api/hours/${encodeURIComponent(id)}`, { method: 'DELETE', credentials: 'same-origin' })
    if (!res.ok) throw new Error(String(res.status))
  },
  async upload(blob) {
    const res = await fetch('/api/hoursfile', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': blob.type }, body: blob })
    if (!res.ok) throw new Error(String(res.status))
    return (await res.json()).id
  },
}
const imgUrl = (id) => `/api/hoursfile/${id}`

// Nagy (telefonos) fotók kicsinyítése feltöltés előtt: max. 2000 px, JPEG
async function prepareImage(file) {
  if (!/^image\/(png|jpeg|webp|gif)$/.test(file.type)) throw new Error('type')
  if (file.type === 'image/gif' || file.size < 1.2 * 1024 * 1024) {
    const bmp = await createImageBitmap(file).catch(() => null)
    if (!bmp || Math.max(bmp.width, bmp.height) <= 2000) return file
  }
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, 2000 / Math.max(bmp.width, bmp.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bmp.width * scale)
  canvas.height = Math.round(bmp.height * scale)
  canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('encode'))), 'image/jpeg', 0.86))
}

// Kis- és nagybetű, ékezet nélküli keresés
const fold = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

function BookOfHours() {
  const { language, setLanguage } = useLanguage()
  const t = L[language] || L.hu
  const names = MONTH_NAMES[language] || MONTH_NAMES.hu
  const monthLabel = (id) => { const x = monthById(id); return x ? `${names[x.m]} ${x.y}` : '' }
  const nowId = currentMonthId()
  const navigate = useNavigate()
  const params = useParams()
  const active = monthById(params.month) ? params.month : (nowId || MONTHS[0].id)

  const [items, setItems] = useState([])
  const [canEdit, setCanEdit] = useState(false)
  const [status, setStatus] = useState('loading')
  const [q, setQ] = useState('')
  const [type, setType] = useState('all')
  const [detail, setDetail] = useState(null)
  const [draft, setDraft] = useState(null)
  const [askOwner, setAskOwner] = useState(null)

  const load = useCallback(async () => {
    try {
      const data = await api.list()
      setItems(Array.isArray(data.items) ? data.items : [])
      setCanEdit(Boolean(data.canEdit))
      setStatus('ready')
      return data
    } catch {
      setStatus('error')
      return null
    }
  }, [])
  useEffect(() => { load() }, [load])

  // Mobilon (vízszintes hónapcsík) a kiválasztott hónap látszódjon
  useEffect(() => {
    if (!window.matchMedia?.('(max-width: 760px)').matches) return
    const el = document.querySelector('.boh-month-btn.is-on')
    el?.parentElement?.parentElement?.scrollTo?.({ left: el.offsetLeft - 16, behavior: 'smooth' })
  }, [active])

  const pickMonth = (id) => {
    setQ('')
    navigate(`/muveszetterapia/horaskonyv/${id}`)
  }

  const startAdd = () => {
    const d = { month: active, type: 'artwork', title: '', creator: '', when: '', text: '', link: '', image: '' }
    if (canEdit) setDraft(d)
    else setAskOwner(d)
  }

  const searching = q.trim() !== ''
  const counts = useMemo(() => {
    const c = {}
    for (const it of items) c[it.month] = (c[it.month] || 0) + 1
    return c
  }, [items])
  const shown = useMemo(() => {
    const needle = fold(q.trim())
    return items
      .filter((it) =>
        (searching ? true : it.month === active) &&
        (type === 'all' || it.type === type) &&
        (!needle || fold([it.title, it.creator, it.when, it.text, t.types[it.type]].join(' ')).includes(needle)))
      .sort((a, b) => a.month.localeCompare(b.month) || a.createdAt - b.createdAt)
  }, [items, q, searching, active, type, t])

  const onSaved = (item) => {
    setItems((prev) => (prev.some((x) => x.id === item.id) ? prev.map((x) => (x.id === item.id ? item : x)) : [...prev, item]))
    setDraft(null)
    setDetail(item)
  }
  const onDelete = async (item) => {
    if (!window.confirm(t.confirmDel)) return
    try {
      await api.remove(item.id)
      setItems((prev) => prev.filter((x) => x.id !== item.id))
      setDetail(null)
    } catch {
      window.alert(t.form.saveError)
    }
  }

  return (
    <main className="landing boh-page">
      <div className="container landing__inner">
        <header className="bento-header">
          <div className="bento-header__titles">
            <Link to="/muveszetterapia" className="bento-back">← {t.back}</Link>
            <h1 className="bento-portfolio-title">{t.title}</h1>
          </div>
          <div className="hero-controls">
            <button className={`hc-lang ${language === 'hu' ? 'hc-lang--active' : ''}`} onClick={() => setLanguage('hu')}>HU</button>
            <span className="hc-divider" />
            <button className={`hc-lang ${language === 'en' ? 'hc-lang--active' : ''}`} onClick={() => setLanguage('en')}>EN</button>
          </div>
        </header>

        <div className="boh">
          <nav className="boh-nav" aria-label={t.months}>
            <label className="boh-search">
              <Search size={18} />
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.search} aria-label={t.search} />
            </label>
            <p className="boh-nav__label">{t.months}</p>
            <ul className="boh-months">
              {MONTHS.map((x) => {
                const Icon = SEASON_ICON[x.season]
                const on = !searching && x.id === active
                return (
                  <li key={x.id}>
                    <button type="button" className={`boh-month-btn boh-month-btn--${x.season} ${on ? 'is-on' : ''} ${x.semester ? 'is-semester' : ''}`}
                      aria-current={on ? 'page' : undefined} onClick={() => pickMonth(x.id)}>
                      <span className="boh-month-btn__icon"><Icon size={16} /></span>
                      <span className="boh-month-btn__name">{names[x.m]}<span className="boh-month-btn__year">{x.y}</span></span>
                      {x.id === nowId && <span className="boh-now">{t.now}</span>}
                      {counts[x.id] > 0 && <span className="boh-month-btn__count">{counts[x.id]}</span>}
                    </button>
                  </li>
                )
              })}
            </ul>
            <p className="boh-nav__legend"><span className="boh-semester-dot" />{t.semester}</p>
          </nav>

          <div className="boh-main">
            {searching ? (
              <div className="boh-searchhead">
                <h2>{t.searchAll(q.trim())}</h2>
                <button type="button" className="boh-link" onClick={() => setQ('')}>{t.clear}</button>
              </div>
            ) : (
              <>
                <MonthCalendar key={active} id={active} t={t} names={names} language={language} />
                <ArtTherapy key={`kkm-${active}`} id={active} t={t} />
              </>
            )}

            <div className="boh-toolbar">
              {!searching && <h2 className="boh-section-title">{t.collection}</h2>}
              <div className="boh-types" role="group" aria-label={t.form.type}>
                <button type="button" className={`boh-chip ${type === 'all' ? 'is-on' : ''}`} aria-pressed={type === 'all'} onClick={() => setType('all')}>{t.allTypes}</button>
                {TYPE_IDS.map((ty) => {
                  const Icon = TYPE_ICON[ty]
                  return (
                    <button key={ty} type="button" className={`boh-chip ${type === ty ? 'is-on' : ''}`} aria-pressed={type === ty} onClick={() => setType(ty)}>
                      <Icon size={15} />{t.types[ty]}
                    </button>
                  )
                })}
              </div>
              <div className="boh-toolbar__end">
                {status === 'ready' && <span className="boh-count">{searching || type !== 'all' ? t.results(shown.length) : t.count(shown.length)}</span>}
                <button type="button" className="boh-btn boh-btn--primary" onClick={startAdd} title={canEdit ? undefined : t.editHint}>
                  {canEdit ? <Plus size={18} /> : <Lock size={16} />}
                  <span>{canEdit ? t.add : t.edit}</span>
                </button>
              </div>
            </div>

            {status === 'loading' && <p className="boh-status">{t.loading}</p>}
            {status === 'error' && (
              <p className="boh-status">{t.loadError} <button type="button" className="boh-link" onClick={() => { setStatus('loading'); load() }}>{t.retry}</button></p>
            )}
            {status === 'ready' && (shown.length > 0 ? (
              <ul className="boh-grid">
                {shown.map((it) => (
                  <li key={it.id}><Card item={it} t={t} monthName={searching ? monthLabel(it.month) : ''} onOpen={() => setDetail(it)} /></li>
                ))}
              </ul>
            ) : (
              <div className="boh-empty">
                <p>{searching || type !== 'all' ? t.noResults : t.emptyMonth}</p>
                {canEdit && !searching && (
                  <button type="button" className="boh-btn" onClick={startAdd}><Plus size={16} /><span>{t.add}</span></button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {detail && (
        <Detail item={detail} t={t} monthName={monthLabel(detail.month)} canEdit={canEdit}
          onClose={() => setDetail(null)}
          onEdit={() => { setDraft({ ...detail }); setDetail(null) }}
          onDelete={() => onDelete(detail)} />
      )}
      {draft && <Editor draft={draft} t={t} monthLabel={monthLabel} onClose={() => setDraft(null)} onSaved={onSaved} />}
      {askOwner && (
        <PasswordModal area="teacher" title={t.ownerTitle}
          onClose={() => setAskOwner(null)}
          onSuccess={async () => {
            const d = askOwner
            setAskOwner(null)
            const data = await load()
            if (data?.canEdit) setDraft(d)
          }} />
      )}
    </main>
  )
}

// A hónap naptára: napok rácsban (hétfővel kezdve), a jeles napok jelölve,
// mellette a csillagjegy(ek). Az adatok a calendarium.js-ből jönnek (még üresek).
const PHASE_POS = { new: 0, first: 0.25, full: 0.5, last: 0.75 }

function MonthCalendar({ id, t, names, language }) {
  const x = monthById(id)
  const data = CALENDAR[id] || { oldName: '', intro: '', zodiac: [], days: [] }
  const [open, setOpen] = useState(() => new Set())
  const listRef = useRef(null)
  const first = new Date(x.y, x.m, 1)
  const lead = (first.getDay() + 6) % 7
  const total = new Date(x.y, x.m + 1, 0).getDate()
  const now = new Date()
  const isThisMonth = now.getFullYear() === x.y && now.getMonth() === x.m
  const byDay = {}
  for (const d of data.days) (byDay[d.day] ||= []).push(d)
  const days = [...data.days].sort((a, b) => a.day - b.day)
  const phases = monthPhases(x.y, x.m)
  const phaseByDay = Object.fromEntries(phases.map((p) => [p.day, p]))
  const cells = [...Array(lead).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)]
  while (cells.length % 7) cells.push(null)
  const keyOf = (d) => `${d.day}-${d.name}`

  const toggle = (k) => setOpen((prev) => { const n = new Set(prev); if (n.has(k)) n.delete(k); else n.add(k); return n })
  // naptárcellára kattintva a nap bejegyzései kinyílnak, és odagörgetünk
  const openDay = (day) => {
    const keys = (byDay[day] || []).map(keyOf)
    setOpen((prev) => new Set([...prev, ...keys]))
    setTimeout(() => listRef.current?.querySelector(`[data-day="${day}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 30)
  }

  return (
    <section className={`boh-cal boh-cal--${x.season}`} aria-label={`${names[x.m]} ${x.y}`}>
      <div className="boh-cal__head">
        <div>
          <h2 className="boh-cal__title">{names[x.m]} <span>{x.y}</span></h2>
          {data.oldName && <p className="boh-cal__old">{data.oldName}</p>}
        </div>
        <ul className="boh-kinds">
          {KINDS.map((k) => <li key={k}><span className={`boh-dot boh-dot--${k}`} />{t.kinds[k]}</li>)}
        </ul>
      </div>
      {data.intro && <p className="boh-cal__intro">{data.intro}</p>}
      {JK_MONTHS[id]?.length > 0 && (
        <details className="boh-more">
          <summary>{t.monthSymbols}</summary>
          {JK_MONTHS[id].map((s) => <p key={s.title}><strong>{s.title}.</strong> {s.text} <span className="boh-daylist__src">({s.page}. o.)</span></p>)}
          <p className="boh-daylist__src">{t.source}: {JANKOVICS}</p>
        </details>
      )}
      <div className="boh-cal__body">
        <div className="boh-cal__grid" role="grid">
          {WEEKDAYS[language === 'en' ? 'en' : 'hu'].map((w) => <span key={w} className="boh-cal__wd" role="columnheader">{w}</span>)}
          {cells.map((d, i) => {
            const marks = d ? byDay[d] || [] : []
            const kinds = [...new Set(marks.flatMap((m) => m.kinds || []))]
            const main = d ? phaseByDay[d] : null
            const dp = d && !main ? dayPhase(x.y, x.m, d) : null
            const cls = `boh-cal__day ${!d ? 'is-blank' : ''} ${i % 7 >= 5 ? 'is-weekend' : ''} ${isThisMonth && d === now.getDate() ? 'is-today' : ''} ${marks.length ? 'is-marked' : ''}`
            const inner = d ? (
              <>
                <span className="boh-cal__num">{d}</span>
                <span className={`boh-cal__moon ${main ? 'is-main' : ''}`}
                  title={main ? `${t.phases[main.type]} · ${formatPhaseTime(main.date, language)}` : t.lit(Math.round(dp.illumination * 100))}>
                  <MoonIcon phase={main ? PHASE_POS[main.type] : dp.phase} size={main ? 16 : 11} />
                </span>
                {kinds.length > 0 && <span className="boh-cal__dots">{kinds.map((k) => <span key={k} className={`boh-dot boh-dot--${k}`} />)}</span>}
              </>
            ) : null
            return marks.length ? (
              <button key={i} type="button" role="gridcell" className={cls} onClick={() => openDay(d)}
                title={marks.map((m) => m.name).join(', ')}>{inner}</button>
            ) : (
              <span key={i} role="gridcell" className={cls}>{inner}</span>
            )
          })}
        </div>
        <aside className="boh-zodiac">
          <p className="boh-zodiac__label">{t.zodiac}</p>
          {data.zodiac.length ? (
            <ul className="boh-zodiac__list">
              {data.zodiac.map((z) => (
                <li key={z.name}>
                  <span className="boh-zodiac__symbol" aria-hidden="true"><ZodiacGlyph sign={z.glyph} /></span>
                  <span className="boh-sign__name">
                    <strong>{z.name}</strong>
                    {(z.from || z.to) && <small>{[z.from && t.from(z.from), z.to && t.to(z.to)].filter(Boolean).join(' · ')}</small>}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="boh-zodiac__empty">
              <span className="boh-zodiac__symbol boh-zodiac__symbol--empty" aria-hidden="true" />
              <span>{t.zodiacEmpty}</span>
            </div>
          )}
          <p className="boh-zodiac__label boh-moon__label">{t.moon}</p>
          <ul className="boh-moon">
            {phases.map((p) => (
              <li key={p.type + p.day}>
                <MoonIcon phase={PHASE_POS[p.type]} size={22} />
                <span><strong>{t.phases[p.type]}</strong><small>{formatPhaseTime(p.date, language)}</small></span>
              </li>
            ))}
          </ul>
          <p className="boh-moon__note">{t.moonNote}</p>
        </aside>
      </div>
      <PeriodBands x={x} total={total} t={t} language={language} today={isThisMonth ? now.getDate() : null} />
      {data.zodiac.length > 0 && (
        <div className="boh-signs">
          <p className="boh-zodiac__label">{t.zodiacSheets}</p>
          <div className="boh-signs__grid">
            {data.zodiac.map((z) => (
              <div key={z.name} className="boh-sign">
                <div className="boh-sign__head">
                  <span className="boh-zodiac__symbol" aria-hidden="true"><ZodiacGlyph sign={z.glyph} /></span>
                  <span className="boh-sign__name">
                    <strong>{z.name}</strong>
                    {(z.from || z.to) && <small>{[z.from && t.from(z.from), z.to && t.to(z.to)].filter(Boolean).join(' · ')}</small>}
                  </span>
                </div>
                <dl className="boh-sign__facts">
                  {z.element && <><dt>{t.element}</dt><dd>{z.element}</dd></>}
                  {z.east && <><dt>{t.east}</dt><dd>{z.east}</dd></>}
                  {z.rulers?.exalted && <><dt>{t.exalted}</dt><dd>{z.rulers.exalted}</dd></>}
                  {z.rulers?.domicile && <><dt>{t.domicile}</dt><dd>{z.rulers.domicile}</dd></>}
                  {z.rulers?.exile && <><dt>{t.exile}</dt><dd>{z.rulers.exile}</dd></>}
                  {z.decans?.length > 0 && <><dt>{t.decans}</dt><dd>{z.decans.join(', ')}</dd></>}
                </dl>
                {z.note && <p className="boh-sign__note">{z.note}</p>}
                {ARCHETYPES[z.glyph] && <Archetype a={{ ...ARCHETYPES[z.glyph], id: z.glyph }} t={t} />}
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="boh-cal__days" ref={listRef}>
        <p className="boh-zodiac__label">{t.daysTitle}</p>
        {days.length ? (
          <ul className="boh-daylist">
            {days.map((d) => {
              const k = keyOf(d)
              const isOpen = open.has(k)
              return (
                <li key={k} data-day={d.day} className={isOpen ? 'is-open' : ''}>
                  <button type="button" className="boh-daylist__head" aria-expanded={isOpen} onClick={() => toggle(k)}>
                    <span className="boh-daylist__d">{d.day}.</span>
                    <span className="boh-daylist__dots">{(d.kinds || []).map((kd) => <span key={kd} className={`boh-dot boh-dot--${kd}`} title={t.kinds[kd]} />)}</span>
                    <span className="boh-daylist__name">{d.name}</span>
                    <Chevron className="boh-daylist__chev" />
                  </button>
                  {isOpen && (
                    <div className="boh-daylist__body">
                      {DAY_IMAGES[`${id}|${d.day}|${d.name}`] && <DayImage img={DAY_IMAGES[`${id}|${d.day}|${d.name}`]} t={t} />}
                      {d.summary && <p>{d.summary}</p>}
                      {d.customs && <p><span className="boh-daylist__tag">{t.customs}</span>{d.customs}</p>}
                      {(JK_DAYS[`${id}|${d.day}|${d.name}`] || []).map((s) => (
                        <p key={s.title}><span className="boh-daylist__tag boh-daylist__tag--symbol">{t.symbol}</span><em className="boh-symtitle">{s.title}.</em> {s.text} <span className="boh-daylist__src">({JANKOVICS}, {s.page}. o.)</span></p>
                      ))}
                      {d.source && <p className="boh-daylist__src">{t.source}: {d.source}</p>}
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="boh-daylist__empty">{t.daysEmpty}</p>
        )}
        <details className="boh-more boh-cosmos">
          <summary>{t.cosmos}</summary>
          <p>{COSMOS.intro}</p>
          <p className="boh-arch__sub">{t.spheres}</p>
          <ol className="boh-cosmos__spheres">
            {(COSMOS.spheres || []).map((s) => <li key={s.order}><strong>{s.name}</strong> – {s.text}{s.ref ? <span className="boh-daylist__src"> {s.ref}</span> : null}</li>)}
          </ol>
          {COSMOS.seasons?.text && (<><p className="boh-arch__sub">{t.seasons}</p><p>{COSMOS.seasons.text}{COSMOS.seasons.ref ? <span className="boh-daylist__src"> {COSMOS.seasons.ref}</span> : null}</p></>)}
          {(COSMOS.keyIdeas || []).length > 0 && (
            <ul className="boh-cosmos__ideas">{COSMOS.keyIdeas.map((k) => <li key={k.text}>{k.text}{k.ref ? <span className="boh-daylist__src"> {k.ref}</span> : null}</li>)}</ul>
          )}
          <p className="boh-daylist__src">{t.source}: {ARISTOTLE}</p>
        </details>
        {days.length > 0 && (
          <details className="boh-lit">
            <summary>{t.literature}</summary>
            <ul>{[...LITERATURE, HAMANN, JANKOVICS, SILVERMAN, ARISTOTLE, ANTALFAI].map((l) => <li key={l}>{l}</li>)}</ul>
          </details>
        )}
      </div>
    </section>
  )
}


// Időszak-sávok: a hónap napjain átívelő (és hónaphatáron átnyúló) időszakok
const ymd = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
function PeriodBands({ x, total, t, language, today }) {
  const monthStart = new Date(x.y, x.m, 1)
  const monthEnd = new Date(x.y, x.m, total)
  const fmt = new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : 'hu-HU', { month: 'short', day: 'numeric' })
  const rows = PERIODS
    .map((p) => ({ ...p, a: ymd(p.from), b: ymd(p.to) }))
    .filter((p) => p.a <= monthEnd && p.b >= monthStart)
    .map((p) => {
      const start = p.a < monthStart ? 1 : p.a.getDate()
      const end = p.b > monthEnd ? total : p.b.getDate()
      return { ...p, start, end, before: p.a < monthStart, after: p.b > monthEnd }
    })
    .sort((a, b) => KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind) || a.start - b.start)
  if (!rows.length) return null
  const ticks = [1, 5, 10, 15, 20, 25, total]
  const pct = (d) => `${((d - 1) / total) * 100}%`
  return (
    <div className="boh-bands" aria-label={t.periods}>
      <p className="boh-zodiac__label">{t.periods}</p>
      <div className="boh-bands__axis" aria-hidden="true">
        <span className="boh-bands__label" />
        <span className="boh-bands__track">
          {ticks.map((d) => <span key={d} className="boh-bands__tick" style={{ left: `calc(${pct(d)} + ${0.5 / total * 100}%)` }}>{d}</span>)}
        </span>
      </div>
      {rows.map((r) => {
        const range = `${fmt.format(r.a)} – ${r.open ? '…' : fmt.format(r.b)}`
        return (
          <div key={r.id} className={`boh-band boh-band--${r.kind} ${r.sign ? `boh-band--${r.sign}` : ''}`}>
            <span className="boh-bands__label">
              <span className={`boh-dot boh-dot--${r.kind}`} />
              <span className="boh-band__name">{r.name}</span>
            </span>
            <span className="boh-bands__track">
              {today && <span className="boh-bands__today" style={{ left: `calc(${pct(today)} + ${0.5 / total * 100}%)` }} />}
              <span className={`boh-band__bar ${r.before ? 'is-before' : ''} ${r.after ? 'is-after' : ''}`}
                style={{ left: pct(r.start), width: `${((r.end - r.start + 1) / total) * 100}%` }}
                title={`${r.name}: ${range}${r.note ? ` – ${r.note}` : ''}`}>
                {r.before && <span className="boh-band__arrow" aria-hidden="true">‹</span>}
                <span className="boh-band__range">{range}</span>
                {r.after && <span className="boh-band__arrow" aria-hidden="true">›</span>}
              </span>
            </span>
          </div>
        )
      })}
    </div>
  )
}


// Archetípus-adatlap (Hamann) – lenyíló
function Archetype({ a, t }) {
  const sv = SV_SIGNS[a.id]
  const svEl = SV_ELEMENTS[a.element]
  const arEl = (COSMOS.elements || []).find((e) => e.name.startsWith(a.element))
  const jk = JK_SIGNS[a.id] || []
  const rows = [
    [t.arch.message, a.message], [t.arch.keywords, a.keywords], [t.arch.period, a.period],
    [t.arch.quality, `${a.quality} · ${a.element} · ${a.modality}`], [t.arch.ruler, a.ruler], [t.arch.house, a.house], [t.arch.opposite, a.opposite],
    [t.arch.theme, a.theme], [t.arch.goal, a.goal], [t.arch.learning, a.learning], [t.arch.tale, a.tale],
  ]
  const corr = [
    [t.arch.colors, a.colors], [t.arch.scents, a.scents], [t.arch.trees, a.trees], [t.arch.flowers, a.flowers],
    [t.arch.spices, a.spices], [t.arch.herbs, a.herbs], [t.arch.minerals, a.minerals], [t.arch.day, a.day],
  ]
  return (
    <details className="boh-arch">
      <summary>{t.arch.title}</summary>
      <dl className="boh-arch__list">
        {rows.map(([k, v]) => v && <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      {sv && (
        <>
          <p className="boh-arch__sub">{t.arch.psyche} – {sv.verb}</p>
          <dl className="boh-arch__list">
            <div><dt>{t.arch.essence}</dt><dd>{sv.essence}</dd></div>
            <div><dt>{t.arch.shadow}</dt><dd>{sv.shadow}</dd></div>
            <div><dt>{t.arch.growth}</dt><dd>{sv.growth}</dd></div>
          </dl>
          <p className="boh-daylist__src">{SILVERMAN}, {sv.chapter}. fejezet</p>
        </>
      )}
      {(svEl || arEl) && (
        <>
          <p className="boh-arch__sub">{t.arch.elementTitle} – {a.element}</p>
          {arEl && <p className="boh-arch__p">{arEl.essence} <span className="boh-daylist__src">({ARISTOTLE}{arEl.ref ? `, ${arEl.ref}` : ''})</span></p>}
          {svEl && <p className="boh-arch__p">{svEl} <span className="boh-daylist__src">({SILVERMAN})</span></p>}
        </>
      )}
      {jk.length > 0 && (
        <>
          <p className="boh-arch__sub">{t.arch.symbols}</p>
          {jk.map((s) => <p key={s.title} className="boh-arch__p"><strong>{s.title}.</strong> {s.text} <span className="boh-daylist__src">({JANKOVICS}, {s.page}. o.)</span></p>)}
        </>
      )}
      <p className="boh-arch__sub">{t.arch.corr}</p>
      <dl className="boh-arch__list boh-arch__list--corr">
        {corr.map(([k, v]) => v && v !== '—' && <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      <p className="boh-daylist__src">{t.source}: {HAMANN}</p>
    </details>
  )
}


// Jeles nap képe (Wikimedia Commons) – forrás, alkotó és licenc a képaláírásban
function DayImage({ img, t }) {
  return (
    <figure className="boh-dayimg">
      <a href={img.page} target="_blank" rel="noopener noreferrer">
        <img src={img.src} alt={`${img.title} – ${img.artist}`} loading="lazy" referrerPolicy="no-referrer" />
      </a>
      <figcaption>
        <span className="boh-dayimg__meta">{img.artist} · {img.license} · <a href={img.page} target="_blank" rel="noopener noreferrer">{t.commons}</a></span>
      </figcaption>
    </figure>
  )
}


// Művészetterápia – Antalfai Márta: Alkotás és kibontakozás (KKM) – hónaponként
function ArtTherapy({ id, t }) {
  const m = KKM_MONTHS[id]
  const season = KKM_SEASONS[SEASON_OF[id]]
  const tr = KKM_TRANSITIONS[id]
  const facts = m ? [[t.kkm.archetype, m.archetype], [t.kkm.christian, m.christian], [t.kkm.folkName, m.folkName], [t.kkm.element, m.element], [t.kkm.lifeStage, m.lifeStage]].filter(([, v]) => v) : []
  return (
    <section className="boh-kkm" aria-label={t.kkm.title}>
      <div className="boh-kkm__head">
        <h2 className="boh-section-title">{t.kkm.title}</h2>
        <details className="boh-more boh-kkm__about">
          <summary>{t.kkm.about}</summary>
          {KKM_INTRO.map((p) => <p key={p}>{p}</p>)}
          <p className="boh-daylist__src">{ANTALFAI}, 146–148., 174. o.</p>
        </details>
      </div>
      {m ? (
        <>
          <dl className="boh-kkm__facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <div className="boh-kkm__cols">
            <div><p className="boh-arch__sub">{t.kkm.content}</p><p>{m.content}</p></div>
            <div><p className="boh-arch__sub">{t.kkm.goal}</p><p>{m.goal}</p>
              {m.symptoms && <><p className="boh-arch__sub">{t.kkm.symptoms}</p><p>{m.symptoms}</p></>}
            </div>
          </div>
          {m.feast && <p className="boh-kkm__note">{m.feast}</p>}
          {m.questions && <p className="boh-kkm__note">{m.questions}</p>}
          {m.artworks && <p className="boh-kkm__note">{m.artworks}</p>}
          {m.sessions?.length > 0 && (
            <div className="boh-kkm__sessions">
              {m.sessions.map((ss) => (
                <details key={ss.title} className="boh-kkm__session">
                  <summary><strong>{ss.title}</strong> <span className="boh-daylist__src">{ss.page}. o.</span></summary>
                  <dl className="boh-arch__list">
                    {ss.decor && <div><dt>{t.kkm.decor}</dt><dd>{ss.decor}</dd></div>}
                    {ss.theory && <div><dt>{t.kkm.theory}</dt><dd>{ss.theory}</dd></div>}
                    {ss.warmup && <div><dt>{t.kkm.warmup}</dt><dd>{ss.warmup}</dd></div>}
                  </dl>
                  {ss.steps?.length > 0 && <ol className="boh-kkm__steps">{ss.steps.map((x) => <li key={x}>{x}</li>)}</ol>}
                  {ss.poems?.length > 0 && <p><span className="boh-daylist__tag">{t.kkm.poems}</span>{ss.poems.join(' · ')}</p>}
                  {ss.music?.length > 0 && <p><span className="boh-daylist__tag boh-daylist__tag--symbol">{t.kkm.music}</span>{ss.music.join(' · ')}</p>}
                  {ss.home && <p><strong>{t.kkm.home}:</strong> {ss.home}</p>}
                  {ss.note && <p className="boh-daylist__src">{ss.note}</p>}
                </details>
              ))}
            </div>
          )}
        </>
      ) : (
        <p className="boh-daylist__empty">{t.kkm.empty}</p>
      )}
      {tr && (<div className="boh-kkm__season"><p className="boh-arch__sub">{tr.name}</p><p>{tr.text}</p></div>)}
      {season && (
        <details className="boh-more">
          <summary>{t.kkm.season}: {season.name}</summary>
          <p>{season.text}</p>
          <p><strong>{t.kkm.goal}:</strong> {season.therapy}</p>
          <p className="boh-arch__sub">{t.kkm.elements}</p>
          <p>{KKM_ELEMENTS.intro}</p>
          <ul className="boh-cosmos__ideas">{['víz', 'tűz', 'levegő', 'föld'].map((e) => <li key={e}><strong>{e}</strong> – {KKM_ELEMENTS[e]}</li>)}</ul>
          <p className="boh-daylist__src">{ANTALFAI}, {season.page}., {KKM_ELEMENTS.page}. o.</p>
        </details>
      )}
      {m && <p className="boh-daylist__src">{t.source}: {ANTALFAI}, {m.page}. o.</p>}
    </section>
  )
}

const Chevron = ({ className }) => (
  <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
)

// Saját rajzolt állatövi jelek
const GLYPHS = {
  libra: <><path d="M4 19h16" /><path d="M4 15h5.2a4 4 0 1 1 5.6 0H20" /></>,
  scorpio: <><path d="M3 8v9M3 10c0-1.8 1-3 2.5-3S8 8.2 8 10v7M8 10c0-1.8 1-3 2.5-3S13 8.2 13 10v6c0 2 1.2 3.5 3.5 3.5H20" /><path d="m18 17.5 2 2-2 2" /></>,
  sagittarius: <><path d="M5 19 19 5" /><path d="M12 5h7v7" /><path d="m7.5 11.5 5 5" /></>,
  capricorn: <><path d="M4 6c1.6 0 2.6 1.2 3 3l2.2 9 3-11.2c.5-1.9 3-1.9 3.4.2L17 14" /><circle cx="18" cy="16.5" r="2.5" /></>,
  aries: <path d="M12 20V9M12 9c0-3-1.8-5-4.2-5S4 5.6 4 8M12 9c0-3 1.8-5 4.2-5S20 5.6 20 8" />,
  taurus: <><circle cx="12" cy="15" r="5" /><path d="M5 4c0 3 3 5.5 7 5.5S19 7 19 4" /></>,
  gemini: <path d="M5 4c4 1.5 10 1.5 14 0M5 20c4-1.5 10-1.5 14 0M9 5.2v13.6M15 5.2v13.6" />,
  cancer: <><circle cx="7" cy="9" r="2.6" /><circle cx="17" cy="15" r="2.6" /><path d="M7 6.4C10 4 16 4 20 7M17 17.6C14 20 8 20 4 17" /></>,
  leo: <><circle cx="7.5" cy="14" r="3" /><path d="M10.5 14C10.5 8 12 4.5 15.5 4.5S20 7 19 10.5c-1 3.5-3.5 5-3.5 7.5s2 2.8 3.5 1.5" /></>,
  virgo: <><path d="M3 8v10M3 10c0-2 1-3 2.3-3S7.6 8 7.6 10v8M7.6 10c0-2 1-3 2.3-3s2.3 1 2.3 3v6c0 2.5 1.5 3.5 3.5 2.5" /><path d="M12.2 13c1.8-2.5 6.3-2.6 6.8 0 .4 2.4-2.5 4.4-6.8 5" /></>,
  aquarius: <path d="M3 10l3-2.5 3 2.5 3-2.5 3 2.5 3-2.5 3 2.5M3 16l3-2.5 3 2.5 3-2.5 3 2.5 3-2.5 3 2.5" />,
  pisces: <path d="M5 4c3.5 4 3.5 12 0 16M19 4c-3.5 4-3.5 12 0 16M6.5 12h11" />,
}
function ZodiacGlyph({ sign }) {
  if (!GLYPHS[sign]) return null
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{GLYPHS[sign]}</svg>
}

function Card({ item, t, monthName, onOpen }) {
  const Icon = TYPE_ICON[item.type]
  return (
    <button type="button" className={`boh-card boh-card--${item.type}`} onClick={onOpen}>
      {item.image ? (
        <span className="boh-card__img"><img src={imgUrl(item.image)} alt="" loading="lazy" /></span>
      ) : (
        <span className="boh-card__img boh-card__img--none"><Icon size={34} /></span>
      )}
      <span className="boh-card__body">
        <span className="boh-type"><Icon size={14} />{t.types[item.type]}{monthName && <span className="boh-type__month"> · {monthName}</span>}</span>
        <span className="boh-card__title">{item.title}</span>
        {(item.creator || item.when) && <span className="boh-card__by">{[item.creator, item.when].filter(Boolean).join(' · ')}</span>}
        {item.text && <span className="boh-card__text">{item.text}</span>}
      </span>
    </button>
  )
}

// Közös modal-keret: Esc, háttérkattintás, görgetéstiltás, fókusz
function Modal({ label, onClose, children, wide }) {
  const ref = useRef(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    const prev = document.activeElement
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const id = setTimeout(() => ref.current?.querySelector('input, textarea, select, button:not(.boh-x)')?.focus(), 40)
    const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); closeRef.current() } }
    document.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(id)
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      prev?.focus?.({ preventScroll: true })
    }
  }, [])
  return createPortal(
    <div className="boh-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div ref={ref} className={`boh-modal ${wide ? 'boh-modal--wide' : ''}`} role="dialog" aria-modal="true" aria-label={label}>
        {children}
      </div>
    </div>,
    document.body
  )
}

function Detail({ item, t, monthName, canEdit, onClose, onEdit, onDelete }) {
  const Icon = TYPE_ICON[item.type]
  return (
    <Modal label={item.title} onClose={onClose} wide={Boolean(item.image)}>
      <button type="button" className="boh-x" onClick={onClose} aria-label={t.close}><Close size={20} /></button>
      <div className={`boh-detail ${item.image ? 'boh-detail--img' : ''}`}>
        {item.image && (
          <a className="boh-detail__img" href={imgUrl(item.image)} target="_blank" rel="noopener noreferrer" title={t.open}>
            <img src={imgUrl(item.image)} alt={item.title} />
          </a>
        )}
        <div className="boh-detail__body">
          <p className="boh-type"><Icon size={14} />{t.types[item.type]} · {monthName}</p>
          <h3 className="boh-detail__title">{item.title}</h3>
          {(item.creator || item.when) && <p className="boh-card__by">{[item.creator, item.when].filter(Boolean).join(' · ')}</p>}
          {item.text && <p className="boh-detail__text">{item.text}</p>}
          {item.link && (
            <a className="boh-link boh-detail__link" href={item.link} target="_blank" rel="noopener noreferrer"><LinkIcon size={16} />{item.link.replace(/^https?:\/\/(www\.)?/, '').slice(0, 60)}</a>
          )}
          {canEdit && (
            <div className="boh-actions">
              <button type="button" className="boh-btn" onClick={onEdit}><Pencil size={16} /><span>{t.edit}</span></button>
              <button type="button" className="boh-btn boh-btn--danger" onClick={onDelete}><Trash size={16} /><span>{t.del}</span></button>
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}

function Editor({ draft, t, monthLabel, onClose, onSaved }) {
  const f = t.form
  const [v, setV] = useState(draft)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState(draft.image ? imgUrl(draft.image) : '')
  const [file, setFile] = useState(null)
  const fileRef = useRef(null)
  const set = (k) => (e) => setV((p) => ({ ...p, [k]: e.target.value }))

  useEffect(() => () => { if (preview.startsWith('blob:')) URL.revokeObjectURL(preview) }, [preview])

  const pick = (e) => {
    const fl = e.target.files?.[0]
    e.target.value = ''
    if (!fl) return
    setFile(fl)
    setPreview(URL.createObjectURL(fl))
  }
  const clearImage = () => { setFile(null); setPreview(''); setV((p) => ({ ...p, image: '' })) }

  const submit = async (e) => {
    e.preventDefault()
    if (!v.title.trim()) { setError(f.required); return }
    setBusy(true)
    setError('')
    let image = v.image
    if (file) {
      try {
        image = await api.upload(await prepareImage(file))
      } catch {
        setError(f.imageError)
        setBusy(false)
        return
      }
    }
    try {
      onSaved(await api.save({ ...v, image }))
    } catch {
      setError(f.saveError)
      setBusy(false)
    }
  }

  return (
    <Modal label={draft.id ? f.editTitle : f.newTitle} onClose={onClose}>
      <button type="button" className="boh-x" onClick={onClose} aria-label={t.close}><Close size={20} /></button>
      <form className="boh-form" onSubmit={submit}>
        <h3 className="boh-form__title">{draft.id ? f.editTitle : f.newTitle}</h3>
        <div className="boh-form__row">
          <label>{f.month}
            <select value={v.month} onChange={set('month')}>
              {MONTHS.map((x) => <option key={x.id} value={x.id}>{monthLabel(x.id)}</option>)}
            </select>
          </label>
          <label>{f.type}
            <select value={v.type} onChange={set('type')}>
              {TYPE_IDS.map((ty) => <option key={ty} value={ty}>{t.types[ty]}</option>)}
            </select>
          </label>
        </div>
        <label>{f.title}
          <input value={v.title} onChange={set('title')} placeholder={f.titlePh} maxLength={200} required />
        </label>
        <div className="boh-form__row">
          <label>{f.creator}
            <input value={v.creator} onChange={set('creator')} placeholder={f.creatorPh} maxLength={200} />
          </label>
          <label>{f.when}
            <input value={v.when} onChange={set('when')} placeholder={f.whenPh} maxLength={80} />
          </label>
        </div>
        <label>{f.text}
          <textarea value={v.text} onChange={set('text')} rows={6} maxLength={12000} />
        </label>
        <label>{f.link}
          <input type="url" value={v.link} onChange={set('link')} placeholder="https://" maxLength={500} />
        </label>
        <div className="boh-form__image">
          <span className="boh-form__label">{f.image}</span>
          {preview && <img src={preview} alt="" />}
          <div className="boh-actions">
            <button type="button" className="boh-btn" onClick={() => fileRef.current?.click()}><ImageIcon size={16} /><span>{preview ? f.changeImage : f.addImage}</span></button>
            {preview && <button type="button" className="boh-btn" onClick={clearImage}><Trash size={16} /><span>{f.removeImage}</span></button>}
          </div>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={pick} hidden />
        </div>
        {error && <p className="boh-error" role="alert">{error}</p>}
        <div className="boh-actions boh-actions--end">
          <button type="button" className="boh-btn" onClick={onClose}>{f.cancel}</button>
          <button type="submit" className="boh-btn boh-btn--primary" disabled={busy}>{busy ? f.saving : f.save}</button>
        </div>
      </form>
    </Modal>
  )
}

export default BookOfHours
