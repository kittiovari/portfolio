import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Avatar, { ClassAvatar, AvatarThemeContext } from './Avatar.jsx'
import { Sheet, Icon } from './ui.jsx'
import { AvatarEditor } from './StudentModal.jsx'
import { sortStudents, fullName, lessonLabel, nameOf, tagOf, pickName } from './model.js'
import { PlanTimeline, Resource, useTrackNav, TrackArrows } from './plan.jsx'
import { RichText } from './richtext.jsx'
import { StudentQuizletCard, StudentTestsCard } from './quizletui.jsx'
import { Art } from './art.jsx'
import { ReportPanel } from './report.jsx'
import SeasonScene from './SeasonScene.jsx'
import { ExtraTaskSheet, taskIdOf, XtChips, CurrentTag } from './extratask.jsx'
import { ArchiveIcon } from './bank.jsx'
import { Footprint } from './passport.jsx'
import { LevelCard } from './progress.jsx'
import { Passport } from './passport.jsx'
import { PrivilegeShop } from './privmenu.jsx'
import { StudentMessages, unreadFromTeacher } from './inbox.jsx'
import { levelIndex, positiveTotal } from './levels.js'
import { ErrorState } from './ErrorState.jsx'
import { TrophyIcon } from './podium.jsx'
import { MyJourney, MyCollection } from './mytrack.jsx'
import { themeOf as trackTheme } from './track.js'
import TrackBoard, { TrackStrip } from './trackboard.jsx'
import './Classroom.css'

/*
  Az osztályoldal (diákok) – ugyanaz, mint a tanári Osztályterem, csak olvasható.
  A közös jelszóval: a tanév óratervei, csoportok, padtársak és a pozitív pontok.
  A saját, teljes riport (fejlesztendők, E-Kréta-számlálók) csak a személyes
  kóddal nyílik meg, és csak az adott diáké.
*/
const codeKey = (cls) => `kp-code-${cls}`
const ssGet = (k) => { try { return sessionStorage.getItem(k) } catch { return null } }
const ssSet = (k, v) => { try { if (v) sessionStorage.setItem(k, v); else sessionStorage.removeItem(k) } catch { /* */ } }

async function fetchMe(cls, code, id) {
  const res = await fetch(`/api/studentview/${cls}`, {
    method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, id }),
  })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(body.error || res.status), { body, status: res.status })
  return body
}

export default function ClassBoard({ cls }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)
  const [open, setOpen] = useState(null) // { ids, title, student?, isClass? }
  const [lessonKey, setLessonKey] = useState(null)
  const [me, setMe] = useState(null)
  const [editing, setEditing] = useState(null) // a saját avatar szerkesztés alatt
  const [saveMsg, setSaveMsg] = useState('')
  const [asking, setAsking] = useState(null) // annak a diáknak az adatai, akinek a kódját kérjük
  const [task, setTask] = useState(null) // a megnyitott szorgalmi feladat { item, taskId }
  const [who, setWho] = useState(null) // „Ki vagy?” – a beadás előtt a saját avatar kiválasztása
  const [meTab, setMeTab] = useState('report') // a saját lap fülei: report | passport | privileges
  const [archiveOpen, setArchiveOpen] = useState(false) // „Extra work archive” ablak
  const [trackOpen, setTrackOpen] = useState(false) // a teljes pálya (metró / futás)
  const closeTrack = useCallback(() => setTrackOpen(false), [])

  const [tick, setTick] = useState(0) // „Try again” → újratöltés
  useEffect(() => {
    let alive = true
    // átmeneti hibánál csendben még kétszer újrapróbálja, csak utána mutatja a hibaképernyőt
    const load = async (tries = 2) => {
      if (document.hidden) return
      try {
        const res = await fetch(`/api/classview/${cls}`, { credentials: 'same-origin', cache: 'no-store' })
        if (res.status === 401) { if (alive) setError('locked'); return }
        if (!res.ok) throw new Error(res.status)
        const d = await res.json()
        if (alive) { setData(d); setError(false) }
      } catch {
        if (!alive) return
        if (tries > 0) { setTimeout(() => alive && load(tries - 1), tries === 2 ? 800 : 2500); return }
        setError('error')
      }
    }
    load()
    const id = setInterval(load, 60000)
    document.addEventListener('visibilitychange', load)
    return () => { alive = false; clearInterval(id); document.removeEventListener('visibilitychange', load) }
  }, [cls, tick])

  // a böngészőfülön megjegyzett kóddal (csak erre a munkamenetre) újra betölti a saját riportot
  useEffect(() => {
    setMe(null)
    const code = ssGet(codeKey(cls))
    if (code) fetchMe(cls, code).then(setMe).catch(() => ssSet(codeKey(cls), null))
  }, [cls])


  // a riportok „doc”-ja: nyilvános (csak pozitív) és saját (minden adatom)
  const publicDoc = useMemo(() => data && ({
    students: [], events: data.events,
    skills: { positive: (data.skills || []).filter((k) => k.value > 0), negative: (data.skills || []).filter((k) => k.value < 0) },
    calendar: data.calendar || {}, units: data.units || [], shortDays: data.shortDays || [], resets: {},
    trackTheme: data.trackTheme || null, trackFrom: data.trackFrom ?? undefined,
  }), [data])
  const myDoc = useMemo(() => publicDoc && me && ({
    ...publicDoc, students: data.students.filter((s) => s.id === me.id), events: me.events, resets: { [me.id]: me.resets || {} },
  }), [publicDoc, me, data])

  if (!data) return error ? <ErrorState kind={error === 'locked' ? 'locked' : 'error'} onRetry={() => { setError(false); setTick((n) => n + 1) }} loginHref={`/nyelvoktatas/${cls}`} /> : <div className="cr-skeleton" />

  const students = sortStudents(data.students)
  // diák avatarja: a saját kódjával nyílik a saját riportja
  const openStudent = (s) => (me?.id === s.id ? setOpen({ ids: [s.id], title: fullName(s), student: s }) : setAsking(s))
  const meStudent = me && data.students.find((s) => s.id === me.id)
  const lessons = data.lessons || []
  // csak a már elkezdődött órák választhatók; a jövőbeliek (upcoming) csak a házi határidejéhez kellenek
  const heldLessons = lessons.filter((l) => !l.upcoming)
  const key = lessonKey || data.planKey || heldLessons[heldLessons.length - 1]?.key
  const lesson = lessons.find((l) => l.key === key)
  // a legutóbbi (ma vagy korábban kiadott) házi és a határideje (a következő óra)
  const isHw = (it) => it.role === 'homework' || (!it.role && it.tags?.includes('homework'))
  // a kiválasztott órán kiadott házi (határidő: a következő óra); a dátumválasztóval együtt vált
  const homework = (() => {
    const given = lesson && lesson.items.some((it) => isHw(it) && (it.aim || it.activity || it.resources?.length)) ? lesson : null
    if (!given) return null
    const due = lessons.find((l) => l.key > given.key)?.key || null
    return { items: given.items.filter((it) => isHw(it) && (it.aim || it.activity || it.resources?.length)), due }
  })()
  // a saját avatar mentése a személyes kóddal (a szerver ellenőrzi)
  const saveAvatar = async () => {
    setSaveMsg('')
    try {
      const res = await fetch(`/api/studentview/${cls}`, {
        method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: ssGet(codeKey(cls)), id: me.id, avatar: editing }),
      })
      if (res.status === 403) { setSaveMsg('Some of these items unlock at a higher level.'); return }
      if (!res.ok) throw new Error(res.status)
      const { avatar } = await res.json()
      setData((d) => ({ ...d, students: d.students.map((x) => (x.id === me.id ? { ...x, avatar } : x)) }))
      setEditing(null)
    } catch { setSaveMsg('Could not save – please try again (or type your code again).') }
  }
  // az összes nyitott szorgalmi (órától függetlenül): az óratervek szorgalmijai + az önállóak;
  // a lejártakat a szerver már ki sem küldi. Legújabb elöl.
  // Nincs határidő: a tanár aktualitás-jelölése dönt. Az aktuálisak a főoldalon, a többi az „Extra work archive”-ban
  // van, ahol bármikor megnyithatók és kitölthetők.
  const allExtras = [
    ...lessons.flatMap((l) => l.items.filter((it) => it.role === 'extra' && it.task)
      .map((it) => ({ item: it, taskId: taskIdOf(l.key, it.id), setOn: l.date }))),
    ...(data.extraTasks || []).filter((e) => e.task)
      .map((e) => ({ item: e, taskId: taskIdOf('x', e.id), setOn: new Date(e.at || 0).toISOString().slice(0, 10) })),
  ].sort((a, b) => (a.setOn < b.setOn ? 1 : -1))
  const openExtras = allExtras.filter((x) => x.item.task.current !== false)
  const archivedExtras = allExtras.filter((x) => x.item.task.current === false)
  // szorgalmi beadás: ha még nincs megnyitva a saját riport, előbb a saját avatar + kód
  const openTask = (t) => {
    if (me) setTask(t)
    else setWho(t)
  }
  const signOut = () => { ssSet(codeKey(cls), null); setMe(null) }
  // a legújabb, még be nem adott szorgalmi – az útlevél „Now exploring” kártyájához
  // csak neki kiosztott szorgalmik – a saját (kódos) lapján, az „Extra tasks” fülön
  const myExtras = (me?.extraTasks || []).filter((e) => e.task)
    .map((e) => ({ item: e, taskId: taskIdOf('x', e.id), setOn: new Date(e.at || 0).toISOString().slice(0, 10) }))
    .sort((a, b) => (a.setOn < b.setOn ? 1 : -1))
  const notDone = (t) => !me?.subs?.[t.taskId] || me.subs[t.taskId].draft
  const myOpen = myExtras.filter(notDone).length
  const nextTask = myExtras.filter((t) => t.item.task.current !== false).find(notDone) || openExtras.find(notDone) || null
  const openMine = (tab) => { if (!meStudent) return; setMeTab(tab); setOpen({ ids: [meStudent.id], title: fullName(meStudent), student: meStudent }) }

  return (
    <AvatarThemeContext.Provider value={data.avatarTheme || 'monsters'}>
    <div className="cr cr-board">
      {heldLessons.length > 0 && (
      <label className="cr-board__pick">
        <span className="sr-only">Lesson</span>
        <select value={key} onChange={(e) => setLessonKey(e.target.value)}>
          {heldLessons.map((l) => <option key={l.key} value={l.key}>{lessonLabel(l.key, { weekday: 'short', day: 'numeric', month: 'short' }, publicDoc)}{l.key === data.planKey ? (data.isToday ? ' · today' : ' · latest') : ''}</option>)}
        </select>
      </label>
      )}
      {homework && (
        <div className="cr-board__info cr-board__info--hw">
          <div className="cr-board__card cr-hwcard">
            <h3><Art name="homework" className="cr-art cr-art--lg" />Next homework{homework.due ? <small>due {lessonLabel(homework.due, { weekday: 'long', day: 'numeric', month: 'long' }, publicDoc)}</small> : null}</h3>
            {homework.items.map((h, k) => (
              <div key={h.id} className="cr-hwcard__item">
                {(h.aim || homework.items.length > 1) && <b>{homework.items.length > 1 && <span className="cr-hwcard__no">{k + 1}.</span>}{h.aim}</b>}
                {h.activity && <RichText text={h.activity} />}
                {h.resources?.length > 0 && <div className="cr-tcard__res">{h.resources.map((r) => <Resource key={r.id} r={r} cls={cls} />)}</div>}
              </div>
            ))}
          </div>
        </div>
      )}
      {/* szorgalmik közvetlenül a házi alatt: az aktuálisak elöl, a régebbiek az archívumban;
          széles képernyőn egy sorban a dolgozatokkal és a Quizlettel */}
      <div className="cr-hwrow">
      {allExtras.length > 0 && (
        <div className="cr-timeline cr-extras">
          {/* nincs blokkcím; az archívum gombja csak akkor jelenik meg, ha van archivált szorgalmi */}
          {archivedExtras.length > 0 && (
            <div className="cr-timeline__head cr-extras__head">
              <span className="cr-spacer" />
              <button type="button" className="cr-btn cr-btn--sm" onClick={() => setArchiveOpen(true)} title="Older extra tasks – you can still open and hand them in"><ArchiveIcon className="cr-bankicon cr-bankicon--sm" />Extra work archive ({archivedExtras.length})</button>
            </div>
          )}
          {openExtras.length > 0
            ? <ExtraCards extras={openExtras} me={me} cls={cls} openTask={openTask} />
            : <p className="cr-muted">No current extra task right now – older ones are in the archive.</p>}
        </div>
      )}
      {/* fontos dátumok (dolgozatok) és a Quizlet – a felelős neve, a legújabb szókészlet */}
      {(data.quizlet || data.tests?.length > 0 || data.vocabQuiz) && (
        <div className="cr-board__info cr-board__info--hw cr-board__info--qt">
          <StudentTestsCard data={data} />
          <StudentQuizletCard data={data} />
        </div>
      )}
      </div>
      {archiveOpen && (
        <Sheet title="Extra work archive" onClose={() => setArchiveOpen(false)} wide className="cr-xarchive">
          <p className="cr-hint">Older extra tasks. You can open and hand them in any time during the year.</p>
          <ul className="cr-xgrid">
            {archivedExtras.map((x, n) => <XCard key={x.taskId} x={x} n={n} me={me} cls={cls} openTask={(t) => { setArchiveOpen(false); openTask(t) }} />)}
          </ul>
        </Sheet>
      )}
      {lesson && (
        <div className="cr-board__lesson">
          <PlanTimeline
            plan={lesson}
            cls={cls}
            heading={`${lessonLabel(lesson.key, { weekday: 'long', day: 'numeric', month: 'long' }, publicDoc)}`}
            startTime={lesson.time}
          />
        </div>
      )}

      {meStudent && (
        <div className="cr-subbar">
          <span className="cr-mebar"><span className="cr-muted">Signed in as <b>{nameOf(meStudent)}</b></span>
            {myExtras.length > 0 && <button className="cr-btn cr-btn--sm cr-mebar__tasks" onClick={() => openMine('tasks')}><Art name="extra_hw" className="cr-art cr-art--xs" />{myOpen ? `${myOpen} extra task${myOpen === 1 ? '' : 's'} for you` : 'My extra tasks'}</button>}
            <button className="cr-link" onClick={signOut}>Sign out</button></span>
        </div>
      )}

      <div className="cr-main">
        {data.track && <TrackStrip doc={{ ...publicDoc, students: data.students }} cls={cls} pub={data.track} onOpen={() => setTrackOpen(true)} />}
        {!data.track && data.podium?.places?.length > 0 && <StudentPodium podium={data.podium} students={data.students} doc={publicDoc} />}
        {!students.length ? (
          <p className="cr-hint cr-hint--center">Your class will appear here soon.</p>
        ) : (
          <div className="cr-grid">
            {students.map((s) => (
              <button key={s.id} className={`cr-tile ${me?.id === s.id ? 'is-me' : ''}`} onClick={() => openStudent(s)} aria-label={`${nameOf(s)} – open with personal code`}>
                <span className="cr-tile__art"><Avatar a={s.avatar} /></span>
                <span className="cr-tile__last">{s.last || ' '}</span>
                <span className="cr-tile__first">{nameOf(s)}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {trackOpen && data.track && <TrackBoard doc={{ ...publicDoc, students: data.students }} cls={cls} pub={data.track} label={data.label || ''} onClose={closeTrack} />}

      {/* évszakos tájkép a lap alján – ugyanaz, mint a tanári oldalon */}
      <SeasonScene />

      {/* a diákoldalon a lapok azonnal záródnak (kilépő animáció nélkül) */}
      <>
        {open && me && open.student?.id === me.id && (() => {
          const mine = true
          const doc = mine ? myDoc : publicDoc
          const trackOn = Number.isFinite(data.trackFrom) || data.trackLive === true
          const myAvatar = data.students.find((x) => x.id === me.id)?.avatar
          const sum = open.ids.reduce((a, id) => a + doc.events.filter((e) => e.s === id).reduce((x, e) => x + e.v, 0), 0)
          return (
            <Sheet key="rep" onClose={() => { setOpen(null); setEditing(null) }} wide className="cr-target cr-readonly">
              <header className="cr-target__head">
                <span className="cr-target__avatar">
                  {open.student ? <Avatar a={(mine && data.students.find((x) => x.id === me.id)?.avatar) || open.student.avatar} /> : <ClassAvatar />}
                  {mine && !editing && (
                    <button type="button" className="cr-avatar-edit" onClick={() => setEditing(data.students.find((x) => x.id === me.id)?.avatar || {})} aria-label="Edit my avatar" title="Edit my avatar"><Icon.pencil /></button>
                  )}
                </span>
                <h2>{open.title}</h2>
                {!trackOn && <span className={`cr-chip ${sum < 0 ? 'cr-chip--neg' : ''}`}><b>{sum}</b> point{Math.abs(sum) === 1 ? '' : 's'}</span>}
              </header>
              <div className="cr-target__content">
                {mine && editing ? (
                  <div className="cr-form">
                    <AvatarEditor value={editing} onChange={setEditing} level={levelIndex(positiveTotal(me.events))} current={data.students.find((x) => x.id === me.id)?.avatar || null} />
                    <p className="cr-muted">Gold star: a reward you have unlocked. Lock: unlocks at a higher level.</p>
                    {saveMsg && <p className="cr-codeform__err" role="alert">{saveMsg}</p>}
                    <div className="cr-form__actions">
                      <button className="cr-btn" onClick={() => { setEditing(null); setSaveMsg('') }}>Cancel</button>
                      <span className="cr-spacer" />
                      <button className="cr-btn cr-btn--primary" onClick={saveAvatar}>Save my avatar</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="cr-seg cr-seg--mine" role="tablist" aria-label="My page">
                      {[['report', trackOn ? 'My journey' : 'Report'], ['passport', trackOn && trackTheme(publicDoc, cls) === 'run' ? 'Medals' : 'Passport'], ...(myExtras.length ? [['tasks', 'Extra tasks']] : []), ['privileges', 'Privileges'], ['messages', 'Messages']].map(([id, label]) => (
                        <button key={id} role="tab" aria-selected={meTab === id} className={meTab === id ? 'is-active' : ''} onClick={() => setMeTab(id)}>{label}
                          {id === 'messages' && unreadFromTeacher(me.msgs) > 0 && meTab !== 'messages' ? <i className="cr-tabdot" aria-label="New reply" /> : null}
                          {id === 'tasks' && myOpen > 0 && meTab !== 'tasks' ? <i className="cr-tabdot" aria-label="Not handed in yet" /> : null}
                        </button>
                      ))}
                    </div>
                    {trackOn && meTab === 'report' && <MyJourney doc={doc} cls={cls} sid={me.id} avatar={myAvatar} own={me.track || null} />}
                    {!trackOn && !['privileges', 'messages', 'tasks'].includes(meTab) && <LevelCard events={me.events} own avatar={data.students.find((x) => x.id === me.id)?.avatar} />}
                    {meTab === 'tasks' && myExtras.length > 0
                      ? (
                        <div className="cr-mytasks">
                          <p className="cr-hint">Extra tasks your teacher set just for you. Only you can see them – open one and hand it in here.</p>
                          <ul className="cr-xgrid">
                            {myExtras.map((x, n) => <XCard key={x.taskId} x={x} n={n} me={me} cls={cls} openTask={openTask} />)}
                          </ul>
                        </div>
                      )
                      : meTab === 'messages'
                      ? <StudentMessages cls={cls} code={ssGet(codeKey(cls))} me={me} onChange={(patch) => setMe((m) => ({ ...m, ...patch }))} />
                      : meTab === 'privileges'
                      ? <PrivilegeShop cls={cls} code={ssGet(codeKey(cls))} me={me} privileges={data.privileges || []} onChange={(patch) => setMe((m) => ({ ...m, ...patch }))} />
                      : meTab === 'passport' && trackOn
                      ? <MyCollection doc={doc} cls={cls} sid={me.id} avatar={myAvatar} own={me.track || null} />
                      : meTab === 'passport'
                      ? <Passport events={me.events} name={fullName(data.students.find((x) => x.id === me.id) || open.student)} classLabel={data.label || ''} own nextTask={nextTask && { title: nextTask.item.aim || 'Extra task', onOpen: () => setTask(nextTask) }} />
                      : trackOn ? null
                      : <ReportPanel doc={doc} update={null} ids={open.ids} isClass={false} studentId={mine ? me.id : null} publicView={!mine} />}
                  </>
                )}
              </div>
            </Sheet>
          )
        })()}
        {asking && <CodeSheet key={`code-${asking.id}`} cls={cls} student={asking} onClose={() => { setAsking(null); setWho(null) }} onOk={(d, code) => {
          ssSet(codeKey(cls), code); setMe(d); const s = asking; setAsking(null)
          // ha a szorgalmi beadás miatt kértük a kódot, a feladat nyílik meg
          if (who) { setTask(who); setWho(null) } else setOpen({ ids: [s.id], title: fullName(s), student: s })
        }} />}
        {who && !asking && (
          <Sheet key="who" title="Who are you?" onClose={() => setWho(null)}>
            <p className="cr-muted">Tap your own avatar, then type your personal code.</p>
            <div className="cr-grid cr-grid--pick">
              {students.map((s) => (
                <button key={s.id} className="cr-tile" onClick={() => setAsking(s)}>
                  <span className="cr-tile__art"><Avatar a={s.avatar} /></span>
                  <span className="cr-tile__first">{nameOf(s)}</span>
                </button>
              ))}
            </div>
          </Sheet>
        )}
        {task && me && (
          <ExtraTaskSheet key={`task-${task.taskId}`} cls={cls} code={ssGet(codeKey(cls))} me={me} item={task.item} taskId={task.taskId} sub={me.subs?.[task.taskId]}
            onClose={() => setTask(null)}
            onSaved={(sub, events) => setMe((m) => ({
              ...m, subs: { ...(m.subs || {}), [task.taskId]: sub },
              ...(events ? { events: [...m.events.filter((e) => e.src !== 'x' || e.redeem), ...events.filter((e) => !e.redeem)] } : {}),
            }))} />
        )}
      </>
    </div>
    </AvatarThemeContext.Provider>
  )
}

function CodeSheet({ cls, student, onClose, onOk }) {
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setMsg('')
    try {
      onOk(await fetchMe(cls, code, student.id), code)
    } catch (err) {
      setMsg(err.status === 429 ? `Too many tries. Wait ${Math.ceil((err.body?.retryAfter || 900) / 60)} minutes.`
        : err.status === 401 ? `Wrong code.${err.body?.remaining != null ? ` ${err.body.remaining} tries left.` : ''}` : 'Something went wrong. Try again.')
    } finally { setBusy(false) }
  }
  return (
    <Sheet title={nameOf(student)} onClose={onClose}>
      <form className="cr-form cr-codeform" onSubmit={submit}>
        <div className="cr-codeform__who"><Avatar a={student.avatar} /></div>
        <p className="cr-muted">Is this you? Type your personal code from your teacher to see your own report. Nobody else can see it.</p>
        <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} autoFocus autoComplete="off" autoCapitalize="characters" spellCheck="false" maxLength={12} aria-label="Personal code" placeholder="ABC123" />
        {msg && <p className="cr-codeform__err" role="alert">{msg}</p>}
        <div className="cr-form__actions"><span className="cr-spacer" /><button className="cr-btn cr-btn--primary" type="submit" disabled={busy || code.trim().length < 6}>Open</button></div>
      </form>
    </Sheet>
  )
}


// Egy szorgalmi kártya – ugyanaz a kártya-felépítés, mint az óra idővonalán (főoldali sáv és archívum is ezt használja)
const EXTRA_COLOR = '#8A6BBE'
function XCard({ x: { item: h, taskId }, n, me, cls, openTask }) {
  const mine = me?.subs?.[taskId] && !me.subs[taskId].draft ? me.subs[taskId] : null // a még le nem adott fotós piszkozat nem számít beadásnak
  const photo = h.task?.kinds?.length === 0
  const steps = Math.max(1, Number(h.task?.steps) || 1)
  const skills = (h.task?.skills || []).map(tagOf).filter(Boolean)
  return (
    <li className={`cr-tcard cr-xcard ${mine ? 'is-done' : ''}`} style={{ '--tg': EXTRA_COLOR }}>
      <span className="cr-tcard__badge"><Art name="extra_hw" className="cr-art" /></span>
      <span className="cr-tcard__kind cr-xcard__kind">
        Extra {n + 1}
        <span className="cr-feet" role="img" aria-label={`${steps} step${steps === 1 ? '' : 's'} on your passport journey`} title={`Worth ${steps} step${steps === 1 ? '' : 's'} in your passport`}>
          {Array.from({ length: steps }, (_, k) => <Footprint key={k} on right={k % 2 === 1} />)}
        </span>
        {h.task?.current === false ? ' · archive' : ''}{mine ? ' · handed in ✓' : ''}
      </span>
      {(skills.length > 0 || h.task?.topic || h.task?.current !== false) && (
        <span className="cr-tcard__skills">
          {h.task?.current !== false && <CurrentTag current />}
          {skills.map((t) => <span key={t.id} className="cr-tag" style={{ '--tg': t.color }}>{t.label.replace(/ practice$/, '')}</span>)}
          {h.task?.topic && <span className="cr-tag cr-tag--topic" title="Topic">{h.task.topic}</span>}
        </span>
      )}
      <b className="cr-tcard__title">{h.aim || 'Extra task'}</b>
      {h.activity && <RichText text={h.activity} className="cr-tcard__note cr-xcard__note" />}
      {/* a csatolmányok a feladat ablakában nyílnak meg – a kártyán csak egy kis jelzés (alacsony kártya) */}
      <div className="cr-xcard__action">
        {h.resources?.length > 0 && (
          <button type="button" className="cr-xcard__files" onClick={() => openTask({ item: h, taskId })} title="Open the task to see the attachments">
            <Art name="clip" className="cr-art cr-art--xs" />{h.resources.length} file{h.resources.length === 1 ? '' : 's'}
          </button>
        )}
        <button className="cr-btn cr-btn--primary cr-btn--sm" onClick={() => openTask({ item: h, taskId })}>
          {photo ? (mine ? 'My work' : 'Hand in') : (mine ? 'My answers' : 'Answer')}
        </button>
      </div>
    </li>
  )
}

// Szorgalmi feladatok: külön-külön kártyán, egy sorban, jobbra-balra léptethetően (min. 3 fér el egymás mellett)
function ExtraCards({ extras, me, cls, openTask }) {
  const ref = useRef(null)
  const nav = useTrackNav(ref)
  return (
    <div className="cr-trackwrap">
      <TrackArrows nav={nav} />
      <ol className="cr-timeline__track" ref={ref}>
        {extras.map((x, n) => <XCard key={x.taskId} x={x} n={n} me={me} cls={cls} openTask={openTask} />)}
      </ol>
    </div>
  )
}

// ── A legutóbbi óra dobogósai (az avatarok fölött): 2. – 1. – 3. sorrendben, pontszám nélkül ──
const PODIUM_MEDAL = { 1: '#F2C14E', 2: '#C9CED6', 3: '#D98A4A' }
function StudentPodium({ podium, students, doc }) {
  const byId = Object.fromEntries(students.map((s) => [s.id, s]))
  const order = [2, 1, 3].map((p) => podium.places.find((x) => x.place === p)).filter(Boolean)
  return (
    <section className="cr-spodium" aria-label="Top of the last lesson">
      <h3 className="cr-spodium__h"><TrophyIcon className="cr-spodium__icon" />Top of the last lesson
        <small>{lessonLabel(podium.day, { weekday: 'long', day: 'numeric', month: 'long' }, doc)}</small></h3>
      <div className="cr-spodium__stage">
        {order.map((pl) => (
          <div key={pl.place} className={`cr-spodium__col is-p${pl.place}`}>
            <div className="cr-spodium__who">
              {pl.ids.map((id) => byId[id]).filter(Boolean).map((s) => (
                <span key={s.id} className="cr-spodium__one"><span className="cr-spodium__face"><Avatar a={s.avatar} /></span><b>{pickName(s, students)}</b></span>
              ))}
            </div>
            <div className="cr-spodium__block"><span className="cr-spodium__medal" style={{ background: PODIUM_MEDAL[pl.place] }}>{pl.place}</span></div>
          </div>
        ))}
      </div>
    </section>
  )
}
