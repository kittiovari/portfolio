import { Art } from './art.jsx'
import { Mascot } from './mascot.jsx'
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Avatar from './Avatar.jsx'
import { fitGroups, getArrange, getPlan, isAbsent, makeGroupsByCount, pairsFrom, projName, sortStudents, withArrange } from './model.js'
import { unitOn, unitsSorted } from './quizlet.js'
import { Finale, PileScene, useBurst } from './celebrate.jsx'
import { useKept, useOnChange } from './gamesave.jsx'
import { OrgIcon } from './orgicon.jsx'
import { play } from './ui.jsx'
import './teamscore.css'

// Az osztályjátékok közös menete:
//  1. indítóképernyő: munkaforma (Whole class · Teams · Pairs · Groups · Alone – a játékhoz illők), csapatoknál 2–6 csapat
//     az óra legutóbbi beosztásából (átrakható, újrasorsolható);
//  2. játék közben a csapatok sorban jönnek; egy kérdés: a csapat mondja → (lopásos játékban) a tanár dönt ✓/✗, rossznál
//     a következő csapat lophat, a megoldás a végén látszik · (lopás nélkül) felfedés, aztán döntés;
//     „You got me! +1”: ha a csapat meggyőzte a tanárt (kérdésenként egyszer);
//  3. a végén a győztes csapat(ok) jelen lévő tagjai „Game win +½” lépést kapnak.
// csapatnevek unitonként, egy szabály szerint: egy érzés/tulajdonság + egy tárgy, mindkettő a unit szólistájából
// (a vicc az, hogy a tárgy emberi tulajdonságot kap); a szín megmarad a gyors felismeréshez
export const TEAM_NAMES = {
  0: ['Baggy Beards', 'Curly Cardigans', 'Formal Scarves', 'Weird Islands', 'Pale Celebrities', 'Slim Novels'],
  1: ['Spectacular Suncreams', 'Awful Audio Guides', 'Delayed Ferries', 'Peaceful Passengers', 'Incredible Caves', 'Convenient Tunnels'],
  2: ['Miserable Mops', 'Worried Washing Lines', 'Embarrassed Brooms', 'Fed-up Buckets', 'Confused Chimneys', 'Frightened Wardrobes'],
  3: ['Patient Pineapples', 'Medium-sized Smoothies', 'Creative Broccolis', 'Unhealthy Veggie Burgers', 'Delicious Helmets', 'Nutritious Treadmills'],
  4: ['Shy Tornadoes', 'Anxious Avalanches', 'Freezing Rainbows', 'Foggy Glaciers', 'Mild Hurricanes', 'Artificial Blizzards'],
  5: ['Confident Choirs', 'Compulsory Canteens', 'Optional Orchestras', 'Academic Flutes', 'Solitary Costumes', 'Logical Essays'],
  6: ['Brave Bungee Jumps', 'Sensible Teenagers', 'Rude Queues', 'Polite Twins', 'Independent Relatives', 'Middle-aged Lectures'],
  7: ['Floating Astronauts', 'Valuable Asteroids', 'Responsible Satellites', 'Challenging Spacesuits', 'Orbiting Thermometers', 'Breathing Spaceships'],
  8: ['Reliable Lifeguards', 'Sociable Shop Assistants', 'Organised Caretakers', 'Stressful Checkouts', 'Sandy Team Leaders', 'Creative CVs'],
}
export const teamName = (t, unit) => (TEAM_NAMES[unit] || TEAMS.map((x) => x[0]))[t % TEAMS.length]
export const TEAMS = [['Red', '#D2483E'], ['Blue', '#3D6FC4'], ['Green', '#2E9A5B'], ['Gold', '#C98A12'], ['Purple', '#7D55C1'], ['Teal', '#2B9A9A']]
// a munkaforma ikonja (ugyanazok a krumpli-figurák, mint a tervkártyán)
const FORM_ICON = { class: 'frontal', teams: 'teams', pairs: 'pairs', groups: 'groups', alone: 'individual' }
export const FormIcon = ({ f }) => <OrgIcon id={FORM_ICON[f]} className="cr-orgicon cr-ts__fi" />
export const FORMS = { class: 'Whole class', teams: 'Teams', pairs: 'Pairs', groups: 'Groups', alone: 'Alone' }

// a tanári oldal adja: a csoport dokumentuma és a mentés (a csapatok és a „már volt” jelölések ide kerülnek)
export const GameEnv = createContext(null)
export const useGameEnv = () => useContext(GameEnv)

// az óra unitja: az óraterv / tanmenet lecke-kódjából (pl. „4.2” → 4), különben a dátum szerint futó unit,
// különben a legutóbb elkezdett unit
const unitNo = (name) => { const m = String(name || '').match(/(\d{1,2})/); return m ? Number(m[1]) : null }
export function currentUnit(doc, day, lesson) {
  const code = (t) => String(t || '').match(/\b(\d{1,2})\.\d{1,2}\b/)?.[1]
  const key = lesson || day
  const fromLesson = key && (code(getPlan(doc, key)?.title) || String(doc.syllabus?.[key]?.secs?.[0] || '').split('.')[0] || code(doc.syllabus?.[key]?.t))
  const n = Number(fromLesson)
  if (fromLesson && n >= 0 && n <= 8) return n
  const d = String(day || '').slice(0, 10)
  const on = unitNo(unitOn(doc, d)?.name)
  if (on != null && on <= 8) return on
  const past = unitsSorted(doc).filter((u) => u.from && u.from <= d).map((u) => unitNo(u.name)).filter((x) => x != null && x <= 8)
  return past.length ? past[past.length - 1] : 1
}
// több unit együtt: [unitok, egy unit ki/be (legalább egy marad), beállítás]
export function useUnits(init) {
  const [units, setUnits] = useKept('units', () => [init])
  const list = useMemo(() => { const l = (Array.isArray(units) ? units : [units]).filter((u) => u != null); return l.length ? l : [init] }, [units]) // eslint-disable-line react-hooks/exhaustive-deps
  const toggle = (u) => setUnits((l0) => { const l = Array.isArray(l0) ? l0 : [l0]; return l.includes(u) ? (l.length > 1 ? l.filter((x) => x !== u) : l) : [...l, u].sort((a, b) => a - b) })
  return [list, toggle, setUnits]
}
// „Unit 5” · „Units 4 + 5” · „Intro”
export const unitLabel = (u) => { const l = (Array.isArray(u) ? u : [u]).map((x) => (x === 0 ? 'Intro' : x)); return l.length > 1 ? `Units ${l.join(' + ')}` : l[0] === 'Intro' ? 'Intro' : `Unit ${l[0]}` }
export function useCurrentUnit(doc, day) {
  const env = useGameEnv()
  return currentUnit(doc, day, env?.lesson)
}

// „már volt ezzel az osztállyal”: doc.used[game][id] = a nap dátuma
export function useUsed(game) {
  const env = useGameEnv()
  const used = env?.doc?.used?.[game] || {}
  const mark = (id) => {
    if (!env?.update || !id) return
    const d = String(env.lesson || '').slice(0, 10) || new Date().toISOString().slice(0, 10)
    if (used[id] === d) return
    env.update((doc) => ({ ...doc, used: { ...(doc.used || {}), [game]: { ...(doc.used?.[game] || {}), [id]: d } } }))
  }
  return [used, mark]
}

// az óra legutóbbi beosztása (csapatok / csoportok / párok – model.js: getArrange):
// { arr, fit(n, jelenlévők) → n csapat belőle (vagy null), save(csapatok, fajta) – felülírja }
export function useLessonTeams(day) {
  const env = useGameEnv()
  const key = env?.lesson || day
  const arr = getArrange(env?.doc, key)
  return {
    arr,
    fit: (n, ids) => (arr ? fitGroups(arr.groups, n, ids) : null),
    save: (groups, kind = 'teams') => { if (env?.update && key) env.update((doc) => withArrange(doc, key, kind, groups)) },
  }
}

const EMPTY_Q = { who: null, tried: [], done: false, ok: null, conv: false }
// a pontozó és a munkaforma állapota. rules: { forms: ['class','teams',…], steal, convince, maxTeams }
export function useTeamScore(doc, day, rules = {}) {
  const forms = rules.forms || ['class', 'teams']
  const present = useMemo(() => sortStudents(doc.students || []).filter((s) => !isAbsent(doc, s.id, day)), [doc, day])
  const byId = useMemo(() => Object.fromEntries(present.map((s) => [s.id, s])), [present])
  const ids = present.map((s) => s.id)
  const ids0 = ids
  const lt = useLessonTeams(day)
  const arr = lt.arr
  const maxN = Math.max(2, Math.min(rules.maxTeams || 6, Math.floor(ids.length / 2) || 2))
  const arrN = arr?.kind === 'teams' ? Math.min(maxN, Math.max(2, arr.groups.length)) : 2
  const [formKept, setFormRaw] = useKept('ts-form', () => (arr?.kind === 'teams' && forms.includes('teams') ? 'teams' : forms.includes(arr?.kind) ? arr.kind : forms[0]))
  const form = forms.includes(formKept) ? formKept : forms[0]
  const [n, setNRaw] = useKept('ts-n', arrN)
  const fitN = (k) => lt.fit(k, ids) || makeGroupsByCount(ids, k)
  const [split, setSplit] = useKept('ts-split', () => fitN(n))
  const [score, setScore] = useKept('ts-score', () => Array(n).fill(0))
  const [turn, setTurn] = useKept('ts-turn', 0)
  const [q, setQ] = useKept('ts-q', EMPTY_Q)
  const [first, setFirst] = useKept('ts-first', 0) // a kezdő csapat (kockával is sorsolható)
  const [asked, setAsked] = useKept('ts-asked', {}) // csapatonként, kiket sorsolt már a „Who answers?” kocka
  const [autoNext, setAutoNext] = useKept('ts-auto', true) // lezárt kérdés után 3 mp múlva magától jön a következő csapat
  const [atime, setAtime] = useKept('ts-atime', 0) // válaszidő másodpercben (0 = nincs); a lejárat csak jelez
  const [stage, setStage] = useKept('ts-stage', 'on') // on | setup (csapatok átrendezése játék közben) | end
  const [given, setGiven] = useState(false)
  const [burstNode, fire] = useBurst()
  const [pile, setPile] = useState(null)
  const on = form === 'teams' && Array.isArray(split) && split.length >= 2 && stage !== 'end-off'
  const unitNow = currentUnit(doc, day)
  const name = (t) => teamName(t, unitNow)
  const color = (t) => TEAMS[t % TEAMS.length][1]
  const who = q.who ?? turn
  // „You got me!” jelenet: a csapat (egész osztálynál néhány diák) ráugrik a tanárra
  const pileOn = (t, text) => {
    const ids = t != null && on ? split[t] : [...ids0].sort(() => Math.random() - 0.5)
    setPile({ id: Date.now(), kids: ids.filter((id) => byId[id]).map((id) => byId[id].avatar), color: t != null && on ? color(t) : '#FFD25A', text })
  }
  const burst = <>{burstNode}{pile && <PileScene key={pile.id} kids={pile.kids} color={pile.color} text={pile.text} onDone={() => setPile(null)} />}</>
  const add = (t, d, why) => { setScore((sc) => { const x = [...sc]; while (x.length <= t) x.push(0); x[t] = Math.max(0, x[t] + d); return x }); if (d > 0) fire('yes', why || `+${d} ${name(t)}`) }
  const setN = (k) => { setNRaw(k); setSplit(fitN(k)); setScore(Array(k).fill(0)) }
  const setForm = (f) => { setFormRaw(f); if (f === 'teams' && (!split || split.length !== n)) setSplit(fitN(n)) }
  // a következő, még nem próbálkozó csapat (a soron lévő után, körben)
  const nextFree = (tried) => { for (let k = 1; k < n; k++) { const t = (who + k) % n; if (!tried.includes(t)) return t } return null }
  return {
    first, setFirst, asked, setAsked, nameOf: (id) => (byId[id] ? projName(byId[id], doc.students) : ''), autoNext, setAutoNext, atime, setAtime, present, byId, form, setForm, forms, n, setN, maxN, split, setSplit, score, setScore, turn, setTurn, stage, setStage, given, setGiven, burst, fire, add, on,
    name, color, who, q, steal: Boolean(rules.steal), canConvince: Boolean(rules.convince), hasSaved: Boolean(arr),
    // munkaforma: párok / csoportok a legutóbbi beosztásból
    pairs: () => pairsFrom(arr || { kind: 'pairs', groups: [] }, ids),
    groups: (k) => fitN(k),
    draw: () => setSplit(makeGroupsByCount(ids, n)),
    move: (id) => setSplit((sp) => { const from = sp.findIndex((g) => g.includes(id)); return sp.map((g, t) => (t === from ? g.filter((x) => x !== id) : t === (from + 1) % sp.length ? [...g, id] : g)) }),
    // indításkor: a csapatbeosztás lesz az óra legutóbbi beosztása; pont 0-ról, az első csapat kezd
    start: () => { if (form === 'teams' && split) { lt.save(split, 'teams'); setScore(Array(split.length).fill(0)) } setTurn(form === 'teams' && split ? first % split.length : 0); setQ(EMPTY_Q); setGiven(false); setStage('on'); requestAnimationFrame(() => document.querySelector('.cr-full')?.scrollTo({ top: 0 })) },
    open: () => setStage('setup'),
    save: () => { if (split) lt.save(split, 'teams') },
    // automatikusan értékelt válasz (kattintás, sorrend…): jó → pont a soron lévőnek
    answer: (ok) => { if (on && ok) add(who, 1, `+1 ${name(who)}`); setQ((x) => ({ ...x, done: true, ok: ok ? who : null })) },
    // a tanár dönt: ✓ pont · ✗ lopásos játékban a következő csapat jön, különben vége a kérdésnek. Visszaadja: lezárult-e
    judge: (ok) => {
      if (!on) { fire(ok ? 'yes' : 'oops', ok ? 'Yes!' : 'Not this time!'); setQ((x) => ({ ...x, done: true })); return true }
      if (ok) { add(who, 1, `+1 ${name(who)}`); setQ((x) => ({ ...x, done: true, ok: who })); return true }
      const tried = [...new Set([...(q.tried || []), who])]
      const t = rules.steal ? nextFree(tried) : null
      if (t != null) { fire('oops', `${name(t)} can steal!`); setQ((x) => ({ ...x, who: t, tried })); return false }
      fire('oops', 'Not this time!'); setQ((x) => ({ ...x, tried, done: true })); return true
    },
    // a megoldás felfedése (lopás közben is): a kérdés lezárul
    reveal: () => setQ((x) => ({ ...x, done: true })),
    // „You got me!”: a meggyőző csapat kap egy pontot (kérdésenként egyszer)
    convince: (t) => {
      if (q.conv) return
      if (on) { setScore((sc) => { const x = [...sc]; while (x.length <= t) x.push(0); x[t] += 1; return x }); pileOn(t, `Fair point! +1 ${name(t)}`) } else pileOn(null, 'Fair point!')
      setQ((x) => ({ ...x, conv: true }))
    },
    pileOn,
    // a k. kérdés (0-tól): a csapatok sorban, körbe-körbe
    next: (k) => { setTurn(on ? (k + first) % n : 0); setQ(EMPTY_Q) },
    turnFor: (k) => (on ? (k + first) % n : 0),
    pass: () => { if (on) setTurn((t) => (t + 1) % n); setQ(EMPTY_Q) },
    restart: () => { setScore(Array(n).fill(0)); setTurn(first % n); setQ(EMPTY_Q); setGiven(false); setStage('on') },
  }
}

// a soron lévő csapat jelzése a játék tetején
export function TurnBadge({ ts }) {
  if (!ts?.on) return null
  const stealing = (ts.q.tried || []).length > 0 && !ts.q.done
  return (
    <AnimatePresence mode="wait">
      <motion.span key={`${ts.who}-${stealing}`} className={`cr-ts__turn${stealing ? ' is-steal' : ''}`} style={{ '--tc': ts.color(ts.who) }} initial={{ y: -10, opacity: 0, scale: 0.9 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 10, opacity: 0 }}>
        {stealing ? `${ts.name(ts.who)} – steal it!` : `${ts.name(ts.who)}’s turn`}
        {ts.atime > 0 && !ts.q.done && <AnswerClock key={`${ts.turn}-${ts.who}-${(ts.q.tried || []).length}`} secs={ts.atime} />}
        {!ts.q.done && <WhoAnswers key={`${ts.turn}-${ts.who}`} ts={ts} />}
      </motion.span>
    </AnimatePresence>
  )
}
// „🎲” a jelvényben: a soron lévő csapat jelen lévő tagjai közül sorsol egy felelőt; a kocka végigugrál
// a fejeken. Csapatonként ismétlés nélkül, amíg mindenki sorra nem került.
function WhoAnswers({ ts }) {
  const t = ts.who
  const team = (ts.split?.[t] || []).filter((id) => ts.byId[id])
  const [hop, setHop] = useState(null) // { at, land, done }
  useEffect(() => {
    if (!hop || hop.done) return undefined
    const id = setTimeout(() => {
      if (hop.left <= 0) { setHop({ ...hop, at: hop.land, done: true }); play('pick'); return }
      setHop({ ...hop, at: (hop.at + 1) % team.length, left: hop.left - 1 }); play('tick')
    }, 55 + Math.max(0, 6 - hop.left) * 45)
    return () => clearTimeout(id)
  }, [hop, team.length])
  if (team.length < 2) return null
  const roll = (e) => {
    e.stopPropagation()
    const done = ts.asked[t] || []
    let pool = team.filter((id) => !done.includes(id))
    if (!pool.length) pool = team
    const pick = pool[Math.floor(Math.random() * pool.length)]
    const land = team.indexOf(pick)
    ts.setAsked({ ...ts.asked, [t]: pool === team ? [pick] : [...done, pick] })
    setHop({ at: 0, land, left: Math.min(team.length, 8) + land, done: false })
  }
  return (
    <span className="cr-ts__who">
      <button type="button" className="cr-ts__die" onClick={roll} title="Roll: who answers in this team?" aria-label="Who answers?"><Art name="dice" className="cr-art" /></button>
      {hop && (
        <span className={`cr-ts__whopop${hop.done ? ' is-done' : ''}`}>
          {hop.done
            ? <motion.span className="cr-ts__whoname" initial={{ scale: 0.6 }} animate={{ scale: 1 }}><Avatar a={ts.byId[team[hop.land]].avatar} /> {ts.nameOf(team[hop.land])} answers!</motion.span>
            : team.map((id, k) => <span key={id} className={k === hop.at ? 'is-at' : ''}><Avatar a={ts.byId[id].avatar} /></span>)}
        </span>
      )}
    </span>
  )
}
// a kezdő csapat: választható, vagy a kocka sorsolja (a csapatok során végigugrál)
function FirstTurn({ ts }) {
  const n = ts.split?.length || 0
  const [hop, setHop] = useState(null)
  const setFirst = useRef(ts.setFirst)
  useLayoutEffect(() => { setFirst.current = ts.setFirst })
  useEffect(() => {
    if (!hop) return undefined
    if (hop.left <= 0) { setFirst.current(hop.at); play('pick'); const id = setTimeout(() => setHop(null), 50); return () => clearTimeout(id) }
    const id = setTimeout(() => { setHop({ at: (hop.at + 1) % n, left: hop.left - 1 }); play('tick') }, 80 + (10 - Math.min(10, hop.left)) * 30)
    return () => clearTimeout(id)
  }, [hop, n])
  if (n < 2) return null
  const cur = hop ? hop.at : ts.first % n
  return (
    <div className="cr-cm__row is-how">
      <span className="cr-cm__lbl">First turn</span>
      {ts.split.map((_, t) => (
        <button key={t} type="button" className={`cr-cm__chip cr-ts__firstc${cur === t ? ' is-on' : ''}`} style={{ '--tc': ts.color(t) }} disabled={Boolean(hop)} onClick={() => ts.setFirst(t)}>
          <Mascot name={ts.name(t)} color={ts.color(t)} size={22} /> {ts.name(t)}
        </button>
      ))}
      <button type="button" className="cr-cm__chip" disabled={Boolean(hop)} onClick={() => { const land = Math.floor(Math.random() * n); setHop({ at: ts.first % n, left: n * 3 + ((land - ts.first % n + n) % n) }) }}><Art name="dice" className="cr-art cr-art--xs" /> Roll</button>
    </div>
  )
}
// lezárt kérdés után: „Next team in 3” – 3 mp múlva megnyomja a játék „Next …” gombját (data-swipe-next);
// bármilyen koppintás (pl. You got me!, magyarázat) megállítja
function AutoNext() {
  // a játék „Next …” gombja maga lesz a visszaszámláló: fogyó sáv + szám a sarkában
  useEffect(() => {
    const btn = [...document.querySelectorAll('.cr-full [data-swipe-next]')].find((b) => b.offsetParent && !b.disabled)
    if (!btn) return undefined
    let left = 3
    btn.classList.add('is-auto'); btn.dataset.auto = left
    if (btn.getBoundingClientRect().bottom > window.innerHeight * 0.7) btn.scrollIntoView({ block: 'center', behavior: 'smooth' })
    const end = () => { clearInterval(iv); btn.classList.remove('is-auto'); delete btn.dataset.auto; window.removeEventListener('pointerdown', halt, true); window.removeEventListener('keydown', halt, true) }
    const halt = (e) => { if (e.target !== btn && !btn.contains(e.target)) end() }
    const iv = setInterval(() => {
      left -= 1
      if (left <= 0) { end(); btn.click(); return }
      btn.dataset.auto = left
    }, 1000)
    window.addEventListener('pointerdown', halt, true); window.addEventListener('keydown', halt, true)
    return end
  }, [])
  return null
}
// válaszidő a soron lévő csapatnak: kis gyűrűs óra a „…’s turn” jelvényben; lejáratkor síp és „Time’s up!”,
// de nem számít rossz válasznak – a tanár dönt (Right / Wrong / You got me)
function AnswerClock({ secs }) {
  const [left, setLeft] = useState(secs)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (paused || left <= 0) return undefined
    const t = setTimeout(() => {
      const n = left - 1
      setLeft(n)
      if (n === 0) play('whistle'); else if (n <= 3) play('tick')
    }, 1000)
    return () => clearTimeout(t)
  }, [left, paused])
  const up = left <= 0
  const r = 9, c = 2 * Math.PI * r
  return (
    <button type="button" className={`cr-ts__aclock${up ? ' is-up' : left <= 3 ? ' is-low' : ''}${paused ? ' is-paused' : ''}`} onClick={(e) => { e.stopPropagation(); if (up) { setLeft(secs) } else setPaused((p) => !p) }}
      title={up ? 'Time’s up – it does not count as wrong. Tap to give them the time again.' : paused ? 'Paused – tap to go on' : 'Answer time – tap to pause'}>
      {up ? <b>Time’s up!</b> : (
        <>
          <svg viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="12" r={r} fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="3" /><circle cx="12" cy="12" r={r} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - left / secs)} transform="rotate(-90 12 12)" style={{ transition: 'stroke-dashoffset 1s linear' }} /></svg>
          <b>{paused ? '❚❚' : left}</b>
        </>
      )}
    </button>
  )
}
// egy játékszakasz ideje (pl. Kim: 30 mp nézelődés, Hot seat: 60 mp, Quiz deck: írási idő, Dictogloss: visszaírás);
// magától indul, koppintásra áll / megy tovább, lejáratkor síp + „Time’s up!” – csak jelez, semmit nem dönt el
export function PhaseClock({ secs, label }) {
  const [left, setLeft] = useState(secs)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (paused || left <= 0) return undefined
    const t = setTimeout(() => { const n = left - 1; setLeft(n); if (n === 0) play('whistle'); else if (n <= 3) play('tick') }, 1000)
    return () => clearTimeout(t)
  }, [left, paused])
  const up = left <= 0
  const r = 9, c = 2 * Math.PI * r
  const mm = (x) => (secs >= 60 ? `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}` : String(x))
  return (
    <span className={`cr-ts__pclock${up ? ' is-up' : left <= Math.max(3, secs * 0.15) ? ' is-low' : ''}`}>
      <button type="button" onClick={() => (up ? (setLeft(secs), setPaused(false)) : setPaused((x) => !x))} title={up ? 'Again' : paused ? 'Go on' : 'Pause'}>
        {up ? <b>Time’s up! ↻</b> : (
          <>
            <svg viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="12" r={r} fill="none" stroke="#EDE6EC" strokeWidth="3" /><circle cx="12" cy="12" r={r} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - left / secs)} transform="rotate(-90 12 12)" style={{ transition: 'stroke-dashoffset 1s linear' }} /></svg>
            {label && <small>{label}</small>}
            <b>{paused ? '❚❚' : mm(left)}</b>
          </>
        )}
      </button>
      {!up && secs >= 60 && <button type="button" className="cr-ts__pplus" onClick={() => setLeft((x) => x + 60)} title="One more minute">+1</button>}
    </span>
  )
}
// „Next · Blue” felirat a következő kérdés gombjára
export const nextLabel = (ts, k) => (ts.on ? ` · ${ts.name(ts.turnFor(k))}` : '')

// a csapatok szerkesztője (indítóképernyőn és játék közben)
function TeamCols({ ts, doc }) {
  return (
    <div className="cr-ts__cols is-how" style={{ '--n': ts.split.length }}>
      {ts.split.map((g, t) => (
        <div key={t} style={{ '--tc': ts.color(t) }}>
          <b><Mascot name={ts.name(t)} color={ts.color(t)} size={34} /> {ts.name(t)} <small>{g.filter((id) => ts.byId[id]).length}</small></b>
          <ul>{g.filter((id) => ts.byId[id]).map((id) => <li key={id}><button type="button" onClick={() => ts.move(id)} title="Move to the next team"><Avatar a={ts.byId[id].avatar} /><span>{projName(ts.byId[id], doc.students)}</span></button></li>)}</ul>
        </div>
      ))}
    </div>
  )
}
// párok / csoportok listája (pontozás nélkül)
function GroupList({ groups, ts, doc, label }) {
  return (
    <div className="cr-ts__glist is-how">
      {groups.map((g, k) => (
        <span key={k} className="cr-ts__gl"><b>{label} {k + 1}</b>{g.filter((id) => ts.byId[id]).map((id) => <span key={id} title={projName(ts.byId[id], doc.students)}><Avatar a={ts.byId[id].avatar} /></span>)}</span>
      ))}
    </div>
  )
}

// az indítóképernyő közös része: munkaforma + csapatok / párok / csoportok
export function GameStart({ ts, doc, lite = false }) {
  // lite: saját körökkel/idővel dolgozó játék (Jeopardy) – csak a csapatok, a beosztás és a kezdő csapat
  const [gn, setGn] = useState(4)
  if (!ts) return null
  const d = doc || { students: ts.present }
  return (
    <>
      {ts.forms.length > 1 && (
        <div className="cr-cm__row is-how">
          <span className="cr-cm__lbl">Play as</span>
          {ts.forms.map((f) => <button key={f} type="button" className={`cr-cm__chip${ts.form === f ? ' is-on' : ''}`} onClick={() => ts.setForm(f)}><FormIcon f={f} />{FORMS[f]}</button>)}
        </div>
      )}
      {ts.form === 'teams' && ts.split && (
        <>
          <div className="cr-cm__row is-how">
            <span className="cr-cm__lbl">Teams</span>
            {Array.from({ length: ts.maxN - 1 }, (_, k) => k + 2).map((k) => <button key={k} type="button" className={`cr-cm__chip${ts.n === k ? ' is-on' : ''}`} onClick={() => ts.setN(k)}>{k}</button>)}
            <button type="button" className="cr-cm__chip is-ghost" onClick={ts.draw}>↻ Shuffle</button>
            <span className="cr-ts__hint">{ts.hasSaved ? 'from the last split of this lesson · ' : ''}tap a student to move them · the winners get +½</span>
          </div>
          <TeamCols ts={ts} doc={d} />
          <FirstTurn ts={ts} />
          {!lite && <>
          <div className="cr-cm__row is-how">
            <span className="cr-cm__lbl">Answer time</span>
            {[0, 10, 20, 30].map((k) => <button key={k} type="button" className={`cr-cm__chip${(ts.atime || 0) === k ? ' is-on' : ''}`} onClick={() => ts.setAtime(k)}>{k ? `${k} s` : 'Off'}</button>)}
            <span className="cr-ts__hint">a whistle when the time is up – it never counts as wrong</span>
          </div>
          <div className="cr-cm__row is-how">
            <span className="cr-cm__lbl">Next team</span>
            {[[true, 'Automatic · 3 s'], [false, 'When I tap Next']].map(([v, l]) => <button key={l} type="button" className={`cr-cm__chip${ts.autoNext === v ? ' is-on' : ''}`} onClick={() => ts.setAutoNext(v)}>{l}</button>)}
            <span className="cr-ts__hint">any tap stops the countdown</span>
          </div>
          </>}
          <p className="cr-ts__hint is-how">The teams take turns{ts.steal ? ' – a wrong answer: the next team can steal' : ''}.</p>
        </>
      )}
      {ts.form === 'pairs' && <GroupList groups={ts.pairs()} ts={ts} doc={d} label="Pair" />}
      {ts.form === 'groups' && (
        <>
          <div className="cr-cm__row is-how">
            <span className="cr-cm__lbl">Groups</span>
            {[3, 4, 5, 6].filter((k) => k <= Math.max(3, Math.floor(ts.present.length / 2))).map((k) => <button key={k} type="button" className={`cr-cm__chip${gn === k ? ' is-on' : ''}`} onClick={() => setGn(k)}>{k}</button>)}
          </div>
          <GroupList groups={ts.groups(gn)} ts={ts} doc={d} label="Group" />
        </>
      )}
    </>
  )
}
// régi név (a játékok setup-képernyőjén)
export const TeamsSetup = ({ ts, doc }) => <GameStart ts={ts} doc={doc} />

// egy kérdés lezárása: a tanár döntése / felfedés / lopás / „You got me!”
// shown: a játék saját „felfedve” állapota (lopás nélkül előbb felfed, aztán dönt)
// fokozatos segítség, ha elakadnak: minden koppintás a következő tippet mutatja (kezdőbetű → hossz → magyar jelentés …)
export function wordHints(w, hu) {
  const word = String(w || '').trim()
  if (!word) return []
  const words = word.split(/\s+/)
  if (words.length > 4) return [`It starts with “${words[0]} …”`, ...(hu ? [`In Hungarian: ${hu}`] : [])]
  const shape = words.map((x) => x[0] + '_'.repeat(Math.max(0, x.replace(/[^\p{L}']/gu, '').length - 1))).join('  ')
  return [
    `It starts with “${word[0].toUpperCase()}”`,
    words.length > 1 ? `${words.length} words: ${shape}` : `${word.replace(/[^\p{L}']/gu, '').length} letters: ${shape}`,
    ...(hu ? [`In Hungarian: ${hu}`] : []),
  ]
}
export function Hints({ hints, keyId }) {
  const [n, setN] = useState(0)
  const [k, setK] = useState(keyId)
  if (k !== keyId) { setK(keyId); setN(0) }
  if (!hints?.length) return null
  return (
    <div className="cr-ts__hints">
      {hints.slice(0, n).map((h) => <span key={h} className="cr-ts__hint"><Art name="bulb" className="cr-art" />{h}</span>)}
      {n < hints.length && <button type="button" className="cr-ts__hintbtn" onClick={() => setN((x) => x + 1)}><Art name="bulb" className="cr-art" />{n ? 'Another hint' : 'Hint'}</button>}
    </div>
  )
}

export function Judge({ ts, shown, onShow, showLabel = 'Show the answer', convince = ts?.canConvince, hints, hintKey }) {
  if (!ts) return null
  const q = ts.q
  const btns = []
  if (ts.on && ts.steal) {
    if (!q.done) {
      btns.push(<button key="y" type="button" className="cr-cm__go" onClick={() => ts.judge(true)}>✓ Right · +1 {ts.name(ts.who)}</button>)
      btns.push(<button key="n" type="button" className="cr-cm__soft" onClick={() => ts.judge(false)}>✗ Wrong</button>)
      btns.push(<button key="s" type="button" className="cr-cm__ghost" onClick={() => { ts.reveal(); onShow?.() }}>{showLabel}</button>)
    }
  } else if (ts.on) {
    if (!shown && !q.done) btns.push(<button key="s" type="button" className="cr-cm__go" onClick={onShow}>{showLabel}</button>)
    else if (!q.done) {
      btns.push(<button key="y" type="button" className="cr-cm__go" onClick={() => ts.judge(true)}>✓ Right · +1 {ts.name(ts.who)}</button>)
      btns.push(<button key="n" type="button" className="cr-cm__soft" onClick={() => ts.judge(false)}>✗ Wrong</button>)
    }
  } else if (!shown) btns.push(<button key="s" type="button" className="cr-cm__go" onClick={onShow}>{showLabel}</button>)
  const closed = ts.on ? q.done : shown
  return (
    <div className="cr-cm__btns cr-ts__judge">
      {!closed && !shown && <Hints hints={hints} keyId={hintKey} />}
      {btns}
      {closed && convince && <Convince ts={ts} />}
    </div>
  )
}
// „You got me! +1” – egy csapatnál rögtön, több csapatnál a csapat kiválasztásával
export function Convince({ ts }) {
  const [open, setOpen] = useState(false)
  if (ts.q.conv) return <span className="cr-ts__conv is-done">Fair point given <Art name="clap" className="cr-art cr-art--xs" /></span>
  if (!ts.on) return <button type="button" className="cr-ts__conv" onClick={() => ts.convince(0)}>You got me! <Art name="blush" className="cr-art cr-art--xs" /></button>
  return (
    <span className="cr-ts__convwrap">
      <button type="button" className="cr-ts__conv" onClick={() => setOpen((o) => !o)} title="A team convinced you – their answer counts too">You got me! +1 <Art name="blush" className="cr-art cr-art--xs" /></button>
      {open && (
        <span className="cr-ts__convpick">
          {ts.split.map((_, t) => <button key={t} type="button" style={{ '--tc': ts.color(t) }} onClick={() => { ts.convince(t); setOpen(false) }}>{ts.name(t)}</button>)}
        </span>
      )}
    </span>
  )
}

// a pontsáv (csak csapatoknál) · csapatcsere · eredményhirdetés
export function TeamScore({ ts, turns = false, ...props }) {
  return ts ? <ScoreView ts={ts} turns={turns} {...props} /> : null
}
function ScoreView({ doc, game, onWin, ts, turns = false }) {
  const { byId, stage, setStage, split, score, burst, add } = ts
  const [edit, setEdit] = useState(null) // melyik csapat pontját javítjuk kézzel (−/+ csak koppintásra jelenik meg)
  // körökre osztott játékban a sáv kompakt; csapatváltáskor (és induláskor) a teljes nevek ~2,5 mp-re kinyílnak
  const [wide, setWide] = useState(true)
  useOnChange(ts.who, () => setWide(true))
  useEffect(() => { if (!wide) return; const t = setTimeout(() => setWide(false), 2600); return () => clearTimeout(t) }, [wide, ts.who])
  if (ts.form !== 'teams' || !split) return burst
  const top = Math.max(0, ...score)
  const win = top > 0 ? split.map((_, i) => i).filter((i) => score[i] === top) : []
  const give = () => {
    if (ts.given || !win.length) return
    onWin?.(win.flatMap((i) => split[i].filter((id) => byId[id])), `${game} · ${win.map((i) => ts.name(i)).join(' & ')}`)
    ts.setGiven(true)
  }
  if (stage === 'setup') {
    return (
      <div className="cr-ts__sheet" role="dialog" aria-label="Teams">
        <p className="cr-ts__title">Teams <small>tap a student to move them to the next team</small></p>
        <div className="cr-ts__start"><GameStart ts={ts} doc={doc} /></div>
        <div className="cr-ts__row">
          <button className="cr-ts__go" onClick={() => { ts.save(); setStage('on') }}>Back to the game</button>
        </div>
      </div>
    )
  }
  if (stage === 'end') {
    return (
      <Finale title={game} teams={split.map((ids, t) => ({ name: ts.name(t), color: ts.color(t), score: score[t] || 0, ids }))} byId={byId} nameOf={(st) => projName(st, doc.students)}
        given={ts.given} onGive={give} onNew={ts.restart} onBack={() => setStage('on')} />
    )
  }
  return (
    <>
    {turns && ts.on && ts.autoNext && ts.q.done && !ts.q.conv && <AutoNext key={`${ts.turn}-${ts.who}`} />}
    <div className={`cr-ts__bar${turns && !wide ? ' is-compact' : ''}`}>
      {turns && <KickBall who={ts.who} split={split} byId={byId} />}
      {split.map((g, t) => (
        <span key={t} data-team={t} className={`cr-ts__team${turns && ts.who === t ? ' is-turn' : ''}${edit === t ? ' is-edit' : ''}`} style={{ '--tc': ts.color(t) }}>
          {edit === t && <button onClick={() => add(t, -1)} aria-label={`${ts.name(t)} minus one`}>−</button>}
          <b role="button" tabIndex={0} onClick={() => setEdit((e) => (e === t ? null : t))} onKeyDown={(e) => e.key === 'Enter' && setEdit((x) => (x === t ? null : t))}
            title={`${g.map((id) => byId[id] && projName(byId[id], doc.students)).filter(Boolean).join(', ')} · tap to change the score`}><Mascot name={ts.name(t)} color={ts.color(t)} className="cr-ts__masc" />{(([adj, ...rest]) => rest.length ? <><span className="cr-ts__adj"><span>{adj}&nbsp;</span></span><span className="cr-ts__noun"><span>{rest.join(' ')}</span></span></> : adj)(ts.name(t).split(' '))} <em>{score[t] || 0}</em></b>
          {edit === t && <button onClick={() => add(t, 1)} aria-label={`${ts.name(t)} plus one`}>+</button>}
        </span>
      ))}
      <i className="cr-ts__br" aria-hidden />
      {turns && <button className="cr-ts__ghost" onClick={ts.pass} title="Next team’s turn">⇥</button>}
      <button className="cr-ts__ghost" onClick={() => setStage('setup')}>Teams</button>
      <button className="cr-ts__go" onClick={() => setStage('end')}>Finish</button>
      {burst}
    </div>
    </>
  )
}

// a soron lévő csapat jelzése: egy focilabda pattog a csapat pillája fölött; csapatváltáskor
// az előző csapat egyik (jelen lévő) tagja átrúgja a következő csapathoz
function Football({ size = 32 }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
      <defs><clipPath id="cr-ball-clip"><circle cx="20" cy="20" r="17.6" /></clipPath><radialGradient id="cr-ball-shade" cx="35%" cy="30%" r="75%"><stop offset="0.55" stopColor="#fff" /><stop offset="1" stopColor="#D9DCE3" /></radialGradient></defs>
      <circle cx="20" cy="20" r="18" fill="url(#cr-ball-shade)" />
      <g clipPath="url(#cr-ball-clip)" fill="#241422">
        <polygon points="20.00,14.40 25.33,18.27 23.29,24.53 16.71,24.53 14.67,18.27" />
        <polygon points="20.00,8.80 14.86,5.07 16.83,-0.97 23.17,-0.97 25.14,5.07" /><polygon points="30.65,16.54 32.61,10.50 38.96,10.50 40.92,16.54 35.79,20.27" /><polygon points="26.58,29.06 32.93,29.06 34.89,35.10 29.76,38.83 24.62,35.10" /><polygon points="13.42,29.06 15.38,35.10 10.24,38.83 5.11,35.10 7.07,29.06" /><polygon points="9.35,16.54 4.21,20.27 -0.92,16.54 1.04,10.50 7.39,10.50" />
      </g>
      <path d="M20.00 14.40L20.00 8.80 M25.14 5.07L32.61 10.50 M25.33 18.27L30.65 16.54 M35.79 20.27L32.93 29.06 M23.29 24.53L26.58 29.06 M24.62 35.10L15.38 35.10 M16.71 24.53L13.42 29.06 M7.07 29.06L4.21 20.27 M14.67 18.27L9.35 16.54 M7.39 10.50L14.86 5.07" stroke="#241422" strokeWidth="1.3" strokeLinecap="round" clipPath="url(#cr-ball-clip)" />
      <circle cx="20" cy="20" r="18" fill="none" stroke="#241422" strokeWidth="2" />
      <ellipse cx="13" cy="10.5" rx="3.2" ry="2" fill="#fff" opacity=".8" transform="rotate(-30 13 10.5)" />
    </svg>
  )
}
function KickBall({ who, split, byId }) {
  // a saját horgonyunkon át érjük el a sávot (a szülő ref-je a gyerek layout effektje után kötődik)
  const me = useRef(null)
  const bar = { get current() { return me.current?.parentElement } }
  const [pos, setPos] = useState(null) // { x, y } a pilla közepe fölött, a sávhoz képest
  const [kick, setKick] = useState(null) // { id, from: {x,y}, to: {x,y}, avatar }
  const prev = useRef(who)
  const at = (t) => {
    const b = me.current?.parentElement, el = b?.querySelector(`[data-team="${t}"]`)
    if (!b || !el) return null
    return { x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop }
  }
  useLayoutEffect(() => {
    const to = at(who)
    if (!to) return
    const from = prev.current !== who ? at(prev.current) : null
    if (from) {
      const ids = (split[prev.current] || []).filter((id) => byId[id])
      const kicker = ids.length ? byId[ids[Math.floor(Math.random() * ids.length)]] : null
      setKick({ id: Date.now(), from, to, avatar: kicker?.avatar })
    }
    prev.current = who
    setPos(to)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [who, split.length])
  // a sáv mérete változhat (betűtípus betöltése, ablakméret, pontszám): a pihenő labda kövesse
  useLayoutEffect(() => {
    const b = bar.current
    if (!b || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => { const p = at(prev.current); if (p) setPos(p) })
    ro.observe(b)
    b.querySelectorAll('[data-team]').forEach((el) => ro.observe(el))
    const tr = () => { const p = at(prev.current); if (p) setPos(p) }
    b.addEventListener('transitionend', tr)
    const t = setTimeout(() => { const p = at(prev.current); if (p) setPos(p) }, 400)
    return () => { ro.disconnect(); clearTimeout(t); b.removeEventListener('transitionend', tr) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const k = kick
  if (!pos) return <span ref={me} hidden />
  return (
    <>
      <span ref={me} hidden />
      <AnimatePresence>
        {k && (
          <motion.span key={`kicker-${k.id}`} className="cr-ts__kicker" style={{ left: k.from.x, top: k.from.y }}
            initial={{ y: 10, opacity: 0, rotate: 0 }} animate={{ y: [10, -30, -30, -30], opacity: [0, 1, 1, 0], rotate: [0, 0, -18, 0] }}
            transition={{ duration: 1.3, times: [0, 0.25, 0.4, 1] }} onAnimationComplete={() => setKick((x) => (x?.id === k.id ? null : x))}>
            {k.avatar ? <Avatar a={k.avatar} /> : <span className="cr-ts__kickerdot" />}
          </motion.span>
        )}
      </AnimatePresence>
      <motion.span className="cr-ts__ball" aria-hidden
        key={k ? `kick-${k.id}` : 'rest'}
        initial={k ? { left: k.from.x, top: k.from.y - 14 } : false}
        animate={k
          ? { left: [k.from.x, k.from.x, (k.from.x + k.to.x) / 2, k.to.x, k.to.x], top: [k.from.y - 14, k.from.y - 14, Math.min(k.from.y, k.to.y) - 70, pos.y - 14, pos.y - 14], rotate: [0, 0, 360, 540, 540] }
          : { left: pos.x, top: pos.y - 14 }}
        transition={k ? { duration: 1.25, times: [0, 0.35, 0.65, 0.88, 1], ease: 'easeInOut' } : { duration: 0.3 }}>
        <span className="cr-ts__bounce"><Football /></span>
      </motion.span>
    </>
  )
}

// eszközöknél, amelyeknek nincs külön indítóképernyője (Word games): „Play as” gomb + lenyíló panel
export function PlayAs({ ts, doc }) {
  const [open, setOpen] = useState(false)
  if (!ts || (ts.forms.length < 2 && !['pairs', 'groups'].includes(ts.form))) return null
  return (
    <div className="cr-ts__playas">
      <button type="button" className={`cr-ts__pabtn${open ? ' is-open' : ''}`} onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span>{ts.forms.length > 1 ? 'Play as' : 'Today’s'}</span><FormIcon f={ts.form} /><b>{FORMS[ts.form]}{ts.form === 'teams' && ts.split ? ` · ${ts.split.length}` : ''}</b><em aria-hidden>▾</em>
      </button>
      {open && (
        <div className="cr-ts__papanel">
          <div className="cr-ts__start"><GameStart ts={ts} doc={doc} /></div>
          <button type="button" className="cr-ts__done" onClick={() => { ts.start(); setOpen(false) }}>Done</button>
        </div>
      )}
    </div>
  )
}
