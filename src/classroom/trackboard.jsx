import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import Avatar from './Avatar.jsx'
import { pickName } from './model.js'
import { SparkIcon, StarMark, HwIcon } from './trackicons.jsx'
import TrackLanes from './tracklanes.jsx'
import { STEPS, trackOf, trackFor, trackOpts, themeOf, fmtSteps, lessonsLeftOf, trackFromPublic } from './track.js'
import TrackRules, { RulesButton } from './trackrules.jsx'
import { HoverInfo, TrackHistory } from './trackinfo.jsx'
import './track.css'

/*
  A pálya – kivetíthető, teljes képernyős nézet.
    metro (9B): a csoport vonala (Central line, 15 megálló), minden célba érés egy városbélyeg az útlevélben
    run   (9D): mindenkinek saját sáv a 15 km-es pályán, minden célba érés egy érem az éremfalon
  Az avatar a megszerzett lépéseknél áll (fél lépésnél két megálló / jel között).
*/

// a csoport vonala: a Central line valódi megállói, nyugatról kelet felé (16 = indulás + 15)
// a Central line West Acton → Epping: STEPS + 1 állomás (lépésenként egy megálló)
export const STATIONS = ['West Acton', 'North Acton', 'East Acton', 'White City', "Shepherd's Bush", 'Holland Park', 'Notting Hill Gate', 'Queensway',
  'Lancaster Gate', 'Marble Arch', 'Bond Street', 'Oxford Circus', 'Tottenham Court Road', 'Holborn', 'Chancery Lane', "St Paul's", 'Bank',
  'Liverpool Street', 'Bethnal Green', 'Mile End', 'Stratford', 'Leyton', 'Leytonstone', 'Snaresbrook', 'South Woodford', 'Woodford',
  'Buckhurst Hill', 'Loughton', 'Debden', 'Theydon Bois', 'Epping']
// a városbélyegek sorrendje (futamonként egy): angol nyelvű városok metróival
export const CITIES = [
  { city: 'London', line: 'Central line', ink: '#C8372D' }, { city: 'Glasgow', line: 'Subway', ink: '#E0782F' },
  { city: 'New York', line: 'Subway', ink: '#2E5C8A' }, { city: 'Toronto', line: 'Line 1', ink: '#B58A12' },
  { city: 'Boston', line: 'Red Line', ink: '#B4443B' }, { city: 'Chicago', line: 'The L', ink: '#3E7CB1' },
  { city: 'Washington', line: 'Metro', ink: '#5B6B2E' }, { city: 'San Francisco', line: 'BART', ink: '#2F7F7A' },
  { city: 'Vancouver', line: 'SkyTrain', ink: '#3F5DA8' }, { city: 'Sydney', line: 'Metro', ink: '#1F7A64' },
  { city: 'Dublin', line: 'Luas', ink: '#7A3E9E' }, { city: 'Edinburgh', line: 'Trams', ink: '#8A2E4E' },
]
// a versenyek sorrendje (futamonként egy) és az érmeik
export const RACES = [
  { name: 'Park Run', fill: '#C98A4B', r1: '#3F7D4E', r2: '#9DB8E0' }, { name: 'City 15K', fill: '#B8C4CC', r1: '#B4443B', r2: '#FBF6EC' },
  { name: 'Cross Country', fill: '#E0B33A', r1: '#7FA88A', r2: '#241422' }, { name: 'Half Marathon', fill: '#8FD1C2', r1: '#2E5C8A', r2: '#E0B33A' },
  { name: 'Relay', fill: '#F2A7B6', r1: '#6B5A69', r2: '#FBF6EC' }, { name: 'Marathon', fill: '#E0B33A', r1: '#B4443B', r2: '#2E5C8A' },
  { name: 'Trail Run', fill: '#7FA88A', r1: '#C98A4B', r2: '#FBF6EC' }, { name: 'Mountain Race', fill: '#9DB8E0', r1: '#241422', r2: '#E8936B' },
  { name: 'Ultra', fill: '#C4A6E0', r1: '#E0B33A', r2: '#241422' }, { name: 'Champions Cup', fill: '#E0B33A', r1: '#3F7D4E', r2: '#E0B33A' },
]
export const cityOf = (run) => CITIES[(run - 1) % CITIES.length]
export const raceOf = (run) => RACES[(run - 1) % RACES.length]

const RECENT = 7 * 864e5

// hátralévő órák a tanév végéig (az órarend szerint)
export const lessonsLeft = lessonsLeftOf

export function useTrack(doc) {
  return useMemo(() => trackOf(doc?.events || [], trackOpts(doc)), [doc])
}


export function CardIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 20 26" aria-hidden="true"><rect x="2" y="2" width="16" height="22" rx="2.5" fill="#E0B33A" stroke="#241422" strokeWidth="2" /></svg>
  )
}

export function MedalIcon({ race, className = '', no }) {
  return (
    <svg className={className} viewBox="0 0 60 84" aria-hidden="true">
      <path d="M16 2h12l8 36H24z" fill={race.r1} stroke="#241422" strokeWidth="2" strokeLinejoin="round" />
      <path d="M44 2H32l-8 36h12z" fill={race.r2} stroke="#241422" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="30" cy="58" r="21" fill={race.fill} stroke="#241422" strokeWidth="3" />
      {no != null && <text x="30" y="65" textAnchor="middle" fontSize="19" fontWeight="800" fill="#241422">{no}</text>}
    </svg>
  )
}

export function Stamp({ city, small = false, date }) {
  return (
    <span className={`cr-stamp ${small ? 'is-small' : ''}`} style={{ '--ink': city.ink }}>
      <span className="cr-stamp__in">
        <b>{city.city}</b>
        {!small && <small>{city.line}</small>}
        <strong>5</strong>
        {!small && date && <small>{date}</small>}
      </span>
    </span>
  )
}

function useFullscreen(onClose) {
  const close = useRef(onClose)
  close.current = onClose
  useEffect(() => {
    try { document.documentElement.requestFullscreen?.().catch(() => {}) } catch { /* nem támogatott */ }
    const esc = (e) => { if (e.key === 'Escape') close.current() }
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('keydown', esc)
      try { if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}) } catch { /* nem támogatott */ }
    }
  }, [])
}

// A kivetített sávok: a sávmagasság a képernyőhöz igazodik, hogy görgetés nélkül mindenki látsszon.
function BoardLanes({ doc, map, metro }) {
  const ref = useRef(null)
  const [face, setFace] = useState(null)
  const n = Math.max(1, doc.students.length)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const fit = () => {
      const h = el.clientHeight - 34 // a fejléc (skála) sora
      const per = h / n
      const f = metro ? (per - 26) / 1.22 : per - 16
      setFace(Math.max(22, Math.min(58, Math.floor(f))))
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [n, metro])
  // a becslés után mérés: ha mégsem fér ki (pl. a nevek oszlopa magasabb), lépésenként kisebbítünk
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || !face || face <= 16) return
    if (el.scrollHeight > el.clientHeight + 1) setFace((f) => f - 1)
  }, [face])
  return (
    <div ref={ref} className={`cr-trk__lanes ${face && face < 40 ? 'is-compact' : ''}`} style={face ? { '--bface': `${face}px` } : undefined}>
      <TrackLanes board doc={doc} map={map} metro={metro} />
    </div>
  )
}

export default function TrackBoard({ doc, cls, label, onClose, pub = null }) {
  const [rules, setRules] = useState(false)
  useFullscreen(onClose)
  const own = useTrack(pub ? null : doc)
  const map = useMemo(() => (pub ? trackFromPublic(pub) : own), [pub, own])
  const theme = themeOf(doc, cls)
  const students = useMemo(() => doc.students.map((s) => ({ s, st: trackFor(map, s.id) })), [doc.students, map])
  const left = pub ? pub.left : lessonsLeft(doc)
  const now = Date.now()
  const arrivals = students.filter(({ st }) => st.finishTimes.length && now - st.finishTimes[st.finishTimes.length - 1] < RECENT)
  const finishedAll = students.reduce((n, { st }) => n + st.finishes, 0)

  return (
    <div className={`cr-trk cr-trk--${theme}`} role="dialog" aria-modal="true" aria-label={theme === 'metro' ? 'Our tube line' : 'Our running track'}>
      <button className="cr-trk__close" onClick={onClose} aria-label="Close" title="Close (Esc)">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
      <header className="cr-trk__head">
        <div>
          <p className="cr-trk__kicker">{label}</p>
          <h2 className="cr-trk__title">{theme === 'metro' ? <>Central line <span>· our line</span></> : <>{STEPS}K track <span>· our race</span></>}</h2>
        </div>
        {arrivals.length > 0 && (
          <motion.div className="cr-trk__arrivals" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
            {arrivals.slice(0, 2).map(({ s, st }) => (
              <div key={s.id} className="cr-trk__arrival">
                {theme === 'metro' ? <Stamp city={cityOf(st.finishes)} small /> : <MedalIcon race={raceOf(st.finishes)} className="cr-trk__arrmedal" />}
                <span><b>{pickName(s, doc.students)} arrived!</b><small>{theme === 'metro' ? `${cityOf(st.finishes).city} stamp` : `${raceOf(st.finishes).name} medal`} · grade 5</small></span>
              </div>
            ))}
            {arrivals.length > 2 && <span className="cr-trk__more">+{arrivals.length - 2} more</span>}
          </motion.div>
        )}
        <div className="cr-trk__stats">
          {!pub && <div><b>{finishedAll}</b><small>{theme === 'metro' ? 'stamps so far' : 'medals so far'}</small></div>}
          {left != null && <div><b>{left}</b><small>lessons left this year</small></div>}
        </div>
      </header>

      {/* ugyanaz a sávos nézet, mint a jelölőtáblán – kocsik / futók, szintenkénti színek, kiemelt mozgás */}
      <BoardLanes doc={doc} map={map} metro={theme === 'metro'} />

      <footer className="cr-trk__legend">
        <span><StarMark on className="cr-trk__lgstar" />1 {theme === 'metro' ? 'stop' : 'km'} = a classwork 👍 (no yellow card)</span>
        <span><HwIcon state="done" className="cr-trk__lgstar" />homework done = ½</span>
        <span><SparkIcon on className="cr-trk__lgstar" />extra-work joker in this {'level'}</span>
        <b>{theme === 'metro' ? `${STATIONS[STEPS]} = grade 5 + a city stamp` : 'Finish line = grade 5 + a medal'}</b>
        <RulesButton onClick={() => setRules(true)} />
      </footer>
      {rules && <TrackRules theme={theme} doc={doc} left={pub?.left} onClose={() => setRules(false)} />}
    </div>
  )
}




// ── Kompakt pálya a közös diáknézetben (a tile-rács fölött); kattintásra a teljes nézet nyílik ──
// pub: a közös diáknézet adatai · teacher: a tanári oldal (a teljes doc-ból számol, buborékkal)
export function TrackStrip({ doc, cls, pub = null, onOpen, teacher = false }) {
  const [rules, setRules] = useState(false)
  const theme = themeOf(doc, cls)
  const metro = theme === 'metro'
  const map = useMemo(() => (pub ? trackFromPublic(pub) : trackOf(doc.events, trackOpts(doc))), [pub, doc])
  const left = pub ? pub.left : lessonsLeftOf(doc)
  const cols = useMemo(() => {
    const by = new Map()
    for (const s of doc.students) {
      const st = trackFor(map, s.id)
      const p = Math.min(STEPS, Math.round(st.pos * 2) / 2)
      by.set(p, [...(by.get(p) || []), { s, st }])
    }
    return [...by.entries()].sort((a, b) => a[0] - b[0])
  }, [doc.students, map])
  const tall = Math.max(1, ...cols.map(([, l]) => l.length))
  return (
    <section className={`cr-strip cr-strip--${theme}`} aria-label={metro ? 'Our line' : 'Our race'} style={{ '--tall': Math.min(tall, 6) }}>
      <header className="cr-strip__head">
        <h3>{metro ? <>Central line <span>· our line</span></> : <>{STEPS}K track <span>· our race</span></>}</h3>
        {left != null && <span className="cr-strip__meta"><b>{left}</b> lessons left</span>}
        <RulesButton onClick={() => setRules(true)} />
        <button type="button" className="cr-btn cr-btn--sm cr-strip__open" onClick={onOpen}>{metro ? 'Open the whole line' : 'Open the whole race'}</button>
      </header>
      <button type="button" className="cr-strip__body" onClick={onOpen} aria-label={metro ? 'Open the whole line' : 'Open the whole race'}>
        <span className="cr-strip__riders">
          {cols.map(([p, list]) => (
            <span key={p} className="cr-strip__col" style={{ '--x': p / STEPS }}>
              {list.slice(0, 6).map(({ s, st }) => (
                teacher
                  ? <HoverInfo key={s.id} className="cr-strip__face" content={<><b className="cr-thist__who">{pickName(s, doc.students)}</b><TrackHistory st={st} metro={metro} max={10} /></>}><Avatar a={s.avatar} />{st.jokers > 0 && <SparkIcon on className="cr-strip__star" />}</HoverInfo>
                  : <span key={s.id} className="cr-strip__face" title={`${pickName(s, doc.students)} · ${fmtSteps(st.pos)}`}><Avatar a={s.avatar} />{st.jokers > 0 && <SparkIcon on className="cr-strip__star" />}</span>
              ))}
              {list.length > 6 && <small>+{list.length - 6}</small>}
            </span>
          ))}
        </span>
        <span className="cr-strip__rail">
          {Array.from({ length: STEPS + 1 }, (_, i) => <i key={i} className={i === STEPS ? 'is-end' : ''} style={{ '--x': i / STEPS }}>{i === STEPS ? '5' : null}</i>)}
        </span>
        <span className="cr-strip__ends"><small>{metro ? STATIONS[0] : 'Start'}</small><small>{metro ? STATIONS[STEPS] : 'Finish'}</small></span>
      </button>
      {rules && <TrackRules theme={theme} doc={doc} left={pub?.left} onClose={() => setRules(false)} />}
    </section>
  )
}
