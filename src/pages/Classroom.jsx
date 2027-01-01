import { useBackClose } from '../backstack.js'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Avatar, { AvatarThemeContext } from '../classroom/Avatar.jsx'
import { Icon, play, isMuted, setMuted } from '../classroom/ui.jsx'
import { ErrorState } from '../classroom/ErrorState.jsx'
import { classSlugOf, logoutAll } from '../lib/unlock.js'
import { TargetModal, GroupEditor, AttendanceWizard } from '../classroom/StudentModal.jsx'
import { RandomTool, GroupMakerTool } from '../classroom/tools.jsx'
import { TeamGameTool } from '../classroom/teamgame.jsx'
import { SpeakingTool } from '../classroom/speaking.jsx'
import { CorrectMeTool } from '../classroom/correctme.jsx'
import { BoardGameTool } from '../classroom/boardgames.jsx'
import { QuickTool } from '../classroom/quickgames.jsx'
import { VisionBoard } from '../classroom/vision.jsx'
import { FlowNav, useFlowKeys, Welcome, ClassPicker, PlaneFly, lessonNumber, STAGES } from '../classroom/flow.jsx'
import { GamesMenu, SkillGames, gameLabel, gameSkill, skillLabel } from '../classroom/games.jsx'
import { okToLeave, GameSave } from '../classroom/gamesave.jsx'
import { GameEnv } from '../classroom/teamscore.jsx'
import { WordScreenTool } from '../classroom/wordscreen.jsx'
import { TextGameTool } from '../classroom/textgames.jsx'
import ActItOut from '../act/ActItOut.jsx'
import { ClassLanguageScreen, PhraseCorner, MAX_POTW } from '../classroom/classlangui.jsx'
import { Dictionary, DictCorner } from '../classroom/dictionary.jsx'
import { PlanEditor, ClassSettings, ExtraTasksPanel, IdiomSheet } from '../classroom/plan.jsx'
import { SessionSetup, SessionPlayer } from '../classroom/session.jsx'
import { StepsRun, hasSteps } from '../classroom/steps.jsx'
import { autoConnect } from '../classroom/spotify.js'
import { useClassroom } from '../classroom/useClassroom.js'
import { useArchives, useClassList, AddClassSheet } from '../classroom/upkeep.jsx'
import { classArt } from '../components/AreaIllustrations.jsx'
import SeasonScene from '../classroom/SeasonScene.jsx'
import { DiceTool } from '../classroom/dice.jsx'
import { useStudentWork } from '../classroom/extratask.jsx'
import TrackMarkBar from '../classroom/trackmark.jsx'
import TrackLanes from '../classroom/tracklanes.jsx'
import CardFlash from '../classroom/cardflash.jsx'
import DevilFlash from '../classroom/devilflash.jsx'
import PointFlash from '../classroom/pointflash.jsx'
import ExcelFlash from '../classroom/excelflash.jsx'
import FinishFlash from '../classroom/finishflash.jsx'
import ExcelChoice from '../classroom/excelchoice.jsx'
import { BoardWriter } from '../classroom/boardwriter.jsx'
import { themeOf as trackTheme, trackOf, trackFor, trackOpts, fixEvent, fmtSteps, todaysLessons, lessonTime, CARD_PER_ONE, PRAISE_AT, PRAISE_LABEL, QUIZ_STEPS, EXCEL_STEP, GAME_STEP, CARDS_MAX, CARDS_TO_FREE_HW, CARDS_TO_FREEZE } from '../classroom/track.js'
import { nameOf, dayKey, pickName, getPlan, withSkeleton, beforeLesson, nextLessonKey } from '../classroom/model.js'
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
  // az útvonal már ellenőrizte a csoportot: nem várjuk meg a lista betöltését (és nem töltjük be előbb a 9b-t)
  const dataCls = meta || !classesLoaded ? cls : '9b'
  const { doc, status, update, merge, retry, reload, loadError } = useClassroom(dataCls)
  // az archivált tanévek eseményei is a riportokba kerülnek (tanéveken átívelő kép)
  const archives = useArchives(dataCls, doc?.previousYears || [])
  // a diákok saját munkái (szorgalmi beadások, kiváltság-kérések) – csak tanári sütivel
  // a csoport adataival EGYSZERRE indul (a szerver a csoport adataiba már nem olvassa bele, lásd ?lite)
  const studentWork = useStudentWork(dataCls, true)
  // a friss beadás-pontok ráfésülése a betöltött dokumentumra (csak ha változott)
  useEffect(() => {
    if (!doc || !studentWork.events) return
    const sig = (list) => list.map((e) => `${e.id}:${e.v}:${e.t}`).sort().join('|')
    if (sig(doc.events.filter((e) => e.src === 'x')) === sig(studentWork.events)) return
    merge((d) => ({ ...d, events: [...d.events.filter((e) => e.src !== 'x'), ...studentWork.events] }))
  }, [studentWork.events, Boolean(doc)]) // eslint-disable-line react-hooks/exhaustive-deps
  // a pálya csak akkor jelenik meg, ha a beadás-pontok is megjöttek (különben utólag ugrana) – legfeljebb 6 mp-ig várunk
  const [workWait, setWorkWait] = useState(true)
  useEffect(() => { setWorkWait(true); const t = setTimeout(() => setWorkWait(false), 6000); return () => clearTimeout(t) }, [cls])
  const workPending = workWait && !studentWork.tried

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
  useBackClose(() => { setMoreOpen(false); setClassesOpen(false) }, moreOpen || classesOpen)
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
  const [selected, setSelected] = useState(() => new Set())
  const [modal, setModal] = useState(null) // { kind, ... }
  const [dictOpen, setDictOpen] = useState(false) // instant szótár a dokkból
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

  useEffect(() => { try { localStorage.setItem('cr-class', cls) } catch { /* */ } }, [cls])
  // Spotify: ha ezen az eszközön még nincs összekötve, a tanári belépéssel a szerverről átveszi
  useEffect(() => { autoConnect().catch(() => {}) }, [])
  // a böngészőfül címe: az osztály neve (nem a portfólió címe)
  useEffect(() => {
    const prev = document.title
    document.title = `${meta?.label || cls.toUpperCase()} · Classroom`
    return () => { document.title = prev }
  }, [meta?.label, cls])
  useEffect(() => { setSelected(new Set()); setModal(null) }, [cls])
  // ── A pályarendszer: minden diák állása ──
  const trackMap = useMemo(() => (doc ? trackOf(doc.events, trackOpts(doc)) : new Map()), [doc])
  const [boardLesson, setBoardLesson] = useState(null) // a naptárban kiválasztott óra – ide könyvelünk
  // minden hook a korai visszatérés előtt (különben egy törölt/eltűnt osztálynál összeomlik az oldal)
  const [notice, setNotice] = useState(null)
  // ── Az óra útja: osztályválasztó → Welcome → Pontjaink → Mai óra (a munkamenetben megjegyezve) ──
  const [stage, setStageRaw] = useState(() => { try { const x = JSON.parse(sessionStorage.getItem('cr-flow') || 'null'); return x && STAGES.includes(x.stage) ? (x.cls === cls || x.stage === 'pick' ? x.stage : 'welcome') : 'pick' } catch { return 'pick' } })
  const [flowDir, setFlowDir] = useState(1)
  const [fly, setFly] = useState(null) // papírrepülő: 'fwd' | 'back'
  const [visionEdit, setVisionEdit] = useState(false)
  const [toolsOpen, setToolsOpen] = useState(false)
  const setStage = useCallback((next) => {
    setStageRaw((cur) => {
      const a = STAGES.indexOf(cur), b = STAGES.indexOf(next)
      setFlowDir(b >= a ? 1 : -1)
      if ((cur === 'points' && next === 'lesson') || (cur === 'lesson' && next === 'points')) setFly(next === 'lesson' ? 'fwd' : 'back')
      return next
    })
    setToolsOpen(false)
  }, [])
  useEffect(() => { try { sessionStorage.setItem('cr-flow', JSON.stringify({ cls, stage })) } catch { /* */ } }, [cls, stage])
  const goFlow = useCallback((d) => { const i = STAGES.indexOf(stage); const n = STAGES[Math.max(0, Math.min(STAGES.length - 1, i + d))]; if (n !== stage) setStage(n) }, [stage, setStage])
  useFlowKeys(goFlow, !modal)
  // egy másik osztály „Edit class” gombjáról érkeztünk: nyíljanak meg a beállításai
  useEffect(() => { if (!doc) return; try { if (sessionStorage.getItem('cr-open-settings')) { sessionStorage.removeItem('cr-open-settings'); setModal({ kind: 'settings', tab: 'access' }) } } catch { /* */ } }, [doc ? cls : null]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!notice) return; const id = setTimeout(() => setNotice(null), 2600); return () => clearTimeout(id) }, [notice])
  if (!meta) return <Navigate to="/classroom" replace />

  const today = dayKey()
  const att = doc?.attendance?.[today] || {}
  const absent = (id) => att[id] === 'absent'

  // ── Az új rendszer órai jelölése (tömegesen is) – mindig a kiválasztott órához könyvelve ──
  // alapból a most zajló / következő óra (ahogy eddig az óratábla is választotta)
  const markLesson = boardLesson || (doc && nextLessonKey(doc)) || today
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
              : kind === 'game' ? fixEvent({ s, slot: 'gw', l, val: GAME_STEP, note: note || 'Class game win', at })
                : fixEvent({ s, slot: 'bx', l, val: kind === 'excel' && cancel ? 'cancel' : EXCEL_STEP, note, at })
    ))
    const nm = (id) => { const st = doc.students.find((x) => x.id === id); return st ? pickName(st, doc.students) : '' }
    const msgs = []
    const who = (id, extra) => { const st = doc.students.find((x) => x.id === id); return st ? { id, avatar: st.avatar, name: pickName(st, doc.students), ...extra } : null }
    const finishers = []
    const cardInfo = {}
    const excelInfo = {}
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
          excelInfo[id] = { n: (b.excels % PRAISE_AT) || (b.excels ? PRAISE_AT : 0), praise: b.praises > a.praises, cancel: b.cardsCancelled > a.cardsCancelled ? b.cardCount : null }
          if (b.cardsCancelled > a.cardsCancelled) msgs.push(`${nm(id)}: excellence cancels a yellow card – now ${b.cardCount}/${CARD_PER_ONE}`)
          if (b.praises > a.praises) msgs.push(`${nm(id)}: ${PRAISE_AT}th excellence – ${PRAISE_LABEL.toLowerCase()} added to To-do`)
          else msgs.push(`${nm(id)}: ${excelInfo[id].n}/${PRAISE_AT} excellence`)
        }
        if (b.finishes > a.finishes) msgs.push(`${nm(id)} reached the finish – grade 5 added to To-do (e-KRÉTA)`)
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
      if (finishers.length) pushFlash({ type: 'finish', students: finishers.filter(Boolean), metro: trackTheme(doc, cls) !== 'run' })
      const gain = { hwnone: '', lpnone: '', excelnone: '', cardminus: '', hw: '+½', hwperfect: '+1', point: '+1', extra: v === 0.5 ? '+½' : '+1', game: `+${fmtSteps(GAME_STEP)}`, excel: cancel ? '−▮' : `+${fmtSteps(EXCEL_STEP)}`, nohw: '✗', card: '▮' }[kind]
      const now = Date.now()
      setFloats((f) => [...f, ...target.map((s) => ({ key: `${now}-${s}`, s, v: kind === 'nohw' || kind === 'card' ? -1 : 1, label: gain }))])
      setTimeout(() => setFloats((f) => f.filter((x) => !x.key.startsWith(`${now}-`))), 1400)
    }
    const what = { hwnone: 'Homework cleared', lpnone: 'Cleared', excelnone: 'Excellence removed', cardminus: 'Yellow card removed', hw: 'Homework done', hwperfect: 'Flawless homework', nohw: 'Missing homework', point: 'Classwork', extra: 'Extra work joker', game: 'Class game win', excel: cancel ? 'Excellence – yellow card cancelled' : `Excellence +${fmtSteps(EXCEL_STEP)}`, card: 'Yellow card' }[kind]
    const head = evs.length ? `${what} · ${evs.length === 1 ? nm(target[0]) : `${evs.length} students`}` : 'Nothing marked'
    const tail = [
      ...(blocked.length ? [`no classwork thumbs-up with a yellow card: ${blocked.map(nm).join(', ')}`] : []),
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


  // ── Röpdolgozat-kihagyás (a diák döntése a teljes képernyős ablakban) ──
  const redeem = (id, mode, pick) => {
    if (!doc) return
    const st = trackFor(trackMap, id)
    const l = markLesson
    const at = String(l).slice(0, 10) === today ? Date.now() : lessonTime(l)
    const nm = (() => { const x = doc.students.find((y) => y.id === id); return x ? pickName(x, doc.students) : '' })()
    let ev = null, msg = ''
    if (pick === 'buy') {
      if (st.pos < QUIZ_STEPS) return
      ev = fixEvent({ s: id, slot: 'qs', l, val: 'steps', at })
      msg = `${nm}: ${QUIZ_STEPS} steps swapped for a mini test retake`
    } else if (pick === 'use') {
      const k = st.skips.find((x) => !x.used)
      if (!k) return
      ev = fixEvent({ s: id, slot: 'qu', ref: k.key, val: 'used', l })
      msg = `${nm} retakes today’s mini test · ${st.skipsLeft - 1} left`
    } else if (pick === 'giveback') {
      // a legutóbb szerzett, fel nem használt kihagyás visszaadása: 10 lépés vissza a pályára
      const k = [...st.skips].reverse().find((x) => !x.used)
      if (!k) return
      ev = fixEvent({ s: id, slot: 'qs', ref: k.key.slice('steps|'.length), val: 0 })
      msg = `↩ ${nm} gave back a mini test retake – ${QUIZ_STEPS} steps back on the track`
    } else if (pick === 'unuse') {
      // a felhasználás visszavonása (pl. mégsem írtak mini tesztet)
      const k = [...st.skips].filter((x) => x.used).sort((a, b) => b.used - a.used)[0]
      if (!k) return
      ev = fixEvent({ s: id, slot: 'qu', ref: k.key, val: 0, l })
      msg = `↩ ${nm}: mini test retake not used after all – ${st.skipsLeft + 1} saved`
    }
    if (!ev) return
    // a visszaadott lépésekkel célba érhet – ilyenkor ugyanúgy jár a célba érés jelenete és az 5-ös
    const after = trackFor(trackOf([...doc.events, ev], trackOpts(doc)), id)
    update((d) => ({ ...d, events: [...d.events, ev] }))
    if (after.finishes > st.finishes) {
      setChoice((q) => q.filter((c) => !(c.id === id && c.mode === 'quiz')))
      const x = doc.students.find((y) => y.id === id)
      pushFlash({ type: 'finish', students: [{ id, avatar: x?.avatar, name: nm, finishes: after.finishes }], metro: trackTheme(doc, cls) !== 'run' })
      msg += ` · reached the finish – grade 5 added to To-do (e-KRÉTA)`
    } else play('positive')
    setNotice(msg)
  }

  const groupsToday = doc?.groups || []

  // a vision board cetlijéből nyitott játék bezárása / „vissza” a vision boardra visz
  const GAME_TOOLS = ['words', 'text', 'correct', 'speak', 'game', 'act', 'board', 'quick']
  // játékból kilépéskor rákérdez, ha a folyamatban lévő kör elveszne
  const closeModal = () => {
    if (modal?.kind === 'tool' && GAME_TOOLS.includes(modal.id) && !okToLeave()) return
    setModal(null)
  }
  // óra előtti próbaüzemben (▶ Play a tervkártyáról, az óra kezdete előtt) a győzelem nem ad pontot
  const gameWin = (ids, note) => {
    if (modal?.practice) { setNotice('Practice run – no points were given'); return }
    markTrack('game', ids, { note })
  }
  const pairsSaved = groupsToday.length > 0 && groupsToday.every((g) => /^pair\b/i.test(g.name || '') || (g.ids || []).length <= 2)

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
            {status !== 'ready' && status !== 'saved' && <i className="cr-more__dot" aria-hidden="true" />}
          </button>
          <div className="cr-more__menu" role="menu" onClick={() => setMoreOpen(false)}>
          {doc && (
            <a className="cr-iconbtn" href={`/ivbela/${classSlugOf(cls)}`} target="_blank" rel="noopener noreferrer" aria-label="Open the student view in a new tab" title="Student view (new tab) – what students see">
              <Icon.eye /><span className="cr-more__label">Student view</span>
            </a>
          )}
        <span className={`cr-status is-${status}`} role="status">
          {status === 'error' ? <button className="cr-link" onClick={retry}>{STATUS.error}</button> : STATUS[status]}
        </span>
        <button className="cr-iconbtn" onClick={() => { setMuted(!muted); setMutedState(!muted) }} aria-label={muted ? 'Sound on' : 'Sound off'} title={muted ? 'Sound on' : 'Sound off'}>
          {muted ? <Icon.mute /> : <Icon.sound />}<span className="cr-more__label">{muted ? 'Sound off' : 'Sound on'}</span>
        </button>
        {doc && (
          <button className="cr-iconbtn" onClick={() => setModal({ kind: 'settings' })} aria-label="Class settings" title="Class settings">
            <Icon.gear /><span className="cr-more__label">Class settings</span>
          </button>
        )}
        <button className="cr-iconbtn" onClick={logoutAll} aria-label="Log out" title="Log out">
          <Icon.logout /><span className="cr-more__label">Log out</span>
        </button>
          </div>
        </div>
      </div>
    </header>
  )

  if (!doc || workPending) {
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

  const lanesEl = (
    <TrackLanes onFreeHw={checkFreeHw} hold={sceneOn || laneHold} doc={doc} map={trackMap} metro={trackTheme(doc, cls) === 'metro'} lesson={markLesson}
            absentOn={(id) => doc.attendance?.[String(markLesson).slice(0, 10)]?.[id] === 'absent'}
            selected={selected}
            onToggle={(id) => setSelected((set) => { const n = new Set(set); n.has(id) ? n.delete(id) : n.add(id); return n })}
            onToggleAll={(ids) => setSelected(new Set(ids))}
            onOpen={(st) => setModal({ kind: 'target', target: { type: 'student', id: st.id } })}
            onMark={markTrack}
            onQuiz={(id) => setChoice((q) => q.some((x) => x.id === id && x.mode === 'quiz') ? q : [...q, { id, lesson: markLesson, mode: 'quiz' }])}
            onClass={() => setModal({ kind: 'target', target: { type: 'class' } })}
            onAttendance={() => setModal({ kind: 'attendance', date: String(markLesson).slice(0, 10), key: String(markLesson).includes('@') ? markLesson : undefined })} />
  )
  return (
    <AvatarThemeContext.Provider value={doc?.avatarTheme || 'monsters'}>
    <div className="cr cr--normal">
      {header}

      {selected.size > 0 && (
        <div className="cr-main cr-main--track cr-main--mark">
          <TrackMarkBar doc={doc} count={selected.size} lesson={markLesson}
            lessonOptions={[...new Set([...todaysLessons(doc), ...(boardLesson ? [boardLesson] : [])])].sort()}
            onLesson={setBoardLesson} onMark={(kind, x) => markTrack(kind, [...selected], x, true)} onClear={() => setSelected(new Set())} />
        </div>
      )}
      <div className="cr-subbar">
        {/* a saját avatarlista mindig elérhető; a párok/csoportok fül a mentett beosztást mutatja */}
          <div className="cr-seg" role="tablist" aria-label="View">
            <button role="tab" aria-selected={view === 'students'} className={view === 'students' ? 'is-active' : ''} onClick={() => setView('students')}>Students</button>
            <button role="tab" aria-selected={view === 'groups'} className={view === 'groups' ? 'is-active' : ''} onClick={() => setView('groups')}>{pairsSaved ? 'Pairs' : 'Groups'}</button>
          </div>
      </div>

      <main className="cr-main">
        {view === 'students' ? lanesEl : (
          <div className="cr-desks cr-units">
            {groupsToday.map((g) => {
              const allMembers = g.ids.map((id) => doc.students.find((x) => x.id === id)).filter(Boolean)
              const ids = allMembers.filter((x) => !absent(x.id)).map((x) => x.id)
              // a csoport tagjai kijelölődnek a pályán – ott jelölhetők egyszerre
              const tap = () => { if (ids.length) { setSelected(new Set(ids)); setView('students') } }
              return (
                <div key={g.id} role="button" tabIndex={0}
                  className="cr-desk cr-unit-card"
                  onClick={tap} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap() } }}>
                  <div className="cr-desk__head">
                    <b>{g.name}</b>
                    <span className="cr-spacer" />
                    {(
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
            <button className="cr-tile cr-tile--add cr-group--add" onClick={() => setModal({ kind: 'tool', id: 'groups', size: null, date: String(markLesson).slice(0, 10), fromBoard: true })}>
              <span className="cr-tile__plus"><Icon.shuffle /></span>
              <span className="cr-tile__first">{groupsToday.length ? 'Make new groups' : 'Make groups'}</span>
              {groupsToday.length > 0 && <small className="cr-muted">or keep these from last time</small>}
            </button>
            <button className="cr-tile cr-tile--add cr-group--add" onClick={() => setModal({ kind: 'group', group: null })}>
              <span className="cr-tile__plus"><Icon.plus /></span>
              <span className="cr-tile__first">New group</span>
            </button>
            {groupsToday.length > 1 && (
              <button className="cr-link cr-groups__clear" onClick={() => { if (window.confirm('Delete all groups? Students and their points stay.')) update((d) => ({ ...d, groups: [] })) }}>
                <Icon.trash />Delete all groups
              </button>
            )}
          </div>
        )}
        {/* az eredménykövető pályája a párok/csoportok alatt is mindig látszik */}
        {view === 'groups' && <div className="cr-lanes__under">{lanesEl}</div>}
      </main>

      {/* Szorgalmi feladatok: dedikált hely a diákok (avatarok) alatt */}
      <div className="cr-main">
        <ExtraTasksPanel doc={doc} cls={cls} update={update} />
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
              else redeem(id, cur.mode, pick)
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
      {(stage !== 'lesson' || toolsOpen) && <nav className={`cr-dock${stage === 'lesson' ? ' is-over' : ''}`} aria-label="Tools" onClick={() => setToolsOpen(false)}>
        {(
          <>
            <button className="cr-dockbtn" onClick={() => setStage('lesson')} title="Vision board – today’s lesson on the board: tasks as sticky notes, time, date"><Icon.board />Vision</button>
            <button className="cr-dockbtn" onClick={() => setModal({ kind: 'tool', id: 'random' })} disabled={!doc.students.length}><Icon.shuffle />Random</button>
            <button className="cr-dockbtn" onClick={() => setModal({ kind: 'games' })} title="Class games – team game, speaking time, word screen, Correct me!"><Icon.trophy />Games</button>
            <button className="cr-dockbtn" onClick={() => setModal({ kind: 'tool', id: 'dice' })} title="Dice – numbers, speaking topics, irregular verbs, unit words, question words, quiz questions"><Icon.dice />Dice</button>
            <button className="cr-dockbtn" onClick={() => setModal({ kind: 'idiom' })} title="Idiom of the day – approve the card and show it on the board"><Icon.bubbles />Idiom</button>
            <button className="cr-dockbtn" onClick={() => setModal({ kind: 'tool', id: 'lang' })} title="Classroom language – show it on the board, choose the phrases of the week"><Icon.bubbles />Phrases</button>
            <button className="cr-dockbtn" onClick={() => setDictOpen((o) => !o)} title="Instant dictionary – look up a word in English or Hungarian"><Icon.list />Dictionary</button>
            <button className="cr-dockbtn" onClick={() => setModal({ kind: 'tool', id: 'session' })}><Icon.timer />Timer & music</button>
            <button className="cr-dockbtn" onClick={() => setModal({ kind: 'tool', id: 'board' })} title="Put any text on the board, big – with an optional timer"><Icon.board />Board</button>
          </>
        )}
      </nav>}

      {/* Az óra útja: rétegek és navigáció */}
      <AnimatePresence custom={flowDir}>
        {stage === 'pick' && (
          <motion.div key="pick" className="cr-stage" custom={flowDir}
            initial={{ opacity: 0, scale: 1.12 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.18 }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
            <ClassPicker classes={classList.filter((c) => !c.archived)} currentId={cls} currentDoc={doc} dateText={new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              onAdd={() => setModal({ kind: 'addclass' })}
              onEdit={(id) => { if (id === cls) setModal({ kind: 'settings', tab: 'access' }); else { try { sessionStorage.setItem('cr-flow', JSON.stringify({ cls: id, stage: 'pick' })); sessionStorage.setItem('cr-open-settings', '1') } catch { /* */ } navigate(`/classroom/${classSlugOf(id)}`) } }}
              onPick={(id) => { if (id === cls) setStage('welcome'); else { try { sessionStorage.setItem('cr-flow', JSON.stringify({ cls: id, stage: 'welcome' })) } catch { /* */ } navigate(`/classroom/${classSlugOf(id)}`) } }} />
          </motion.div>
        )}
        {stage === 'welcome' && (
          <motion.div key="welcome" className="cr-stage" custom={flowDir}
            variants={{ enter: (d) => (d > 0 ? { opacity: 0, scale: 0.88, y: 0 } : { y: '-100%', opacity: 1, scale: 1 }), center: { opacity: 1, scale: 1, y: 0 }, exit: (d) => (d > 0 ? { y: '-100%', opacity: 1 } : { opacity: 0, scale: 0.88 }) }}
            initial="enter" animate="center" exit="exit" transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
            <Welcome label={meta.label} doc={doc} dateText={new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              lessonNo={lessonNumber(doc, nextLessonKey(doc))}
              absentOf={absent}
              onToggle={(id) => update((d) => { const day = { ...(d.attendance?.[today] || {}) }; if (day[id] === 'absent') delete day[id]; else day[id] = 'absent'; return { ...d, attendance: { ...(d.attendance || {}), [today]: day } } })} />
          </motion.div>
        )}
      </AnimatePresence>
      {fly && <PlaneFly key={fly + stage} back={fly === 'back'} onDone={() => setFly(null)} />}
      {!modal && (
        <FlowNav stage={stage} stages={STAGES} go={goFlow}
          gear={!(stage === 'lesson' && !visionEdit)} onSettings={() => setModal({ kind: 'settings' })}
          onTools={stage === 'lesson' ? () => setToolsOpen((o) => !o) : null} toolsOn={toolsOpen} />
      )}

      {/* Modálok és eszközök */}
      <AnimatePresence>
        {modal?.kind === 'target' && (
          <TargetModal cls={cls} key={`target-${modal.target.type}-${modal.target.id || ''}`} doc={archives.events.length ? { ...doc, events: [...archives.events, ...doc.events] } : doc} target={modal.target} update={update} onClose={closeModal}
            absentIds={doc.students.filter((s) => absent(s.id)).map((s) => s.id)}
            onExtraTask={(ids) => setModal({ kind: 'xedit', task: null, preselect: ids })}
            onExtraPoints={(ids) => { setModal(null); setView('students'); setSelected(new Set(ids)) }} />
        )}
        {modal?.kind === 'attendance' && (
          <AttendanceWizard key="attendance" doc={doc} date={modal.date} onClose={closeModal}
            onSave={(map) => {
              update((d) => ({ ...d, attendance: { ...d.attendance, [modal.date]: map } }))
              closeModal()
            }} />
        )}
        {modal?.kind === 'steps' && (
          <StepsRun key={`steps-${modal.item.id}`} doc={doc} item={modal.item} lessonKey={modal.key || markLesson} title={modal.title} onClose={closeModal}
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
        {/* csoportonként saját kulcs: a bezáródó szerkesztő állapota ne öröklődjön a következőre */}
        {modal?.kind === 'group' && <GroupEditor key={`group-${modal.group?.id || 'new'}`} doc={doc} group={modal.group} update={update} onClose={closeModal} />}
        {modal?.kind === 'tool' && modal.id === 'session' && (
          <SessionSetup key="session" doc={doc} update={update} onClose={closeModal}
            onStart={(s) => { setSession(s); closeModal() }} />
        )}
        {modal?.kind === 'tool' && modal.id === 'board' && !modal.mode && <BoardWriter key="board" onClose={closeModal} doc={doc} update={update} lessonKey={modal.key || (String(markLesson).includes('@') ? markLesson : null)} init={modal.init || null} itemId={modal.itemId || null} />}
        {stage === 'lesson' && <VisionBoard key="vision" doc={doc} update={update} cls={cls} lessonKey={markLesson} onClose={() => setStage('points')}
          onPickLesson={setBoardLesson} pickedOther={Boolean(boardLesson)} onEditChange={setVisionEdit}
          onOpenPlanner={(k) => setModal({ kind: 'tool', id: 'today', key: k })}
          onRunGame={({ game, key, itemId }) => setModal({ kind: 'tool', id: game.tool, mode: game.mode, saved: game.state || null, key, itemId, fix: !game.state, practice: beforeLesson(doc, key), from: 'vision' })} />}
        {modal?.kind === 'tool' && modal.id === 'dice' && <DiceTool key="dice" doc={doc} day={String(markLesson).slice(0, 10)} onClose={closeModal} />}
        {modal?.kind === 'tool' && modal.id === 'random' && (
          <RandomTool key="random" doc={doc} day={String(markLesson).slice(0, 10)} onClose={closeModal}
            onGive={(id) => { closeModal(); setView('students'); setSelected(new Set([id])) }} />
        )}
        {modal?.kind === 'tool' && modal.id === 'lang' && (
          <ClassLanguageScreen potw={doc.potw?.ids || []} onClose={closeModal}
            onToggle={(id) => update((d) => { const ids = d.potw?.ids || []; const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id].slice(-MAX_POTW); return { ...d, potw: { ids: next, at: new Date().toISOString().slice(0, 10) } } })} />
        )}
        {modal?.kind === 'tool' && modal.id !== 'lang' && <PhraseCorner key="potw" ids={doc.potw?.ids || []} />}
        {modal && <DictCorner key="dictcorner" />}
        {dictOpen && !modal && <Dictionary key="dict" onClose={() => setDictOpen(false)} />}
        {modal?.kind === 'idiom' && <IdiomSheet key="idiom" doc={doc} update={update} onClose={closeModal} />}
        {modal?.kind === 'games' && <GamesMenu key="games" onClose={closeModal} onPick={(skill) => setModal({ kind: 'skill', skill })} />}
        {modal?.kind === 'skill' && <SkillGames key={`skill-${modal.skill}`} skill={modal.skill} onClose={closeModal} onBack={() => setModal({ kind: 'games' })} onPlay={(g) => setModal({ kind: 'tool', id: g.tool, mode: g.mode, skill: modal.skill })} />}
        {modal?.kind === 'tool' && GAME_TOOLS.includes(modal.id) && (
          <GameSave key={`save-${modal.id}-${modal.mode || ''}-${modal.itemId || ''}`} doc={doc} update={update} lessonKey={modal.key || (String(markLesson).includes('@') ? markLesson : null)}
            itemId={modal.itemId || null} saved={modal.saved || null} fix={Boolean(modal.fix)} practice={Boolean(modal.practice)} tool={modal.id} mode={modal.mode} label={(m) => gameLabel(modal.id, m)}
            onBack={() => setModal(modal.from === 'vision' ? null : { kind: 'skill', skill: modal.skill || gameSkill(modal.id, modal.mode) })} backLabel={modal.from === 'vision' ? 'Vision board' : skillLabel(modal.skill || gameSkill(modal.id, modal.mode))}>
          <GameEnv.Provider value={{ doc, update: modal.practice ? () => {} : update, lesson: markLesson }}>
          {modal?.kind === 'tool' && modal.id === 'words' && <WordScreenTool key={`words-${modal.mode}`} initialMode={modal.mode} doc={doc} day={String(markLesson).slice(0, 10)} onClose={closeModal} onWin={gameWin} />}
          {modal?.kind === 'tool' && modal.id === 'board' && <BoardGameTool key={`board-${modal.mode}`} mode={modal.mode} doc={doc} day={String(markLesson).slice(0, 10)} onClose={closeModal} onWin={gameWin} />}
          {modal?.kind === 'tool' && modal.id === 'quick' && <QuickTool key={`quick-${modal.mode}`} mode={modal.mode} doc={doc} day={String(markLesson).slice(0, 10)} onClose={closeModal} onWin={gameWin} />}
          {modal?.kind === 'tool' && modal.id === 'act' && <ActItOut doc={doc} day={String(markLesson).slice(0, 10)} onClose={closeModal} onWin={gameWin} />}
          {modal?.kind === 'tool' && modal.id === 'text' && <TextGameTool key={`text-${modal.mode}`} mode={modal.mode} doc={doc} day={String(markLesson).slice(0, 10)} onClose={closeModal} onWin={gameWin} />}
          {modal?.kind === 'tool' && modal.id === 'correct' && <CorrectMeTool key="correct" doc={doc} day={String(markLesson).slice(0, 10)} onClose={closeModal} onWin={gameWin} />}
          {modal?.kind === 'tool' && modal.id === 'speak' && <SpeakingTool key={`speak-${modal.mode}`} initialMode={modal.mode} doc={doc} day={String(markLesson).slice(0, 10)} onClose={closeModal} braveDone={(doc.students || []).filter((x) => trackFor(trackMap, x.id).history.some((h) => h.kind === 'game' && h.l === markLesson && String(h.why || '').startsWith('Be brave'))).map((x) => x.id)} onWin={gameWin} />}
          {modal?.kind === 'tool' && modal.id === 'game' && (
            <TeamGameTool key="game" doc={doc} day={String(markLesson).slice(0, 10)} onClose={closeModal}
              onWin={gameWin} />
          )}
          </GameEnv.Provider>
          </GameSave>
        )}
        {modal?.kind === 'tool' && modal.id === 'groups' && <GroupMakerTool key="groups" doc={doc} update={update} initialSize={modal.size || null} date={modal.date} lessonKey={modal.key || (String(markLesson).startsWith(modal.date || '~') ? markLesson : null)}
          onClose={closeModal} />}
        {modal?.kind === 'tool' && modal.id === 'today' && <PlanEditor key="today" doc={doc} update={update} cls={cls} initialKey={modal.key} initialOpen={modal.open || null} onClose={closeModal} onOpenSettings={() => setModal({ kind: 'settings' })} />}
        {modal?.kind === 'settings' && <ClassSettings key="settings" doc={doc} update={update} onClose={closeModal} className={meta.label} cls={cls} onReload={reload} meta={meta} onClassesChanged={refreshClasses} initialTab={modal.tab || 'calendar'} />}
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

    </div>
    </AvatarThemeContext.Provider>
  )
}
