import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Avatar, { AvatarThemeContext, ClassAvatar } from '../classroom/Avatar.jsx'
import { Icon, play, isMuted, setMuted } from '../classroom/ui.jsx'
import { ErrorState } from '../classroom/ErrorState.jsx'
import { classSlugOf } from '../lib/unlock.js'
import { TargetModal, AddStudents, GroupEditor, HomeworkWizard, AttendanceWizard, PointsWizard } from '../classroom/StudentModal.jsx'
import {
  Toolkit, RandomTool, GroupMakerTool,
} from '../classroom/tools.jsx'
import { PlanEditor, ClassSettings, LessonBoard, OrgIcon, ExtraTasksPanel } from '../classroom/plan.jsx'
import { SessionSetup, SessionPlayer } from '../classroom/session.jsx'
import { TimetableSheet } from '../classroom/timetable.jsx'
import { StepsRun, DirectionsTool, hasSteps } from '../classroom/steps.jsx'
import { autoConnect } from '../classroom/spotify.js'
import { useClassroom } from '../classroom/useClassroom.js'
import { SkillArt } from '../classroom/art.jsx'
import { useArchives, useClassList, AddClassSheet } from '../classroom/upkeep.jsx'
import { classArt } from '../components/AreaIllustrations.jsx'
import SeasonScene from '../classroom/SeasonScene.jsx'
import { useStudentWork, ExtraReview, pendingCount, ExtraTaskEditor, ExtraPointsSheet } from '../classroom/extratask.jsx'
import { PrivilegeRequests, pendingRequests } from '../classroom/privmenu.jsx'
import Podium, { TrophyIcon } from '../classroom/podium.jsx'
import TrackBoard from '../classroom/trackboard.jsx'
import TrackMarkBar from '../classroom/trackmark.jsx'
import TrackLanes from '../classroom/tracklanes.jsx'
import CardFlash from '../classroom/cardflash.jsx'
import DevilFlash from '../classroom/devilflash.jsx'
import PointFlash from '../classroom/pointflash.jsx'
import ExcelFlash from '../classroom/excelflash.jsx'
import FinishFlash from '../classroom/finishflash.jsx'
import ExcelChoice from '../classroom/excelchoice.jsx'
import { BoardWriter } from '../classroom/boardwriter.jsx'
import TrackSwitch from '../classroom/trackswitch.jsx'
import { themeOf as trackTheme, trackIsOn, trackOf, trackFor, trackOpts, fixEvent, fmtSteps, todaysLessons, lessonTime, MISS_PER_ONE, CARD_PER_ONE, EXCEL_PER_FIVE, QUIZ_STEPS, EXCEL_STEP, CARDS_MAX, CARDS_TO_FREE_HW, CARDS_TO_FREEZE } from '../classroom/track.js'
import { InboxSheet, MailIcon, unreadFromStudents } from '../classroom/inbox.jsx'
import { Art } from '../classroom/art.jsx'
import { ATTENDANCE, nameOf, dayKey, fullName, pickName, getPlan, stepSkills, withSkeleton, skillByKey, ruleHas, pointsBy, sortStudents, uid } from '../classroom/model.js'
import { unitOn } from '../classroom/quizlet.js'
import '../components/PasswordModal.css'
import '../classroom/Classroom.css'

const STATUS = {
  loading: 'Loading…',
  ready: 'Saved',
  saved: 'Saved',
  saving: 'Saving…',
  error: 'Save failed – retry',
  conflict: 'Changed on another device – updated',
  locked: 'Session expired',
}

export function ClassroomIndex() {
  let last = '9b'
  try { last = localStorage.getItem('cr-class') || '9b' } catch { /* */ }
  if (!/^[a-z0-9]{1,12}$/.test(last)) last = '9b'
  return <Navigate to={`/classroom/${last}`} replace />
}

export default function Classroom({ clsId = null }) {
  // a címben az URL-név áll (nyek9b); az adatok kulcsa (cls) az id (9b) – az útvonal oldja fel
  const { cls: param } = useParams()
  const cls = clsId || param
  const navigate = useNavigate()
  const { list: classList, refresh: refreshClasses, loaded: classesLoaded } = useClassList()
  const meta = classList.find((c) => c.id === cls)
  // ismeretlen (pl. törölt) osztály → az első
  useEffect(() => { if (classesLoaded && !meta && classList[0]) navigate(`/classroom/${classSlugOf(classList[0].id)}`, { replace: true }) }, [classesLoaded, meta]) // eslint-disable-line react-hooks/exhaustive-deps
  const { doc, status, update, retry, reload, loadError } = useClassroom(meta ? cls : '9b')
  // az archivált tanévek eseményei is a riportokba kerülnek (tanéveken átívelő kép)
  const archives = useArchives(meta ? cls : '9b', doc?.previousYears || [])
  // a diákok saját munkái (szorgalmi beadások, kiváltság-kérések) – csak tanári sütivel
  const studentWork = useStudentWork(meta ? cls : '9b', Boolean(doc))
  // a friss beadás-pontok ráfésülése a betöltött dokumentumra (csak ha változott)
  useEffect(() => {
    if (!doc || !studentWork.events) return
    const sig = (list) => list.map((e) => `${e.id}:${e.v}:${e.t}`).sort().join('|')
    if (sig(doc.events.filter((e) => e.src === 'x')) === sig(studentWork.events)) return
    update((d) => ({ ...d, events: [...d.events.filter((e) => e.src !== 'x'), ...studentWork.events] }))
  }, [studentWork.events]) // eslint-disable-line react-hooks/exhaustive-deps

  // új diák-üzenetek: percenként frissül a postafiók-jelvény (csak látható lapon)
  useEffect(() => {
    if (!doc) return undefined
    const id = setInterval(() => { if (!document.hidden) studentWork.reload() }, 60000)
    return () => clearInterval(id)
  }, [doc?.rev !== undefined, studentWork.reload]) // eslint-disable-line react-hooks/exhaustive-deps

  // students | groups (párok/csoportok) – osztályonként megjegyezve, amíg a munkaforma nem változik
  const [view, setViewState] = useState(() => { try { return localStorage.getItem(`cr-view-${cls}`) === 'groups' ? 'groups' : 'students' } catch { return 'students' } })
  const setView = (v) => { setViewState(v); try { localStorage.setItem(`cr-view-${cls}`, v) } catch { /* */ } }
  useEffect(() => { try { setViewState(localStorage.getItem(`cr-view-${cls}`) === 'groups' ? 'groups' : 'students') } catch { /* */ } }, [cls])
  // mobil fejléc: a „⋯” menü és az osztályválasztó lenyitása (kívülre kattintva zárul)
  const [moreOpen, setMoreOpen] = useState(false)
  const [classesOpen, setClassesOpen] = useState(false)
  const moreRef = useRef(null)
  const classesRef = useRef(null)
  useEffect(() => {
    if (!moreOpen && !classesOpen) return undefined
    const close = (e) => {
      if (moreOpen && !moreRef.current?.contains(e.target)) setMoreOpen(false)
      if (classesOpen && !classesRef.current?.contains(e.target)) setClassesOpen(false)
    }
    const esc = (e) => { if (e.key === 'Escape') { setMoreOpen(false); setClassesOpen(false) } }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', esc) }
  }, [moreOpen, classesOpen])
  const [mode, setMode] = useState('normal') // normal | attendance | select
  const [selected, setSelected] = useState(() => new Set())
  const [draftAtt, setDraftAtt] = useState({})
  const [modal, setModal] = useState(null) // { kind, ... }
  const [toast, setToast] = useState(null)
  const [floats, setFloats] = useState([])
  // sárga lap: teljes képernyős játékvezetői jelenet
  // teljes képernyős jelenetek (sárga lap, kiválóság, célba érés) – sorban, egymás után
  const [flashes, setFlashes] = useState([])
  // kiválóság-döntésre váró diákok (sárga lap kiütése vagy +½)
  const [choice, setChoice] = useState([])
  // a pálya mozgását a jelenetek bezárása (és egy rövid kifakulás) után engedjük el – így jól látható
  const sceneOn = flashes.length > 0 || choice.length > 0
  const [laneHold, setLaneHold] = useState(false)
  useEffect(() => {
    if (sceneOn) { setLaneHold(true); return undefined }
    const t = setTimeout(() => setLaneHold(false), 500)
    return () => clearTimeout(t)
  }, [sceneOn])
  const pushFlash = (f) => setFlashes((q) => [...q, { key: `${Date.now()}-${Math.random()}`, ...f }])
  const [muted, setMutedState] = useState(isMuted())
  const [session, setSession] = useState(null) // futó „Időzítő és zene”
  const [activeStep, setActiveStep] = useState(null) // { key, itemId, title } – erre a feladatra mennek a pontok
  // pontadás a lapon (Give points): kijelölés a párokon / csoportokon / diákokon, majd egy kattintással
  const [aw, setAw] = useState(null) // { step, skillId, times, given: { unitId: pont } }
  const unitsRef = useRef(null)

  useEffect(() => { try { localStorage.setItem('cr-class', cls) } catch { /* */ } }, [cls])
  // Spotify: ha ezen az eszközön még nincs összekötve, a tanári belépéssel a szerverről átveszi
  useEffect(() => { autoConnect().catch(() => {}) }, [])
  // a böngészőfül címe: az osztály neve (nem a portfólió címe)
  useEffect(() => {
    const prev = document.title
    document.title = `${meta?.label || cls.toUpperCase()} · Classroom`
    return () => { document.title = prev }
  }, [meta?.label, cls])
  useEffect(() => { setMode('normal'); setSelected(new Set()); setModal(null); setActiveStep(null); setAw(null) }, [cls])
  // másik feladat kijelölésekor a pontadás véget ér
  useEffect(() => {
    if (mode === 'award' && (!activeStep || !aw || activeStep.key !== aw.step.key || activeStep.itemId !== aw.step.itemId)) { setMode('normal'); setSelected(new Set()); setAw(null) }
  }, [activeStep?.key, activeStep?.itemId]) // eslint-disable-line react-hooks/exhaustive-deps
  // kijelölt feladat → a diáknézet a munkaformát követi (pár → Pairs, csoport → Groups)
  const stepOrgNow = activeStep && doc ? (withSkeleton(getPlan(doc, activeStep.key)).items.find((x) => x.id === activeStep.itemId)?.org || '') : ''
  // feladat kijelölésekor a munkaformához illő nézet az elsődleges (pár/csoport → a beosztás, egyéb → a diáklista);
  // a fülekkel bármikor átváltható, és kijelölés nélkül a legutóbbi nézet marad
  useEffect(() => {
    if (activeStep && stepOrgNow && !trackIsOn(doc)) setView(stepOrgNow === 'pairs' || stepOrgNow === 'groups' ? 'groups' : 'students')
  }, [activeStep?.key, activeStep?.itemId]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), 2200)
    return () => clearTimeout(id)
  }, [toast])

  const points = useMemo(() => (doc ? pointsBy(doc.events) : {}), [doc])
  // ── Az új pályarendszer (ha a csoportnál be van kapcsolva) ──
  const trackOn = !!doc && trackIsOn(doc)
  const trackMap = useMemo(() => (doc && trackIsOn(doc) ? trackOf(doc.events, trackOpts(doc)) : new Map()), [doc])
  const [boardLesson, setBoardLesson] = useState(null) // a naptárban kiválasztott óra – ide könyvelünk
  // minden hook a korai visszatérés előtt (különben egy törölt/eltűnt osztálynál összeomlik az oldal)
  const [notice, setNotice] = useState(null)
  useEffect(() => { if (!notice) return; const id = setTimeout(() => setNotice(null), 2600); return () => clearTimeout(id) }, [notice])
  if (!meta) return <Navigate to="/classroom" replace />

  const today = dayKey()
  const att = doc?.attendance?.[today] || {}
  const absent = (id) => att[id] === 'absent'
  const classTotal = doc ? doc.events.reduce((s, e) => s + e.v, 0) : 0

  // ── Pont adása (egy vagy több diáknak) ──
  const award = (ids, skill, label, forStep = null, counts = null) => {
    if (trackOn) return // az új rendszerben nincs feladathoz kötött pontadás
    // a hiányzónak jelölt diák semmilyen módon nem kaphat pontot
    ids = ids.filter((id) => !absent(id))
    if (!ids.length) return
    const now = Date.now()
    const at = forStep || activeStep
    const step = at ? { l: at.key, st: at.itemId, sn: at.title } : {}
    // összesítve: diákonként a darabszám × a tétel pontja egyetlen tételként
    const times = (s) => Math.max(1, counts?.[s] || 1)
    const evs = ids.map((s) => ({ id: uid(), s, k: skill.id, n: times(s) > 1 ? `${skill.name} ×${times(s)}` : skill.name, i: skill.icon, v: skill.value * times(s), t: now, ...step }))
    update((d) => ({ ...d, events: [...d.events, ...evs] }))
    play(skill.value > 0 ? 'positive' : 'negative')
    const one = ids.length === 1 ? doc.students.find((s) => s.id === ids[0]) : null
    const same = counts && ids.every((x) => times(x) === times(ids[0])) ? times(ids[0]) : 1
    setToast({ key: now, student: one, label: one ? fullName(one) : label, skill: same > 1 ? { ...skill, value: skill.value * same } : skill, count: ids.length, step: activeStep?.title })
    setFloats((f) => [...f, ...ids.map((s) => ({ key: `${now}-${s}`, s, v: skill.value * times(s) }))])
    setTimeout(() => setFloats((f) => f.filter((x) => !x.key.startsWith(`${now}-`))), 1400)
    if (mode === 'select') { setMode('normal'); setSelected(new Set()) }
  }

  // szorgalmi pont órától / feladattól függetlenül: nincs óra-kötés (és a hiányzás sem számít – otthoni munka);
  // az útlevélben is lépést ér (xw, sp)
  const awardExtra = (ids, { skill, note, steps }) => {
    if (!ids.length) return
    if (trackOn) return markTrack('extra', ids, { note, v: 1 })
    const now = Date.now()
    const evs = ids.map((s) => ({ id: uid(), s, k: skill.id, n: note ? `Extra work: ${note}` : 'Extra work', i: skill.icon, v: skill.value, t: now, sn: note ? `Extra task: ${note}` : 'Extra work', xw: 1, sp: steps }))
    update((d) => ({ ...d, events: [...d.events, ...evs] }))
    play('positive')
    const one = ids.length === 1 ? doc.students.find((s) => s.id === ids[0]) : null
    setToast({ key: now, student: one, label: one ? fullName(one) : `${ids.length} students`, skill, count: ids.length, step: note || null })
    setFloats((f) => [...f, ...ids.map((s) => ({ key: `${now}-${s}`, s, v: skill.value }))])
    setTimeout(() => setFloats((f) => f.filter((x) => !x.key.startsWith(`${now}-`))), 1400)
  }

  // ── Az új rendszer órai jelölése (tömegesen is) – mindig a kiválasztott órához könyvelve ──
  const markLesson = boardLesson || today
  // free homework ellenőrzése: kész → lezárva; nincs kész → lezárva + újabb sárga lap az aktuális órán
  const checkFreeHw = (id, key, done) => {
    if (!doc) return
    update((d) => ({ ...d, events: [...d.events, fixEvent({ s: id, slot: 'fh', ref: key, l: markLesson, val: done ? 'done' : 'missing' })] }))
    if (!done) setTimeout(() => markTrackRef.current?.('card', [id], { note: 'Free homework missing' }), 60)
    else setNotice('Free homework done – nothing to add, it was free')
  }
  const markTrackRef = useRef(null)
  const markTrack = (kind, ids, { note = '', v = 1, cancel = false, decided = false } = {}, bulk = false) => {
    if (!doc || !ids.length) return
    const l = markLesson
    const date = String(l).slice(0, 10)
    const isAbsent = (id) => doc.attendance?.[date]?.[id] === 'absent'
    let here = ids.filter((id) => !isAbsent(id))
    // sárga lap azon az órán → kiválóság sem jár
    const cardHere = (id) => trackFor(trackMap, id).history.filter((x) => x.kind === 'card' && x.l === l).length >= CARDS_TO_FREEZE
    const noExcel = kind === 'excel' ? here.filter(cardHere) : []
    if (noExcel.length) here = here.filter((id) => !noExcel.includes(id))
    // kiválóság sárga lappal rendelkező diáknak: a diák dönt (lap kiütése vagy +½) – döntési képernyő
    if (kind === 'excel' && !decided) {
      const ask = here.filter((id) => trackFor(trackMap, id).cardCount > 0 && !trackFor(trackMap, id).history.some((x) => x.kind === 'bonus' && x.l === l))
      if (ask.length) {
        setChoice((q) => [...q, ...ask.filter((id) => !q.some((x) => x.id === id)).map((id) => ({ id, lesson: l, mode: 'card' }))])
        here = here.filter((id) => !ask.includes(id))
        if (!here.length) { if (bulk) setSelected(new Set()); return }
      }
    }
    const skippedAbsent = ids.length - here.length
    // a ma kiosztott (vagy a kiválasztott órához tartozó) időpont: múltbeli órához az óra ideje
    const at = date === today ? Date.now() : lessonTime(l)
    const hasCard = (id) => trackFor(trackMap, id).history.some((x) => x.kind === 'card' && x.l === l)
    let target = here
    let blocked = []
    if (kind === 'point') { blocked = here.filter(hasCard); target = here.filter((id) => !hasCard(id)) }
    // kiválóság: óránként legfeljebb egy; a kapott kiválóság visszavonható
    const excelsHere = (id) => trackFor(trackMap, id).history.filter((x) => x.kind === 'bonus' && x.l === l && x.ref)
    let already = []
    if (kind === 'excel') { already = target.filter((id) => excelsHere(id).length); target = target.filter((id) => !excelsHere(id).length) }
    if (kind === 'excelnone') target = target.filter((id) => excelsHere(id).length)
    // sárga lap: az azon az órán kapott kiválóság is elvész
    const dropExcel = (s) => excelsHere(s).map((x) => fixEvent({ s, slot: 'bx', l, ref: x.ref, val: 'none' }))
    // egy órán legfeljebb CARDS_MAX sárga lap: card → card2 → card3 (az okok sorban); cardminus: az utolsó visszavonása
    const cardsHere = (id) => trackFor(trackMap, id).history.filter((x) => x.kind === 'card' && x.l === l)
    const cardVal = (n) => (n <= 0 ? 'none' : n === 1 ? 'card' : `card${n}`)
    let maxed = []
    if (kind === 'card') { maxed = target.filter((id) => cardsHere(id).length >= CARDS_MAX); target = target.filter((id) => cardsHere(id).length < CARDS_MAX) }
    if (kind === 'cardminus') target = target.filter((id) => cardsHere(id).length)
    const cardFix = (s, d) => {
      const have = cardsHere(s)
      const n = have.length + d
      const why = [...have.map((x) => x.why || ''), ...(d > 0 ? [note || ''] : [])].slice(0, Math.max(0, n))
      return fixEvent({ s, slot: 'lp', l, val: cardVal(n), note: why.some(Boolean) ? why.join(' · ') : '' })
    }
    // a 3. lap befagyasztja az órát: az azon az órán kapott kiválóság is elvész
    const lostExcel = kind === 'card' ? target.filter((id) => excelsHere(id).length && cardsHere(id).length + 1 >= CARDS_TO_FREEZE) : []
    const evs = kind === 'excelnone' ? target.flatMap(dropExcel) : kind === 'cardminus' ? target.map((s) => cardFix(s, -1)) : kind === 'card' ? [...lostExcel.flatMap(dropExcel), ...target.map((s) => cardFix(s, 1))] : target.map((s) => (
      kind === 'hwnone' ? fixEvent({ s, slot: 'hw', l, val: 'excused' })
        : kind === 'lpnone' ? fixEvent({ s, slot: 'lp', l, val: 'none' })
        : kind === 'hw' ? fixEvent({ s, slot: 'hw', l, val: 'done' })
        : kind === 'hwperfect' ? fixEvent({ s, slot: 'hw', l, val: 'perfect' })
        : kind === 'nohw' ? fixEvent({ s, slot: 'hw', l, val: 'missing' })
          : kind === 'point' ? fixEvent({ s, slot: 'lp', l, val: 'point' })
            : kind === 'card' ? fixEvent({ s, slot: 'lp', l, val: 'card', note })
              : kind === 'extra' ? fixEvent({ s, slot: 'jk', l, val: v === 0.5 ? 0.5 : 1, note: note || 'Extra work', at })
                : fixEvent({ s, slot: 'bx', l, val: kind === 'excel' && cancel ? 'cancel' : EXCEL_STEP, note, at })
    ))
    const nm = (id) => { const st = doc.students.find((x) => x.id === id); return st ? pickName(st, doc.students) : '' }
    const msgs = []
    const who = (id, extra) => { const st = doc.students.find((x) => x.id === id); return st ? { id, avatar: st.avatar, name: pickName(st, doc.students), ...extra } : null }
    const finishers = []
    const cardInfo = {}
    const excelInfo = {}
    const fives = []
    if (evs.length) {
      const after = trackOf([...doc.events, ...evs], trackOpts(doc))
      for (const id of target) {
        const a = trackFor(trackMap, id), b = trackFor(after, id)
        if (b.finishes > a.finishes) finishers.push(who(id, { finishes: b.finishes }))
        if (kind === 'card') {
          cardInfo[id] = { n: b.cardOnes > a.cardOnes ? CARD_PER_ONE : b.cardCount, one: b.cardOnes > a.cardOnes, why: note, here: cardsHere(id).length + 1 }
          if (cardInfo[id].here === CARDS_TO_FREE_HW) msgs.push(`${nm(id)}: 2nd yellow card this lesson – free homework for next time`)
          if (cardInfo[id].here >= CARDS_TO_FREEZE) msgs.push(`${nm(id)}: 3rd yellow card – points frozen for this lesson + free homework`)
          if (b.cardOnes > a.cardOnes) msgs.push(`${nm(id)}: ${CARD_PER_ONE}th yellow card – grade 1 for classwork added to To-do (e-KRÉTA)`)
          else msgs.push(`${nm(id)}: ${cardInfo[id].n}/${CARD_PER_ONE} yellow cards – an excellence cancels one`)
        }
        if (kind === 'excel') {
          excelInfo[id] = { n: (b.excels % EXCEL_PER_FIVE) || (b.excels ? EXCEL_PER_FIVE : 0), five: b.excelFives > a.excelFives, cancel: b.cardsCancelled > a.cardsCancelled ? b.cardCount : null }
          if (b.cardsCancelled > a.cardsCancelled) msgs.push(`${nm(id)}: excellence cancels a yellow card – now ${b.cardCount}/${CARD_PER_ONE}`)
          if (b.excelFives > a.excelFives) {
            msgs.push(`👑 ${nm(id)}: ${EXCEL_PER_FIVE}th excellence – grade 5 or a mini test skip, the student chooses`)
            const g = b.grades.filter((x) => x.type === 'excel5').at(-1)
            if (g) fives.push({ id, lesson: l, mode: 'five', gkey: g.key })
          }
          else msgs.push(`${nm(id)}: ${excelInfo[id].n}/${EXCEL_PER_FIVE} excellence`)
        }
        if (b.finishes > a.finishes) msgs.push(`🎉 ${nm(id)} reached the finish – grade 5 added to To-do (e-KRÉTA)`)
        if (kind === 'nohw' && b.misses !== a.misses) msgs.push(`${nm(id)}: ${b.misses} missing homework so far (just counted)`)
        if (kind === 'extra' && b.jokers === a.jokers && b.finishes === a.finishes) msgs.push(`${nm(id)}: joker limit reached on this ${'level'}`)
      }
      update((d) => ({ ...d, events: [...d.events, ...evs] }))
      if (kind === 'card') {
        // az órán 1. lap: a játékvezetős jelenet; 2. / 3. lap: ördög- és jégjelenet
        const cs = target.map((id) => who(id, cardInfo[id])).filter(Boolean)
        const first = cs.filter((x) => (x.here || 1) < 2), worse = cs.filter((x) => x.here >= 2)
        if (first.length) pushFlash({ type: 'card', students: first })
        if (worse.length) pushFlash({ type: 'devil', students: worse })
      } else if (kind === 'point' && target.length) {
        // 👍: konfetti + tánckör mindenkivel, aki most kapta
        pushFlash({ type: 'point', students: target.map((id) => who(id)).filter(Boolean) })
      } else if (kind === 'excel') {
        pushFlash({ type: 'excel', students: target.map((id) => who(id, excelInfo[id])).filter(Boolean) })
      } else if (kind !== 'hwnone' && kind !== 'lpnone' && kind !== 'excelnone' && kind !== 'cardminus') play(kind === 'nohw' ? 'negative' : 'positive')
      if (fives.length) setChoice((q) => [...q, ...fives])
      if (finishers.length) pushFlash({ type: 'finish', students: finishers.filter(Boolean), metro: trackTheme(doc, cls) !== 'run' })
      const gain = { hwnone: '', lpnone: '', excelnone: '', cardminus: '', hw: '+½', hwperfect: '+1', point: '+1', extra: v === 0.5 ? '+½' : '+1', excel: cancel ? '−▮' : `+${fmtSteps(EXCEL_STEP)}`, nohw: '✗', card: '▮' }[kind]
      const now = Date.now()
      setFloats((f) => [...f, ...target.map((s) => ({ key: `${now}-${s}`, s, v: kind === 'nohw' || kind === 'card' ? -1 : 1, label: gain }))])
      setTimeout(() => setFloats((f) => f.filter((x) => !x.key.startsWith(`${now}-`))), 1400)
    }
    const what = { hwnone: 'Homework cleared', lpnone: 'Cleared', excelnone: 'Excellence removed', cardminus: 'Yellow card removed', hw: 'Homework done', hwperfect: 'Flawless homework', nohw: 'Missing homework', point: 'Classwork 👍', extra: 'Extra work joker', excel: cancel ? 'Excellence – yellow card cancelled' : `Excellence +${fmtSteps(EXCEL_STEP)}`, card: 'Yellow card' }[kind]
    const head = evs.length ? `${what} · ${evs.length === 1 ? nm(target[0]) : `${evs.length} students`}` : 'Nothing marked'
    const tail = [
      ...(blocked.length ? [`no classwork 👍 with a yellow card: ${blocked.map(nm).join(', ')}`] : []),
      ...(noExcel.length ? [`points frozen this lesson (3 yellow cards): ${noExcel.map(nm).join(', ')}`] : []),
      ...(lostExcel.length ? [`excellence frozen (3rd yellow card): ${lostExcel.map(nm).join(', ')}`] : []),
      ...(maxed.length ? [`already ${CARDS_MAX} yellow cards this lesson: ${maxed.map(nm).join(', ')}`] : []),
      ...(already.length ? [`one excellence per lesson – already given: ${already.map(nm).join(', ')}`] : []),
      ...(skippedAbsent ? [`${skippedAbsent} absent – skipped`] : []),
      ...msgs,
    ]
    setNotice([head, ...tail].join(' · '))
    if (bulk) setSelected(new Set())
  }
  markTrackRef.current = markTrack


  // ── Röpdolgozat-kihagyás és az 5. kiválóság beváltása (a diák döntése a teljes képernyős ablakban) ──
  const redeem = (id, mode, pick, gkey) => {
    if (!doc) return
    const st = trackFor(trackMap, id)
    const l = markLesson
    const at = String(l).slice(0, 10) === today ? Date.now() : lessonTime(l)
    const nm = (() => { const x = doc.students.find((y) => y.id === id); return x ? pickName(x, doc.students) : '' })()
    let ev = null, msg = ''
    if (mode === 'five') {
      ev = fixEvent({ s: id, slot: 'xc', ref: gkey, val: pick === 'skip' ? 'skip' : 'grade' })
      msg = pick === 'skip' ? `🎟 ${nm}: ${EXCEL_PER_FIVE}th excellence swapped for a mini test skip` : `👑 ${nm}: ${EXCEL_PER_FIVE}th excellence – grade 5 for classwork added to To-do (e-KRÉTA)`
    } else if (pick === 'buy') {
      if (st.pos < QUIZ_STEPS) return
      ev = fixEvent({ s: id, slot: 'qs', l, val: 'steps', at })
      msg = `🎟 ${nm}: ${QUIZ_STEPS} steps swapped for a mini test skip`
    } else if (pick === 'use') {
      const k = st.skips.find((x) => !x.used)
      if (!k) return
      ev = fixEvent({ s: id, slot: 'qu', ref: k.key, val: 'used', l })
      msg = `🎟 ${nm} uses a mini test skip today · ${st.skipsLeft - 1} left`
    } else if (pick === 'giveback') {
      // a legutóbb szerzett, fel nem használt kihagyás visszaadása: 10 lépés vissza a pályára, ill. az 5-ös újra jár
      const k = [...st.skips].reverse().find((x) => !x.used)
      if (!k) return
      if (k.from === 'steps') {
        ev = fixEvent({ s: id, slot: 'qs', ref: k.key.slice('steps|'.length), val: 0 })
        msg = `↩ ${nm} gave back a mini test skip – ${QUIZ_STEPS} steps back on the track`
      } else {
        ev = fixEvent({ s: id, slot: 'xc', ref: k.key, val: 'grade' })
        msg = `↩ ${nm} gave back a mini test skip – grade 5 for classwork added to To-do (e-KRÉTA)`
      }
    } else if (pick === 'unuse') {
      // a felhasználás visszavonása (pl. mégsem írtak mini tesztet)
      const k = [...st.skips].filter((x) => x.used).sort((a, b) => b.used - a.used)[0]
      if (!k) return
      ev = fixEvent({ s: id, slot: 'qu', ref: k.key, val: 0, l })
      msg = `↩ ${nm}: mini test skip not used after all – ${st.skipsLeft + 1} saved`
    }
    if (!ev) return
    // a visszaadott lépésekkel célba érhet – ilyenkor ugyanúgy jár a célba érés jelenete és az 5-ös
    const after = trackFor(trackOf([...doc.events, ev], trackOpts(doc)), id)
    update((d) => ({ ...d, events: [...d.events, ev] }))
    if (after.finishes > st.finishes) {
      setChoice((q) => q.filter((c) => !(c.id === id && c.mode === 'quiz')))
      const x = doc.students.find((y) => y.id === id)
      pushFlash({ type: 'finish', students: [{ id, avatar: x?.avatar, name: nm, finishes: after.finishes }], metro: trackTheme(doc, cls) !== 'run' })
      msg += ` · 🎉 reached the finish – grade 5 added to To-do (e-KRÉTA)`
    } else play('positive')
    setNotice(msg)
  }

  const presentIds = doc ? doc.students.filter((s) => !absent(s.id)).map((s) => s.id) : []
  // a csoportok csak arra a napra érvényesek, amikor készültek – minden új órán üresen indul
  // a csoportok a mai vagy egy előre megtervezett (későbbi) óra napjára érvényesek
  // a csoportok megmaradnak, amíg újat nem készítünk → az új csoportmunkánál a korábbi az alapértelmezett
  const groupsToday = doc?.groups || []

  // ── Pontadás: mindig egy kijelölt lépéshez (feladathoz) kötve ──
  const stepItem = (step) => step && doc ? withSkeleton(getPlan(doc, step.key)).items.find((x) => x.id === step.itemId) : null
  const givePoints = (ids = [], step = activeStep) => {
    ids = ids.filter((id) => !absent(id))
    // kijelölt feladat nélkül is adható pont (általános lista, a feladathoz nem kötve)
    if (!step) return setModal({ kind: 'points', step: null, preselect: ids })
    if (step.role === 'hwreview') return setModal({ kind: 'homework', preselect: ids })
    if (step.role === 'attendance') return setModal({ kind: 'attendance', date: step.key.slice(0, 10) })
    setModal({ kind: 'points', step, preselect: ids })
  }

  // ── Pontadás a lapon: a „Give points” a pár/csoport/diák-blokkhoz görget, ott jelölünk ki ──
  const picking = mode === 'select' || mode === 'award'
  const pairsSaved = groupsToday.length > 0 && groupsToday.every((g) => /^pair\b/i.test(g.name || '') || (g.ids || []).length <= 2)
  const awItem = aw ? stepItem(aw.step) : null
  const awSkills = awItem ? stepSkills(doc, awItem) : []
  const awSkill = awSkills.find((k) => k.id === aw?.skillId) || awSkills[0] || null
  const awPts = awSkill ? awSkill.value * (aw?.times || 1) : 0
  const sign = (n) => (n > 0 ? `+${n}` : `${n}`)
  const presentOf = (g) => (g.ids || []).filter((id) => !absent(id) && doc?.students.some((x) => x.id === id))
  const unitsOn = view === 'groups' ? groupsToday.filter((g) => { const ids = presentOf(g); return ids.length && ids.every((id) => selected.has(id)) }) : []
  const unitsCover = unitsOn.length > 0 && new Set(unitsOn.flatMap(presentOf)).size === selected.size
  const awTarget = unitsCover
    ? (unitsOn.length === 1 ? unitsOn[0].name : `${unitsOn.length} ${pairsSaved ? 'pairs' : 'groups'}`)
    : `${selected.size} student${selected.size === 1 ? '' : 's'}`
  const startAward = (step) => {
    const item = stepItem(step)
    const skills = item ? stepSkills(doc, item) : []
    if (!skills.length || step.role === 'hwreview' || step.role === 'attendance') return givePoints([], step)
    setActiveStep(step)
    setAw({ step, skillId: (skills.find((k) => k.value > 0) || skills[0]).id, times: 1, given: {} })
    setSelected(new Set())
    setMode('award')
    setTimeout(() => unitsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
  }
  const endAward = () => { setMode('normal'); setSelected(new Set()); setAw(null) }
  const doAward = () => {
    const ids = [...selected]
    if (!ids.length || !awSkill) return
    const times = aw.times || 1
    award(ids, awSkill, awTarget, aw.step, times > 1 ? Object.fromEntries(ids.map((id) => [id, times])) : null)
    setAw((x) => ({ ...x, times: 1, given: { ...x.given, ...Object.fromEntries(unitsOn.map((g) => [g.id, (x.given?.[g.id] || 0) + awPts])) } }))
    setSelected(new Set())
  }

  // ── Csempe kattintás módtól függően ──
  const onStudent = (s) => {
    if (mode === 'attendance') {
      setDraftAtt((a) => ({ ...a, [s.id]: ATTENDANCE[a[s.id] || 'present'].next }))
    } else if (absent(s.id)) {
      setNotice(`${nameOf(s)} is marked absent – change it in Attendance`)
    } else if (picking) {
      setSelected((set) => { const n = new Set(set); n.has(s.id) ? n.delete(s.id) : n.add(s.id); return n })
    } else if (activeStep && !trackOn) {
      givePoints([s.id])
    } else {
      setModal({ kind: 'target', target: { type: 'student', id: s.id } })
    }
  }

  const startAttendance = () => {
    const base = Object.fromEntries(doc.students.map((s) => [s.id, att[s.id] || 'present']))
    setDraftAtt(base)
    setMode('attendance')
  }
  const saveAttendance = () => {
    update((d) => ({ ...d, attendance: { ...d.attendance, [today]: draftAtt } }))
    setMode('normal')
  }

  const openTool = (id) => setModal({ kind: 'tool', id, fromKit: true })
  const closeModal = () => setModal(null)
  const backToKit = () => setModal({ kind: 'toolkit' })

  const header = (
    <header className="cr-top">
      <div className="cr-top__left">
        <Link to="/" className="cr-back" aria-label="Back to Kittipedia"><Icon.back /></Link>
        <div className={`cr-classes ${classesOpen ? 'is-open' : ''}`} role="tablist" aria-label="Class" ref={classesRef}>
          {classList.filter((c) => !c.archived || c.id === cls).map((c) => {
            const Art = classArt(c.area)
            return (
              <button key={c.id} role="tab" aria-selected={c.id === cls}
                className={`cr-class ${c.id === cls ? 'is-active' : ''}`}
                onClick={() => { if (c.id === cls && !classesOpen && window.matchMedia('(max-width: 720px)').matches) { setClassesOpen(true); return } setClassesOpen(false); if (c.id !== cls) navigate(`/classroom/${classSlugOf(c.id)}`) }}>
                <span className={`cr-class__badge pw-profile__circle--${c.area}`}>{Art && <Art />}</span>
                {c.label}
                {c.id === cls && doc && <small className="cr-class__count" title={`${doc.students.length} students in ${c.label}`} aria-label={`${doc.students.length} students`}><Icon.people />{doc.students.length}</small>}
                {c.id === cls && (
                  <span role="button" tabIndex={0} className="cr-class__rename" aria-label={`Rename ${c.label}`} title="Rename this class"
                    onClick={(e) => { e.stopPropagation(); setModal({ kind: 'settings', tab: 'access' }) }}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); setModal({ kind: 'settings', tab: 'access' }) } }}><Icon.pencil /></span>
                )}
              </button>
            )
          })}
          <button className="cr-iconbtn cr-class__add" onClick={() => setModal({ kind: 'addclass' })} aria-label="Add a class" title="Add a class"><Icon.plus /></button>
        </div>
      </div>
      <div className="cr-top__right">
        <div className={`cr-more ${moreOpen ? 'is-open' : ''}`} ref={moreRef}>
          <button type="button" className="cr-iconbtn cr-more__btn" onClick={() => setMoreOpen((o) => !o)} aria-expanded={moreOpen} aria-haspopup="menu" aria-label="More">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5.5" cy="12" r="1.7" /><circle cx="12" cy="12" r="1.7" /><circle cx="18.5" cy="12" r="1.7" /></svg>
            {(() => { const n = pendingCount(studentWork.work) + unreadFromStudents(studentWork.work) + pendingRequests(studentWork.work); return n > 0 ? <i className="cr-more__count" aria-label={`${n} new`}>{n}</i> : (status !== 'ready' && status !== 'saved' ? <i className="cr-more__dot" aria-hidden="true" /> : null) })()}
          </button>
          <div className="cr-more__menu" role="menu" onClick={() => setMoreOpen(false)}>
          {doc && (
            <button className="cr-iconbtn cr-inboxbtn" onClick={() => { studentWork.reload(); setModal({ kind: 'extra', task: null }) }} aria-label="Extra tasks handed in" title="Extra tasks handed in">
              <Art name="extra_hw" className="cr-art cr-art--sm" /><span className="cr-more__label">Extra tasks</span>
              {pendingCount(studentWork.work) > 0 && <i className="cr-inboxbtn__n">{pendingCount(studentWork.work)}</i>}
            </button>
          )}
          {doc && (
            <button className="cr-iconbtn cr-inboxbtn" onClick={() => { studentWork.reload(); setModal({ kind: 'inbox' }) }} aria-label="Inbox – messages from students" title="Inbox – messages from students">
              <MailIcon className="cr-mailicon" /><span className="cr-more__label">Inbox</span>
              {unreadFromStudents(studentWork.work) > 0 && <i className="cr-inboxbtn__n">{unreadFromStudents(studentWork.work)}</i>}
            </button>
          )}
          {doc && (
            <button className="cr-iconbtn cr-inboxbtn" onClick={() => { studentWork.reload(); setModal({ kind: 'privreq' }) }} aria-label="Privilege requests" title="Privilege requests">
              <Art name="ticket" className="cr-art cr-art--sm" /><span className="cr-more__label">Privilege requests</span>
              {pendingRequests(studentWork.work) > 0 && <i className="cr-inboxbtn__n">{pendingRequests(studentWork.work)}</i>}
            </button>
          )}
          {doc && (
            <a className="cr-iconbtn" href={`/nyelvoktatas/${classSlugOf(cls)}`} target="_blank" rel="noopener noreferrer" aria-label="Open the student view in a new tab" title="Student view (new tab) – what students see">
              <Icon.eye /><span className="cr-more__label">Student view</span>
            </a>
          )}
        {doc && (
          <button className="cr-btn cr-btn--sm cr-ttbtn" onClick={() => setModal({ kind: 'timetable' })} title="My timetable – all classes in one week">
            <Icon.clock /><span>Timetable</span>
          </button>
        )}
        <span className={`cr-status is-${status}`} role="status">
          {status === 'error' ? <button className="cr-link" onClick={retry}>{STATUS.error}</button> : STATUS[status]}
        </span>
        <button className="cr-iconbtn" onClick={() => { setMuted(!muted); setMutedState(!muted) }} aria-label={muted ? 'Sound on' : 'Sound off'} title={muted ? 'Sound on' : 'Sound off'}>
          {muted ? <Icon.mute /> : <Icon.sound />}<span className="cr-more__label">{muted ? 'Sound off' : 'Sound on'}</span>
        </button>
        {doc && (
          <button className="cr-iconbtn" onClick={() => setModal({ kind: 'settings' })} aria-label="Class settings" title="Class settings (timetable)">
            <Icon.gear /><span className="cr-more__label">Class settings</span>
          </button>
        )}
          </div>
        </div>
      </div>
    </header>
  )

  if (!doc) {
    return (
      <div className="cr">
        {header}
        <main className="cr-main" aria-busy={status === 'loading'}>
          {status === 'locked' || status === 'error'
            ? <ErrorState kind={status === 'locked' ? 'locked' : 'error'} onRetry={reload} details={loadError} loginHref={`/classroom/${cls}`} />
            : <div className="cr-skeleton" />}
        </main>
      </div>
    )
  }

  const studentTile = (s) => {
    const p = points[s.id] || 0
    const a = mode === 'attendance' ? draftAtt[s.id] || 'present' : att[s.id]
    const sel = selected.has(s.id)
    return (
      <motion.button
        layout
        key={s.id}
        className={`cr-tile ${a === 'absent' ? 'is-absent' : ''} ${sel ? 'is-selected' : ''} ${toast?.student?.id === s.id ? 'is-awarded' : ''}`}
        onClick={() => onStudent(s)}
        aria-pressed={picking ? sel : undefined}
        aria-disabled={mode !== 'attendance' && a === 'absent' ? true : undefined}
        aria-label={`${nameOf(s)} ${s.last}, ${trackOn ? `at ${fmtSteps(trackFor(trackMap, s.id).pos)}` : `${p} point${Math.abs(p) === 1 ? '' : 's'}`}${a && a !== 'present' ? `, ${ATTENDANCE[a].label}` : ''}`}
      >
        <span className="cr-tile__art"><Avatar a={s.avatar} /></span>
        {mode === 'attendance' ? (
          <span className={`cr-att cr-att--${a || 'present'}`} title={ATTENDANCE[a || 'present'].label}><AttIcon /></span>
        ) : picking ? (
          <span className={`cr-tick ${sel ? 'is-on' : ''}`}>{sel && <Icon.check />}</span>
        ) : (
          trackOn
            ? (() => { const st = trackFor(trackMap, s.id); return <span className={`cr-badge cr-badge--trk ${st.pos ? '' : 'is-zero'}`} title={`${fmtSteps(st.pos)} of 15 · ${st.finishes} finished`}>{fmtSteps(st.pos)}</span> })()
            : <span className={`cr-badge ${p < 0 ? 'is-neg' : p === 0 ? 'is-zero' : ''}`}>{p}</span>
        )}
        {mode !== 'attendance' && a && <span className={`cr-att cr-att--mini cr-att--${a}`} title={ATTENDANCE[a].label}><AttIcon /></span>}
        <span className="cr-tile__last">{s.last || ' '}</span>
        <span className="cr-tile__first">{nameOf(s)}</span>
        <AnimatePresence>
          {floats.filter((f) => f.s === s.id).map((f) => (
            <motion.span key={f.key} className={`cr-float ${f.v < 0 ? 'is-neg' : ''}`}
              initial={{ opacity: 0, y: 6, scale: 0.6 }} animate={{ opacity: 1, y: -26, scale: 1 }} exit={{ opacity: 0, y: -40 }}
              transition={{ duration: 0.5 }}>{f.label || (f.v > 0 ? `+${f.v}` : f.v)}</motion.span>
          ))}
        </AnimatePresence>
      </motion.button>
    )
  }

  const lanesEl = trackOn ? (
    <TrackLanes onFreeHw={checkFreeHw} hold={sceneOn || laneHold} doc={doc} map={trackMap} metro={trackTheme(doc, cls) === 'metro'} lesson={markLesson}
            absentOn={(id) => doc.attendance?.[String(markLesson).slice(0, 10)]?.[id] === 'absent'}
            selected={selected}
            onToggle={(id) => setSelected((set) => { const n = new Set(set); n.has(id) ? n.delete(id) : n.add(id); return n })}
            onToggleAll={(ids) => setSelected(new Set(ids))}
            onOpen={(st) => setModal({ kind: 'target', target: { type: 'student', id: st.id } })}
            onMark={markTrack}
            onQuiz={(id) => setChoice((q) => q.some((x) => x.id === id && x.mode === 'quiz') ? q : [...q, { id, lesson: markLesson, mode: 'quiz' }])}
            onClass={() => setModal({ kind: 'target', target: { type: 'class' } })}
            onAdd={() => setModal({ kind: 'add' })}
            onAttendance={() => setModal({ kind: 'attendance', date: String(markLesson).slice(0, 10), key: String(markLesson).includes('@') ? markLesson : undefined })} />
  ) : null
  return (
    <AvatarThemeContext.Provider value={doc?.avatarTheme || 'monsters'}>
    <div className={`cr cr--${mode}`}>
      {header}

      <div className="cr-main cr-main--board">
        {(
          <LessonBoard key={cls} doc={doc} update={update} cls={cls} active={activeStep} onSelect={setActiveStep}
            onMakeGroups={(size, date) => setModal({ kind: 'tool', id: 'groups', size, date, fromBoard: true })}
            onCheckHomework={() => (trackOn ? (setView('students'), setSelected(new Set(doc.students.filter((s) => doc.attendance?.[String(markLesson).slice(0, 10)]?.[s.id] !== 'absent').map((s) => s.id)))) : setModal({ kind: 'homework', preselect: [] }))}
            trackMode={trackOn} onLessonChange={setBoardLesson} onRunBoard={({ text, secs, key, itemId }) => setModal({ kind: 'tool', id: 'board', init: { text, secs }, key, itemId })}
            onTakeAttendance={(date, key, itemId) => setModal({ kind: 'attendance', date, key, itemId })}
            onGivePoints={startAward}
            work={studentWork.work} onReviewExtra={(task) => { studentWork.reload(); setModal({ kind: 'extra', task }) }}
            onRunSteps={(x) => setModal({ kind: 'steps', ...x })}
            onPodium={(day) => setModal({ kind: 'podium', day })}
            // a diáknézet csak a munkaforma átállításakor vált – különben megmarad
            onOrgChange={(org) => setView(org === 'pairs' || org === 'groups' ? 'groups' : 'students')}
            onOpenQuizlet={() => setModal({ kind: 'settings', tab: 'quizlet' })}
            onQuizlet={({ ids, skill, step }) => {
              const names = ids.map((id) => doc.students.find((s) => s.id === id)).filter(Boolean).map((s) => s.nick?.trim() || s.first).join(', ')
              if (!trackOn) award(ids, skill, names, step)
              // a unit szókészlete feltöltve (a diákoldalon ez a legújabb szókészlet dátuma)
              const u = unitOn(doc, String(step?.key || dayKey()).slice(0, 10))
              if (u) update((d) => {
                const dq = d.quizlet || {}
                const units = dq.units || {}
                return { ...d, quizlet: { ...dq, units: { ...units, [u.id]: { ...(units[u.id] || {}), at: Date.now() } } } }
              })
            }}
            onEdit={(k, itemId) => setModal({ kind: 'tool', id: 'today', key: k, open: itemId || null })} onOpenSettings={() => setModal({ kind: 'settings' })} />
        )}
      </div>

      {trackOn && selected.size > 0 && mode !== 'attendance' && (
        <div className="cr-main cr-main--track cr-main--mark">
          <TrackMarkBar doc={doc} count={selected.size} lesson={markLesson}
            lessonOptions={[...new Set([...todaysLessons(doc), ...(boardLesson ? [boardLesson] : [])])].sort()}
            onLesson={setBoardLesson} onMark={(kind, x) => markTrack(kind, [...selected], x, true)} onClear={() => setSelected(new Set())} />
        </div>
      )}
      <div className="cr-subbar" ref={unitsRef}>
        {mode === 'award' && aw ? (
          <div className="cr-awbar">
            <p className="cr-formlabel"><OrgIcon id={stepOrgNow || 'frontal'} /><span><b>{aw.step.title}</b> · {view === 'groups' && groupsToday.length ? `tick the ${pairsSaved ? 'pairs' : 'groups'} who get points` : 'tick the students who get points'}</span></p>
            {awSkills.length > 1 && (
              <div className="cr-awbar__skills" role="radiogroup" aria-label="What for?">
                {awSkills.map((k) => (
                  <button key={k.id} role="radio" aria-checked={awSkill?.id === k.id} className={`cr-awskill ${awSkill?.id === k.id ? 'is-on' : ''}`}
                    onClick={() => setAw((a) => ({ ...a, skillId: k.id, times: 1 }))}>
                    <SkillArt skill={k} className="cr-art cr-art--sm" />{k.name}<b className={k.value < 0 ? 'is-neg' : 'is-pos'}>{k.value > 0 ? `+${k.value}` : k.value}</b>
                  </button>
                ))}
              </div>
            )}
            <button className="cr-link cr-awbar__more" onClick={() => setModal({ kind: 'points', step: aw.step, preselect: [...selected] })}>Different points for each student…</button>
          </div>
        ) : activeStep ? (
          <p className="cr-formlabel"><OrgIcon id={stepOrgNow || 'frontal'} /><span><b>{activeStep.title}</b> · {stepOrgNow === 'pairs' ? 'pair work – tap a pair or a student' : stepOrgNow === 'groups' ? 'group work – tap a group or a student' : stepOrgNow === 'individual' ? 'individual work – tap a student' : 'tap a student or the class'}</span></p>
        ) : null}
        {/* a saját avatarlista mindig elérhető; a párok/csoportok fül a mentett beosztást mutatja */}
          <div className="cr-seg" role="tablist" aria-label="View">
            <button role="tab" aria-selected={view === 'students'} className={view === 'students' ? 'is-active' : ''} onClick={() => setView('students')}>Students</button>
            <button role="tab" aria-selected={view === 'groups'} className={view === 'groups' ? 'is-active' : ''} onClick={() => setView('groups')}>{pairsSaved ? 'Pairs' : 'Groups'}</button>
          </div>
        {mode === 'attendance' && <p className="cr-modehint">Attendance – tap a student: present → absent → late → left early</p>}
        {mode === 'select' && !trackOn && <p className="cr-modehint">Select who gets points ({selected.size})</p>}
      </div>

      <main className="cr-main">
        {view === 'students' && trackOn && mode !== 'attendance' ? (
          lanesEl
        ) : view === 'students' ? ((
          <div className="cr-grid">
            <button
              className={`cr-tile cr-tile--class ${mode !== 'normal' ? 'is-dim' : ''}`}
              onClick={() => picking
                ? setSelected(selected.size === presentIds.length ? new Set() : new Set(presentIds))
                : mode === 'normal' && (activeStep && !trackOn ? givePoints([]) : setModal({ kind: 'target', target: { type: 'class' } }))}
              disabled={mode === 'attendance'}
            >
              <span className="cr-tile__art"><ClassAvatar /></span>
              {mode === 'normal' && !trackOn && <span className={`cr-badge ${classTotal < 0 ? 'is-neg' : ''}`}>{classTotal}</span>}
              <span className="cr-tile__first">{picking ? (selected.size === presentIds.length && presentIds.length ? 'Nobody' : 'Everyone') : 'Class'}</span>
            </button>
            {sortStudents(doc.students).map(studentTile)}
            {mode === 'normal' && (
              <button className="cr-tile cr-tile--add" onClick={() => setModal({ kind: 'add' })}>
                <span className="cr-tile__plus"><Icon.plus /></span>
                <span className="cr-tile__first">Add students</span>
              </button>
            )}
          </div>
        )) : (
          <div className="cr-desks cr-units">
            {groupsToday.map((g) => {
              const allMembers = g.ids.map((id) => doc.students.find((x) => x.id === id)).filter(Boolean)
              const ids = allMembers.filter((x) => !absent(x.id)).map((x) => x.id)
              const on = picking && ids.length > 0 && ids.every((id) => selected.has(id))
              const got = mode === 'award' ? aw?.given?.[g.id] : 0
              const tap = () => {
                if (!ids.length) return
                if (picking) return setSelected((p) => { const n = new Set(p); ids.forEach((id) => (on ? n.delete(id) : n.add(id))); return n })
                // eredménykövetővel: a csoport tagjai kijelölődnek a pályán – ott jelölhetők egyszerre (nincs régi pont)
                if (trackOn) { setSelected(new Set(ids)); setView('students'); return }
                return activeStep ? givePoints(ids) : setModal({ kind: 'target', target: { type: 'multi', ids, title: g.name } })
              }
              return (
                <div key={g.id} role="button" tabIndex={0} aria-pressed={picking ? on : undefined}
                  className={`cr-desk cr-unit-card ${on ? 'is-selected' : ''} ${picking ? 'is-picking' : ''}`}
                  onClick={tap} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap() } }}>
                  <div className="cr-desk__head">
                    {picking && <span className={`cr-tick ${on ? 'is-on' : ''}`}>{on && <Icon.check />}</span>}
                    <b>{g.name}</b>
                    {got ? <span className={`cr-unit-card__got ${got < 0 ? 'is-neg' : ''}`}>{got > 0 ? `+${got}` : got}</span> : null}
                    <span className="cr-spacer" />
                    {!picking && (
                      <span className="cr-unit-card__actions" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                        <button className="cr-iconbtn cr-iconbtn--sm" aria-label={`Edit ${g.name}`} title="Edit" onClick={() => setModal({ kind: 'group', group: g })}><Icon.pencil /></button>
                        <button className="cr-iconbtn cr-iconbtn--sm" aria-label={`Delete ${g.name}`} title="Delete"
                          onClick={() => { if (window.confirm(`Delete ${g.name}? Students and their points stay.`)) update((d) => ({ ...d, groups: d.groups.filter((x) => x.id !== g.id) })) }}><Icon.trash /></button>
                      </span>
                    )}
                  </div>
                  <div className="cr-desk__seats">
                    {allMembers.map((st) => (
                      <div key={st.id} className={`cr-desk__person ${absent(st.id) ? 'is-absent' : ''}`}>
                        <Avatar a={st.avatar} />
                        <span className="cr-name"><small>{st.last || '\u00a0'}</small><b>{nameOf(st)}</b></span>
                        {absent(st.id) && <small className="cr-unit-card__abs">absent</small>}
                        <AnimatePresence>
                          {floats.filter((fl) => fl.s === st.id).map((fl) => (
                            <motion.span key={fl.key} className={`cr-float ${fl.v < 0 ? 'is-neg' : ''}`}
                              initial={{ opacity: 0, y: 6, scale: 0.6 }} animate={{ opacity: 1, y: -26, scale: 1 }} exit={{ opacity: 0, y: -40 }}
                              transition={{ duration: 0.5 }}>{fl.label || (fl.v > 0 ? `+${fl.v}` : fl.v)}</motion.span>
                          ))}
                        </AnimatePresence>
                      </div>
                    ))}
                    {!allMembers.length && <div className="cr-desk__empty">empty</div>}
                  </div>
                </div>
              )
            })}
            {activeStep ? (
              <button className="cr-tile cr-tile--add cr-group--add" onClick={() => setModal({ kind: 'tool', id: 'groups', size: stepOrgNow === 'pairs' ? 2 : null, date: String(activeStep.key || today).slice(0, 10), fromBoard: true })}>
                <span className="cr-tile__plus"><Icon.shuffle /></span>
                <span className="cr-tile__first">{`${groupsToday.length ? 'Make new' : 'Make'} ${stepOrgNow === 'pairs' ? 'pairs' : 'groups'}`}</span>
                {groupsToday.length > 0 && <small className="cr-muted">or keep these from last time</small>}
              </button>
            ) : (
              <button className="cr-tile cr-tile--add cr-group--add" onClick={() => setModal({ kind: 'group', group: null })}>
                <span className="cr-tile__plus"><Icon.plus /></span>
                <span className="cr-tile__first">New group</span>
                <small className="cr-muted">or: Toolkit → Group maker</small>
              </button>
            )}
            {groupsToday.length > 1 && (
              <button className="cr-link cr-groups__clear" onClick={() => { if (window.confirm('Delete all groups? Students and their points stay.')) update((d) => ({ ...d, groups: [] })) }}>
                <Icon.trash />Delete all groups
              </button>
            )}
          </div>
        )}
        {/* az eredménykövető pályája a párok/csoportok alatt is mindig látszik */}
        {view === 'groups' && trackOn && mode !== 'attendance' && <div className="cr-lanes__under">{lanesEl}</div>}
      </main>

      {/* Szorgalmi feladatok: dedikált hely a diákok (avatarok) alatt */}
      <div className="cr-main">
        <ExtraTasksPanel doc={doc} cls={cls} work={studentWork.work} post={studentWork.post} update={update}
          onEdit={(k, itemId) => setModal({ kind: 'tool', id: 'today', key: k, open: itemId || null })} onOpenSettings={() => setModal({ kind: 'settings' })}
          onReviewExtra={(task) => { studentWork.reload(); setModal({ kind: 'extra', task }) }}
          onNewExtra={() => setModal({ kind: 'xedit', task: null })} onEditExtra={(task) => setModal({ kind: 'xedit', task })}
          onExtraPoints={() => (trackOn ? setView('students') : setModal({ kind: 'xpoints' }))}
          onRunSteps={(x) => setModal({ kind: 'steps', ...x })} />
      </div>

      {/* Évszakos tájkép a képernyő alján (évszakváltáskor magától cserélődik) */}
      <SeasonScene />
      <AnimatePresence>
        {choice.length > 0 && !flashes.length && (
          <ExcelChoice key="choice" metro={trackTheme(doc, cls) !== 'run'}
            queue={choice.map((c) => ({ ...c, mode: c.mode || 'card' })).map((c) => { const st = doc.students.find((x) => x.id === c.id); return st ? { ...c, avatar: st.avatar, name: pickName(st, doc.students), st: trackFor(trackMap, c.id) } : null }).filter(Boolean)}
            onPick={(id, pick) => {
              const cur = choice.find((x) => x.id === id) || {}
              if (pick !== 'giveback' && pick !== 'unuse') setChoice((q) => q.filter((x) => !(x.id === id && (x.mode || 'card') === (cur.mode || 'card'))))
              if ((cur.mode || 'card') === 'card') markTrack('excel', [id], { cancel: pick === 'cancel', decided: true })
              else redeem(id, cur.mode, pick, cur.gkey)
            }}
            onClose={() => setChoice([])} />
        )}
      </AnimatePresence>
      <AnimatePresence mode="wait">
        {flashes[0] && (() => {
          const f = flashes[0]
          const next = () => setFlashes((q) => q.slice(1))
          if (f.type === 'point') return <PointFlash key={f.key} students={f.students} onDone={next} />
          if (f.type === 'excel') return <ExcelFlash key={f.key} students={f.students} onDone={next} />
          if (f.type === 'finish') return <FinishFlash key={f.key} students={f.students} metro={f.metro} onDone={next} />
          return f.type === 'devil' ? <DevilFlash key={f.key} students={f.students} onDone={next} /> : <CardFlash key={f.key} students={f.students} onDone={next} />
        })()}
      </AnimatePresence>

      {/* Alsó eszközsor */}
      <nav className="cr-dock" aria-label="Tools">
        {mode === 'normal' && (
          <>
            {!trackOn && <button className="cr-dockbtn" onClick={() => setModal({ kind: 'toolkit' })}><Icon.grid />Toolkit</button>}
            {!trackOn && <button className="cr-dockbtn" onClick={() => { setMode('select'); setSelected(new Set()) }} disabled={!doc.students.length} title={trackOn ? 'Pick students, then mark homework, classwork, extra work, excellence or a yellow card' : 'Pick students one by one, then give points'}><Icon.checkbox />Select</button>}
            <button className="cr-dockbtn" onClick={() => setModal({ kind: 'tool', id: 'random' })} disabled={!doc.students.length}><Icon.shuffle />Random</button>
            {/* a pálya mindig látszik az óraterv alatt – a dokkban csak a bekapcsolás (átállás) gombja marad */}
            {!trackIsOn(doc) && <button className="cr-dockbtn" onClick={() => setModal({ kind: 'trackswitch' })} disabled={!doc.students.length} title="Where is everyone on the way to the next grade 5?"><TrackIcon run={trackTheme(doc, cls) === 'run'} />{trackTheme(doc, cls) === 'run' ? 'Our race' : 'Our line'}</button>}
            {!trackOn && <button className="cr-dockbtn" onClick={() => setModal({ kind: 'podium' })} disabled={!doc.students.length} title="End of the lesson – who collected the most points today?"><TrophyIcon />Podium</button>}
            <button className="cr-dockbtn" onClick={() => setModal({ kind: 'tool', id: 'session' })}><Icon.timer />Timer & music</button>
            <button className="cr-dockbtn" onClick={() => setModal({ kind: 'tool', id: 'board' })} title="Put any text on the board, big – with an optional timer"><Icon.board />Board</button>
          </>
        )}
        {mode === 'attendance' && (
          <>
            <button className="cr-dockbtn cr-dockbtn--flat" onClick={() => setDraftAtt(Object.fromEntries(doc.students.map((s) => [s.id, 'present'])))}><span className="cr-att cr-att--present cr-att--inline"><AttIcon /></span>All present</button>
            <button className="cr-dockbtn cr-dockbtn--flat" onClick={() => setDraftAtt(Object.fromEntries(doc.students.map((s) => [s.id, 'absent'])))}><span className="cr-att cr-att--absent cr-att--inline"><AttIcon /></span>All absent</button>
            <span className="cr-spacer" />
            <button className="cr-dockbtn cr-dockbtn--flat" onClick={() => setMode('normal')}>Cancel</button>
            <button className="cr-dockbtn cr-dockbtn--primary" onClick={saveAttendance}><Icon.check />Save attendance</button>
          </>
        )}
        {mode === 'award' && aw && (
          <>
            <span className="cr-awpts" title="Points for each selected student">
              <button type="button" className="cr-iconbtn" aria-label="Fewer points" disabled={(aw.times || 1) <= 1} onClick={() => setAw((x) => ({ ...x, times: Math.max(1, (x.times || 1) - 1) }))}>−</button>
              <b className={awPts < 0 ? 'is-neg' : 'is-pos'}>{sign(awPts)}</b>
              <button type="button" className="cr-iconbtn" aria-label="More points" onClick={() => setAw((x) => ({ ...x, times: Math.min(20, (x.times || 1) + 1) }))}>+</button>
            </span>
            <span className="cr-spacer" />
            <button className="cr-dockbtn cr-dockbtn--flat" onClick={endAward}>Done</button>
            <button className="cr-dockbtn cr-dockbtn--primary" disabled={!selected.size || !awSkill} onClick={doAward}>
              <Icon.plus />{selected.size ? `Add ${sign(awPts)} to ${awTarget}` : `Add ${sign(awPts)}`}
            </button>
          </>
        )}
        {mode === 'select' && (
          <>
            <button className="cr-dockbtn cr-dockbtn--flat" onClick={() => setSelected(new Set(presentIds))}>Everyone</button>
            <button className="cr-dockbtn cr-dockbtn--flat" onClick={() => setSelected(new Set())}>Nobody</button>
            <span className="cr-spacer" />
            <button className="cr-dockbtn cr-dockbtn--flat" onClick={() => { setMode('normal'); setSelected(new Set()) }}>{trackOn ? 'Done' : 'Cancel'}</button>
            {!trackOn && <button className="cr-dockbtn cr-dockbtn--primary" disabled={!selected.size}
              onClick={() => {
                // kijelölt feladatnál a kijelölt diákok a feladathoz kötve kapnak pontot (jelenlét / házi: a saját lépése)
                const ids = [...selected]; setMode('normal'); setSelected(new Set()); givePoints(ids)
              }}>
              <Icon.plus />Give points ({selected.size})
            </button>}
          </>
        )}
      </nav>

      {/* Modálok és eszközök */}
      <AnimatePresence>
        {modal?.kind === 'target' && (
          <TargetModal cls={cls} key={`target-${modal.target.type}-${modal.target.id || (modal.target.ids || []).join('.')}`} classLabel={meta.label} doc={archives.events.length ? { ...doc, events: [...archives.events, ...doc.events] } : doc} target={modal.target} points={points} update={update} onClose={closeModal}
            absentIds={doc.students.filter((s) => absent(s.id)).map((s) => s.id)}
            onAward={(ids, sk, label) => award(modal.target.type === 'class' ? presentIds : ids, sk, label)}
            onExtraTask={(ids) => setModal({ kind: 'xedit', task: null, preselect: ids })}
            onExtraPoints={(ids) => (trackOn ? (setModal(null), setView('students'), setSelected(new Set(ids))) : setModal({ kind: 'xpoints', preselect: ids }))} />
        )}
        {modal?.kind === 'points' && (() => {
          const step = modal.step || activeStep
          const item = step ? stepItem(step) : null
          const date = step ? step.key.slice(0, 10) : dayKey()
          // feladat nélkül: az általános pontkategóriák (a jelenlét / házi automatikus tételei nélkül)
          const generalSkills = [...(doc.skills?.positive || []), ...(doc.skills?.negative || [])].filter((k) => !['late', 'quizlet', 'hw_done', 'no_hw', 'perfect_hw', 'extra_hw'].includes(k.key))
          const here = doc.students.filter((s) => doc.attendance?.[date]?.[s.id] !== 'absent').map((s) => s.id)
          return (
            <PointsWizard key="points" doc={doc} skills={step && stepSkills(doc, item).length ? stepSkills(doc, item) : generalSkills} stepTitle={step ? step.title : 'Points for any task'} presentIds={here} preselect={modal.preselect || []}
              unitSets={(() => {
                // a mentett csoportok/párok („Save as groups”) és a padtársak – a munkaformához illő elöl
                const saved = groupsToday.filter((g) => (g.ids || []).length).map((g) => ({ id: g.id, label: g.name, ids: g.ids }))
                const pairsSaved = saved.length > 0 && saved.every((g) => g.ids.length <= 2)
                return saved.length ? [{ id: 'groups', label: pairsSaved ? 'Pairs' : 'Groups', units: saved }] : []
              })()}
              onAward={(skill, ids, label, counts) => award(ids, skill, label, step || null, counts)}
              onClose={closeModal}
              onSave={(skill, ids, counts) => { award(ids, skill, `${ids.length} student${ids.length === 1 ? '' : 's'}`, null, counts); closeModal() }} />
          )
        })()}
        {modal?.kind === 'attendance' && (
          <AttendanceWizard key="attendance" doc={doc} date={modal.date} onClose={closeModal}
            onSave={(map) => {
              const late = !trackOn && ruleHas(doc, 'attendance', 'late') ? skillByKey(doc, 'late') : null
              const lateIds = Object.keys(map).filter((id) => map[id] === 'late')
              update((d) => {
                // korábbi automatikus késés-pontok törlése ennél az óránál, majd az újak
                const events = d.events.filter((e) => !(e.auto === 'late' && e.l === modal.key))
                const add = late && modal.key ? lateIds.map((s) => ({ id: uid(), s, k: late.id, n: late.name, i: late.icon, v: late.value, t: Date.now(), l: modal.key, st: modal.itemId, sn: 'Attendance', auto: 'late' })) : []
                return { ...d, attendance: { ...d.attendance, [modal.date]: map }, events: [...events, ...add] }
              })
              if (late && lateIds.length) play('negative')
              closeModal()
            }} />
        )}
        {modal?.kind === 'homework' && (
          <HomeworkWizard key="homework" doc={doc} presentIds={activeStep?.key ? doc.students.filter((s) => doc.attendance?.[activeStep.key.slice(0, 10)]?.[s.id] !== 'absent').map((s) => s.id) : presentIds} preselect={modal.preselect || []} onClose={closeModal}
            onSave={(doneIds, missingIds, doneSkill, missSkill, perfectIds = [], extraIds = []) => {
              const ds = doneSkill || { id: 'hw-done', name: 'Homework done', icon: '👍', value: 2 }
              const ms = missSkill || { id: 'hw-missing', name: 'No homework', icon: '🗑️', value: -2 }
              if (doneIds.length && ruleHas(doc, 'hwreview', 'hw_done')) award(doneIds, ds, `${doneIds.length} student${doneIds.length === 1 ? '' : 's'}`)
              if (missingIds.length && ruleHas(doc, 'hwreview', 'no_hw')) setTimeout(() => award(missingIds, ms, `${missingIds.length} student${missingIds.length === 1 ? '' : 's'}`), doneIds.length ? 900 : 0)
              const ph = ruleHas(doc, 'hwreview', 'perfect_hw') ? skillByKey(doc, 'perfect_hw') : null, xh = ruleHas(doc, 'hwreview', 'extra_hw') ? skillByKey(doc, 'extra_hw') : null
              if (ph && perfectIds.length) setTimeout(() => award(perfectIds, ph, `${perfectIds.length} student${perfectIds.length === 1 ? '' : 's'}`), 1800)
              if (xh && extraIds.length) setTimeout(() => award(extraIds, xh, `${extraIds.length} student${extraIds.length === 1 ? '' : 's'}`), 2700)
              closeModal()
            }} />
        )}
        {modal?.kind === 'extra' && studentWork.work && (
          <ExtraReview key="extra" doc={doc} cls={cls} work={studentWork.work} post={studentWork.post} initialTask={modal.task} onClose={closeModal} />
        )}
        {modal?.kind === 'xedit' && <ExtraTaskEditor key={`xedit-${modal.task?.id || 'new'}`} cls={cls} update={update} students={doc.students} task={modal.task} preselect={modal.preselect} onClose={closeModal} />}
        {modal?.kind === 'xpoints' && <ExtraPointsSheet key="xpoints" doc={doc} preselect={modal.preselect || []} onClose={closeModal}
          onSave={(ids, x) => { awardExtra(ids, x); closeModal() }} />}
        {modal?.kind === 'inbox' && studentWork.work && <InboxSheet key="inbox" doc={doc} work={studentWork.work} post={studentWork.post} onClose={closeModal} />}
        {modal?.kind === 'privreq' && studentWork.work && (
          <PrivilegeRequests key="privreq" doc={doc} work={studentWork.work} post={studentWork.post} points={points} onClose={closeModal} />
        )}
        {modal?.kind === 'steps' && (
          <StepsRun key={`steps-${modal.item.id}`} doc={doc} item={modal.item} title={modal.title} onClose={closeModal}
            next={(() => {
              // a lecke következő feladata, amelynek van instrukciója
              if (!modal.key) return null
              const list = withSkeleton(getPlan(doc, modal.key)).items.filter((x) => !x.moved && hasSteps(x))
              const n = list[list.findIndex((x) => x.id === modal.item.id) + 1]
              if (!n) return null
              const t = n.aim || ({ warmer: 'Warmer', hwreview: 'Homework review', homework: 'Next homework', reflection: 'Overall evaluation' })[n.role] || 'Task'
              return { title: t, onGo: () => setModal({ kind: 'steps', item: n, title: t, key: modal.key }) }
            })()} />
        )}
        {modal?.kind === 'podium' && <Podium key="podium" doc={doc} day={modal.day} onClose={closeModal} />}
        {modal?.kind === 'track' && <TrackBoard key="track" doc={modal.theme ? { ...doc, trackTheme: modal.theme } : doc} cls={cls} label={meta.label} onClose={modal.back ? () => setModal({ kind: 'trackswitch' }) : closeModal} />}
        {modal?.kind === 'trackswitch' && <TrackSwitch key="trackswitch" doc={doc} cls={cls} label={meta.label} onClose={closeModal}
          onPreview={(theme) => setModal({ kind: 'track', theme, back: true })}
          onSwitch={(theme) => { update((d) => ({ ...d, trackLive: true, trackFrom: Date.now(), trackTheme: theme })); setModal(null) }} />}
        {modal?.kind === 'add' && <AddStudents key="add" update={update} onClose={closeModal} />}
        {/* csoportonként saját kulcs: a bezáródó szerkesztő állapota ne öröklődjön a következőre */}
        {modal?.kind === 'group' && <GroupEditor key={`group-${modal.group?.id || 'new'}`} doc={doc} group={modal.group} update={update} onClose={closeModal} />}
        {modal?.kind === 'toolkit' && <Toolkit key="kit" onPick={openTool} onClose={closeModal} />}
        {modal?.kind === 'tool' && modal.id === 'session' && (
          <SessionSetup key="session" doc={doc} update={update} onClose={closeModal} onBack={modal.fromKit ? backToKit : undefined}
            onStart={(s) => { setSession(s); closeModal() }} />
        )}
        {modal?.kind === 'tool' && modal.id === 'board' && <BoardWriter key="board" onClose={closeModal} doc={doc} update={update} lessonKey={modal.key || (String(markLesson).includes('@') ? markLesson : null)} init={modal.init || null} itemId={modal.itemId || null} />}
        {modal?.kind === 'tool' && modal.id === 'random' && (
          <RandomTool key="random" doc={doc} onClose={closeModal}
            onGive={(id) => givePoints([id])} />
        )}
        {modal?.kind === 'tool' && modal.id === 'groups' && <GroupMakerTool key="groups" doc={doc} update={update} initialSize={modal.size || null} date={modal.date}
          onClose={(o) => { closeModal(); if (o?.saved && !modal.fromBoard) setView('groups') }} onBack={modal.fromBoard ? undefined : backToKit} />}
        {modal?.kind === 'tool' && (modal.id === 'directions' || modal.id === 'tps') && <DirectionsTool key="dir" doc={doc} update={update} onClose={closeModal} onBack={backToKit} />}
        {modal?.kind === 'tool' && modal.id === 'today' && <PlanEditor key="today" doc={doc} update={update} cls={cls} initialKey={modal.key} initialOpen={modal.open || null} onClose={closeModal} onBack={modal.fromKit ? backToKit : undefined} onOpenSettings={() => setModal({ kind: 'settings' })} />}
        {modal?.kind === 'timetable' && <TimetableSheet key="timetable" doc={doc} update={update} cls={cls} label={meta?.label} onClose={closeModal} />}
        {modal?.kind === 'settings' && <ClassSettings key="settings" doc={doc} update={update} onClose={closeModal} className={meta.label} cls={cls} onReload={reload} meta={meta} onClassesChanged={refreshClasses} initialTab={modal.tab || 'timetable'} />}
        {modal?.kind === 'addclass' && <AddClassSheet key="addclass" taken={classList.map((c) => c.id)} onClose={closeModal} onAdded={async (id) => { await refreshClasses(); closeModal(); navigate(`/classroom/${id}`) }} />}
      </AnimatePresence>

      {/* Időzítő és zene: futás közben teljes képernyő ↔ kompakt */}
      <AnimatePresence>
        {session && <SessionPlayer key={session.key} session={session} onMode={(mode) => setSession((x) => x && { ...x, mode })} onClose={() => setSession(null)} />}
      </AnimatePresence>

      {/* rövid értesítés (pl. ha nincs kijelölt lépés) */}
      <AnimatePresence>
        {notice && (
          <motion.div key={notice} className="cr-notice" role="status" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}>{notice}</motion.div>
        )}
      </AnimatePresence>

      {/* Pontozás visszajelzése */}
      <AnimatePresence>
        {toast && (
          <motion.div key={toast.key} className={`cr-toast ${toast.skill.value < 0 ? 'is-neg' : ''}`} role="status"
            initial={{ opacity: 0, y: 30, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 380, damping: 26 }}>
            <span className="cr-toast__avatar">{toast.student ? <Avatar a={toast.student.avatar} /> : <ClassAvatar />}</span>
            <span className="cr-toast__text">
              <b>{toast.label}</b>
              <span>{toast.skill.value > 0 ? `+${toast.skill.value}` : toast.skill.value} · {toast.skill.name}{toast.count > 1 && !/student/.test(toast.label) ? ` · ${toast.count} students` : ''}{toast.step ? ` · ${toast.step}` : ''}</span>
            </span>
            <motion.span className="cr-toast__icon" initial={{ rotate: -20, scale: 0.4 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 12, delay: 0.1 }}>
              <SkillArt skill={toast.skill} className="cr-art cr-art--toast" />
              <i className={toast.skill.value < 0 ? 'is-neg' : ''}>{Math.abs(toast.skill.value)}</i>
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </AvatarThemeContext.Provider>
  )
}

function TrackIcon({ run }) {
  return run ? (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 18h16M4 13h16M4 8h10" /><path d="M17 5v6M17 5h3l-1 1.5 1 1.5h-3" /></svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M3 12h18" strokeWidth="2.6" /><circle cx="6" cy="12" r="2.2" fill="#fff" /><circle cx="12" cy="12" r="2.2" fill="#fff" /><circle cx="18" cy="12" r="2.6" fill="currentColor" /></svg>
  )
}

function AttIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 4.5c-2.6 0-4.5 1.9-4.5 4.4V13H6.2c-.7 0-1.2.6-1.1 1.3.1.6.6 1 1.2 1H7.5v3.2c0 .6.4 1 1 1s1-.4 1-1V17h5v1.5c0 .6.4 1 1 1s1-.4 1-1v-3.2h1.2c.6 0 1.1-.4 1.2-1 .1-.7-.4-1.3-1.1-1.3h-1.3V8.9c0-2.5-1.9-4.4-4.5-4.4z" />
    </svg>
  )
}
