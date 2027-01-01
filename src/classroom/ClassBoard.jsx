import { useEffect, useMemo, useState } from 'react'
import Avatar, { AvatarThemeContext } from './Avatar.jsx'
import { Sheet, Icon } from './ui.jsx'
import { AvatarEditor } from './StudentModal.jsx'
import { sortStudents, lessonLabel, nameOf, tagOf } from './model.js'
import { PlanTimeline, Resource, XT_AREAS } from './plan.jsx'
import { RichText } from './richtext.jsx'
import { StudentTestsCard, StudentQuizletCard } from './quizletui.jsx'
import { testKindLabel, unitOn } from './quizlet.js'
import { Art } from './art.jsx'
import SeasonScene from './SeasonScene.jsx'
import { ExtraTaskView, taskIdOf } from './extratask.jsx'
import { levelIndex, positiveTotal } from './levels.js'
import { ErrorState } from './ErrorState.jsx'
import { MyJourney, MyCollection } from './mytrack.jsx'
import { themeOf as trackTheme, emptyTrack } from './track.js'
import TrackRules from './trackrules.jsx'
import { UnitBar } from './unitbar.jsx'
import { ClassLanguageSheet, PhraseWeek } from './classlangui.jsx'
import { UpNext, NearRace, LessonLog, TestResults, FreeHwIcon, skillSummary } from './studenthome.jsx'
import { LearnRow } from './learn.jsx'
import { skillOf } from './results.js'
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

export default function ClassBoard({ cls, onSignedIn }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)
  const [lessonKey, setLessonKey] = useState(null)
  const [me, setMe] = useState(null)
  // belépve a „Hi, …!” a fő cím, az osztálynév fölötte kisebben (az oldal fejléce ehhez igazodik)
  useEffect(() => { onSignedIn?.(Boolean(me)) }, [Boolean(me)]) // eslint-disable-line react-hooks/exhaustive-deps
  const [restoring, setRestoring] = useState(() => Boolean(ssGet(codeKey(cls))))
  const [editing, setEditing] = useState(null) // a saját avatar szerkesztés alatt
  const [saveMsg, setSaveMsg] = useState('')
  const [asking, setAsking] = useState(null) // annak a diáknak az adatai, akinek a kódját kérjük
  const [task, setTask] = useState(null) // a megnyitott szorgalmi feladat { item, taskId }
  const [sheet, setSheet] = useState(null) // az „Up next” sáv egy elemének részletei: hw | lesson | tests | quizlet | extras | free
  const [meTab, setMeTab] = useState(null) // alul: passport | tasks
  const [rules, setRules] = useState(false)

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

  // a böngészőfülön megjegyzett kóddal (csak erre a munkamenetre) újra betölti a saját oldalt
  useEffect(() => {
    setMe(null)
    const code = ssGet(codeKey(cls))
    if (!code) { setRestoring(false); return }
    setRestoring(true)
    fetchMe(cls, code).then(setMe).catch(() => ssSet(codeKey(cls), null)).finally(() => setRestoring(false))
  }, [cls])

  const publicDoc = useMemo(() => data && ({
    students: [], events: data.events,
    skills: { positive: (data.skills || []).filter((k) => k.value > 0), negative: (data.skills || []).filter((k) => k.value < 0) },
    calendar: data.calendar || {}, units: data.units || [], shortDays: data.shortDays || [], resets: {},
    trackTheme: data.trackTheme || null, trackFrom: data.trackFrom ?? undefined,
  }), [data])
  const myDoc = useMemo(() => publicDoc && me && ({
    ...publicDoc, students: data.students.filter((s) => s.id === me.id), events: me.events, resets: { [me.id]: me.resets || {} },
  }), [publicDoc, me, data])

  if (!data || restoring) return error ? <ErrorState kind={error === 'locked' ? 'locked' : 'error'} onRetry={() => { setError(false); setTick((n) => n + 1) }} loginHref={`/nyelvoktatas/${cls}`} /> : <div className="cr-skeleton" />

  const students = sortStudents(data.students)
  const meStudent = me && data.students.find((s) => s.id === me.id)
  const lessons = data.lessons || []
  // csak a már elkezdődött órák választhatók; a jövőbeliek (upcoming) csak a házi határidejéhez kellenek
  const heldLessons = lessons.filter((l) => !l.upcoming)
  const latestKey = data.planKey || heldLessons[heldLessons.length - 1]?.key
  const key = lessonKey || latestKey
  const lesson = lessons.find((l) => l.key === key)
  const latest = lessons.find((l) => l.key === latestKey)
  const isHw = (it) => it.role === 'homework' || (!it.role && it.tags?.includes('homework'))
  const hwOf = (l) => (l ? l.items.filter((it) => isHw(it) && (it.aim || it.activity || it.resources?.length)) : [])
  // a legutóbbi órán kiadott házi (határidő: a következő óra)
  const homework = (() => {
    const items = hwOf(latest)
    if (!items.length) return null
    return { items, due: lessons.find((l) => l.key > latest.key)?.key || null }
  })()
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
      setMe((m) => ({ ...m, avatar }))
      setEditing(null)
    } catch { setSaveMsg('Could not save – please try again (or type your code again).') }
  }
  // szorgalmik: az óratervekéi + az önállóak (közös) és a csak neki kiírtak; az aktuálisak elöl
  const allExtras = [
    ...lessons.flatMap((l) => l.items.filter((it) => it.role === 'extra' && it.task)
      .map((it) => ({ item: it, taskId: taskIdOf(l.key, it.id), setOn: l.date }))),
    ...(data.extraTasks || []).filter((e) => e.task)
      .map((e) => ({ item: e, taskId: taskIdOf('x', e.id), setOn: new Date(e.at || 0).toISOString().slice(0, 10) })),
  ].sort((a, b) => (a.setOn < b.setOn ? 1 : -1))
  // szorgalmi-bank: a mostani unit feladatai készségterületenként; a korábbi unitoké külön
  const todayKey = new Date().toISOString().slice(0, 10)
  const curUnit = publicDoc ? unitOn(publicDoc, todayKey) : null
  const unitOfX = (x) => (x.item.unit && (publicDoc?.units || []).some((u) => u.id === x.item.unit) ? x.item.unit : (publicDoc ? unitOn(publicDoc, x.setOn)?.id : '') || '')
  const openExtras = curUnit ? allExtras.filter((x) => unitOfX(x) === curUnit.id) : allExtras.filter((x) => x.item.task.current !== false)
  const pastExtras = allExtras.filter((x) => !openExtras.includes(x))
  const myExtras = (me?.extraTasks || []).filter((e) => e.task)
    .map((e) => ({ item: e, taskId: taskIdOf('x', e.id), setOn: new Date(e.at || 0).toISOString().slice(0, 10) }))
    .sort((a, b) => (a.setOn < b.setOn ? 1 : -1))
  const notDone = (t) => !me?.subs?.[t.taskId] || me.subs[t.taskId].draft
  const metro = trackTheme(publicDoc, cls) !== 'run'
  const long = { weekday: 'long', day: 'numeric', month: 'long' }
  const short = { weekday: 'short', day: 'numeric', month: 'short' }

  // ── Belépés: avatar → személyes kód ──
  if (!me) {
    return (
      <AvatarThemeContext.Provider value={data.avatarTheme || 'monsters'}>
      <div className="cr cr-board cr-sh">
        <section className="cr-sh__signin">
          <h2>Who are you?</h2>
          <p className="cr-muted">Tap your avatar, then type your personal code.</p>
          {!students.length ? <p className="cr-hint cr-hint--center">Your class will appear here soon.</p> : (
            <div className="cr-grid cr-grid--pick">
              {students.map((s) => (
                <button key={s.id} className="cr-tile" onClick={() => setAsking(s)} aria-label={`${nameOf(s)} – open with personal code`}>
                  <span className="cr-tile__art"><Avatar a={s.avatar} /></span>
                  <span className="cr-tile__last">{s.last || ' '}</span>
                  <span className="cr-tile__first">{nameOf(s)}</span>
                </button>
              ))}
            </div>
          )}
        </section>
        <SeasonScene />
        {asking && <CodeSheet key={`code-${asking.id}`} cls={cls} student={asking} onClose={() => setAsking(null)} onOk={(d, code) => { ssSet(codeKey(cls), code); setMe(d); setAsking(null) }} />}
      </div>
      </AvatarThemeContext.Provider>
    )
  }

  // ── A saját kezdőlap ──
  const st = me.track || emptyTrack()
  const myAvatar = meStudent?.avatar || me.avatar
  const today = new Date().toISOString().slice(0, 10)
  const tests = (data.tests || []).filter((t) => t.date >= today)
  const nextTest = tests[0]
  const daysTo = (d) => Math.round((new Date(`${d}T12:00`) - new Date(`${today}T12:00`)) / 86400000)
  const extrasOpen = [...myExtras, ...openExtras].filter(notDone)
  // a felmérők alapján a következő cél (leggyengébb készség) – az ehhez illő szorgalmik kiemelve
  const goalSum = skillSummary(me?.results || [])
  const goalSkill = goalSum.length > 1 ? goalSum[0].skill : null
  const goalExtras = goalSkill ? openExtras.filter((x) => (x.item.task?.skills || []).includes(goalSkill)) : []
  const items = [
    ...(st.freeDue?.length ? [{ id: 'free', tone: 'urgent', icon: <FreeHwIcon />, label: `Free homework${st.freeDue.length > 1 ? ` ×${st.freeDue.length}` : ''}`, sub: 'not done = another yellow card', onClick: () => setSheet('free') }] : []),
    // a Homework és az Extra work csempe üresen is látszik – a diák mindig tudja, hol keresse
    ...(!homework ? [{ id: 'hw0', tone: 'empty', icon: <Art name="homework" className="cr-art" />, label: 'Homework', sub: 'nothing due now' }] : []),
    ...(homework ? [{ id: 'hw', tone: homework.due && daysTo(homework.due.slice(0, 10)) <= 1 ? 'soon' : '', icon: <Art name="homework" className="cr-art" />, label: 'Homework', sub: homework.due ? `due ${fmtDate(homework.due.slice(0, 10))}` : homework.items[0]?.aim || '', onClick: () => setSheet('hw') }] : []),
    ...(nextTest ? [{ id: 'test', tone: daysTo(nextTest.date) <= 7 ? 'soon' : '', icon: <Art name="perfect_task" className="cr-art" />, label: testKindLabel(nextTest.kind) + (nextTest.title ? ` – ${nextTest.title}` : ''), sub: daysTo(nextTest.date) === 0 ? 'today' : daysTo(nextTest.date) === 1 ? 'tomorrow' : fmtDate(nextTest.date), onClick: () => setSheet('tests') }] : []),
    ...(extrasOpen.length ? [{ id: 'extra', icon: <Art name="extra_hw" className="cr-art" />, label: `Extra work${extrasOpen.length > 1 ? ` · ${extrasOpen.length}` : ''}`, sub: myExtras.some(notDone) ? 'one just for you' : goalExtras.some((x) => notDone(x)) ? `${goalExtras.filter(notDone).length} for your next goal` : extrasOpen[0].item.aim || 'open', onClick: () => setSheet('extras') }] : []),
    ...(!extrasOpen.length ? [{ id: 'extra0', tone: 'empty', icon: <Art name="extra_hw" className="cr-art" />, label: 'Extra work', sub: 'new tasks coming soon' }] : []),
    ...(latest ? [{ id: 'lesson', icon: <Icon.list />, label: 'Last lesson', sub: `${fmtDate(latest.key.slice(0, 10))}${latest.title ? ` · ${latest.title}` : ''}`, onClick: () => { setLessonKey(null); setSheet('lesson') } }] : []),
    { id: 'lang', icon: <Art name="speaking" className="cr-art" />, label: 'Classroom language', sub: 'say it in English', onClick: () => setSheet('lang') },
    ...(data.quizlet ? [{ id: 'quizlet', icon: <Art name="quizlet" className="cr-art" />, label: 'Quizlet', sub: data.quizlet.lastSetTitle || 'word sets', onClick: () => setSheet('quizlet') }] : []),
  ]

  return (
    <AvatarThemeContext.Provider value={data.avatarTheme || 'monsters'}>
    <div className="cr cr-board cr-sh">
      <header className="cr-sh__head">
        <span className="cr-sh__me">
          <Avatar a={myAvatar} />
          <button type="button" className="cr-avatar-edit" onClick={() => setEditing(myAvatar || {})} aria-label="Edit my avatar" title="Edit my avatar"><Icon.pencil /></button>
        </span>
        <h2>Hi, {nameOf(meStudent || {})}!</h2>
      </header>

      {data.unitNow && <UnitBar unit={data.unitNow} info={data.unitNow.info} current={String(latest?.title || '').match(/\b(\d{1,2}\.\d{1,2})\b/)?.[1] || ''} />}
      <UpNext items={items} />
      <LearnRow items={data.learn || []} cls={cls} />
      <PhraseWeek ids={data.potw || []} onMore={() => setSheet('lang')} />
      <NearRace st={st} avatar={myAvatar} metro={metro} onRules={() => setRules(true)} />

      <div className="cr-sh__details">
        <MyJourney doc={myDoc} cls={cls} sid={me.id} avatar={myAvatar} own={me.track || null} noLine />
        <LessonLog st={st} />
        {(me.results || []).length > 0 && <TestResults results={me.results || []} extras={[...myExtras, ...openExtras].filter(notDone)} onOpen={(x) => setTask({ item: x.item, taskId: x.taskId })} />}
        <nav className="cr-shmore" aria-label="More">
          {[['passport', metro ? 'My passport' : 'My medals', metro ? 'All your stamps so far' : 'All your medals so far', 'medal'], ...(myExtras.length ? [['tasks', 'My extra tasks', `${myExtras.length} task${myExtras.length === 1 ? '' : 's'}`, 'writing']] : [])].map(([id, label, hint, art]) => (
            <button key={id} type="button" aria-expanded={meTab === id} className={`cr-shmore__b${meTab === id ? ' is-active' : ''}`} onClick={() => setMeTab((t) => (t === id ? null : id))}>
              <span className="cr-shmore__tile"><Art name={art} className="cr-art" /></span>
              <span className="cr-shmore__t"><b>{label}</b><small>{hint}</small></span>
              <i aria-hidden>{meTab === id ? '▾' : '▸'}</i>
            </button>
          ))}
        </nav>
        {meTab === 'passport' && <MyCollection doc={myDoc} cls={cls} sid={me.id} avatar={myAvatar} own={me.track || null} />}
        {meTab === 'tasks' && <ul className="cr-xgrid">{myExtras.map((x, n) => <XCard key={x.taskId} x={x} n={n} me={me} cls={cls} openTask={setTask} />)}</ul>}
      </div>

      <SeasonScene />

      {sheet === 'lang' && <ClassLanguageSheet potw={data.potw || []} onClose={() => setSheet(null)} />}
      {sheet === 'free' && (
        <Sheet title="Free homework" onClose={() => setSheet(null)}>
          <p className="cr-muted">You got it with a 2nd or 3rd yellow card. It earns nothing – but if it is not done, that is another yellow card.</p>
          <ul className="cr-sh__freelist">{st.freeDue.map((f) => <li key={f.key}><FreeHwIcon /><span>From {lessonLabel(f.from, long, publicDoc)}{f.n > 1 ? ` · ${f.n === 2 ? '2nd' : '3rd'} yellow card` : ''}</span></li>)}</ul>
          <p className="cr-muted">Ask your teacher what to do if you are not sure.</p>
        </Sheet>
      )}
      {sheet === 'hw' && homework && (
        <Sheet title="Homework" onClose={() => setSheet(null)} wide>
          <div className="cr-board__card cr-hwcard">
            <h3><Art name="homework" className="cr-art cr-art--lg" />Next homework{homework.due ? <small>due {lessonLabel(homework.due, long, publicDoc)}</small> : null}</h3>
            {homework.items.map((h, k) => (
              <div key={h.id} className="cr-hwcard__item">
                {(h.aim || homework.items.length > 1) && <b>{homework.items.length > 1 && <span className="cr-hwcard__no">{k + 1}.</span>}{h.aim}</b>}
                {h.activity && <RichText text={h.activity} />}
                {h.resources?.length > 0 && <div className="cr-tcard__res">{h.resources.map((r) => <Resource key={r.id} r={r} cls={cls} />)}</div>}
              </div>
            ))}
          </div>
        </Sheet>
      )}
      {sheet === 'tests' && (
        <Sheet title="Tests & quizzes" onClose={() => setSheet(null)}>
          <StudentTestsCard data={data} />
        </Sheet>
      )}
      {sheet === 'quizlet' && (
        <Sheet title="Quizlet" onClose={() => setSheet(null)}>
          <StudentQuizletCard data={data} />
        </Sheet>
      )}
      {sheet === 'extras' && (
        <Sheet title="Extra work" onClose={() => setSheet(null)} wide>
          {myExtras.length > 0 && <><h3 className="cr-sh__h">Just for you</h3><ul className="cr-xgrid">{myExtras.map((x, n) => <XCard key={x.taskId} x={x} n={n} me={me} cls={cls} openTask={(t) => { setSheet(null); setTask(t) }} />)}</ul></>}
          {curUnit && <p className="cr-muted">{curUnit.name || 'This unit'} – pick one in the area you want to practise. Hand it in on Teams.</p>}
          {goalExtras.length > 0 && (
            <div className="cr-xgoal">
              <h3 className="cr-sh__h"><Art name={goalSkill} className="cr-art cr-art--sm" />For your next goal: {skillOf(goalSkill).label}</h3>
              <ul className="cr-xgrid">{goalExtras.map((x, n) => <XCard key={x.taskId} x={x} n={n} me={me} cls={cls} forYou openTask={(t) => { setSheet(null); setTask(t) }} />)}</ul>
            </div>
          )}
          {XT_AREAS.concat('other').map((area) => {
            const list = openExtras.filter((x) => !goalExtras.includes(x) && ((x.item.task?.skills || []).find((k) => XT_AREAS.includes(k)) || 'other') === area)
            if (!list.length) return null
            const tg = tagOf(area)
            return <div key={area}><h3 className="cr-sh__h"><span className="cr-tag" style={{ '--tg': tg?.color || '#8A6BBE' }}>{tg ? tg.label.replace(/ practice$/, '') : 'More'}</span></h3><ul className="cr-xgrid">{list.map((x, n) => <XCard key={x.taskId} x={x} n={n} me={me} cls={cls} openTask={(t) => { setSheet(null); setTask(t) }} />)}</ul></div>
          })}
          {pastExtras.length > 0 && (
            <details className="cr-xtpast"><summary>Earlier units ({pastExtras.length})</summary><ul className="cr-xgrid">{pastExtras.map((x, n) => <XCard key={x.taskId} x={x} n={n} me={me} cls={cls} openTask={(t) => { setSheet(null); setTask(t) }} />)}</ul></details>
          )}
        </Sheet>
      )}
      {sheet === 'lesson' && lesson && (
        <Sheet title="Lessons" onClose={() => setSheet(null)} wide>
          {heldLessons.length > 1 && (
            <label className="cr-board__pick">
              <span className="sr-only">Lesson</span>
              <select value={key} onChange={(e) => setLessonKey(e.target.value)}>
                {[...heldLessons].reverse().map((l) => <option key={l.key} value={l.key}>{lessonLabel(l.key, short, publicDoc)}{l.key === latestKey ? ' · latest' : ''}</option>)}
              </select>
            </label>
          )}
          <PlanTimeline plan={lesson} cls={cls} heading={lessonLabel(lesson.key, long, publicDoc)} startTime={lesson.time} />
          {hwOf(lesson).length > 0 && lesson.key !== latestKey && (
            <div className="cr-board__card cr-hwcard"><h3><Art name="homework" className="cr-art cr-art--lg" />Homework from this lesson</h3>
              {hwOf(lesson).map((h) => <div key={h.id} className="cr-hwcard__item">{h.aim && <b>{h.aim}</b>}{h.activity && <RichText text={h.activity} />}</div>)}</div>
          )}
        </Sheet>
      )}
      {editing && (
        <Sheet title="My avatar" onClose={() => { setEditing(null); setSaveMsg('') }} wide>
          <div className="cr-form">
            <AvatarEditor value={editing} onChange={setEditing} level={levelIndex(positiveTotal(me.events))} current={myAvatar || null} />
            <p className="cr-muted">Gold star: a reward you have unlocked. Lock: unlocks at a higher level.</p>
            {saveMsg && <p className="cr-codeform__err" role="alert">{saveMsg}</p>}
            <div className="cr-form__actions">
              <button className="cr-btn" onClick={() => { setEditing(null); setSaveMsg('') }}>Cancel</button>
              <span className="cr-spacer" />
              <button className="cr-btn cr-btn--primary" onClick={saveAvatar}>Save my avatar</button>
            </div>
          </div>
        </Sheet>
      )}
      {rules && <TrackRules theme={metro ? 'metro' : 'run'} onClose={() => setRules(false)} />}
      {task && (
        <ExtraTaskView key={`task-${task.taskId}`} cls={cls} item={task.item} onClose={() => setTask(null)} />
      )}
    </div>
    </AvatarThemeContext.Provider>
  )
}

const fmtDate = (d) => new Date(`${d}T12:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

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
function XCard({ x: { item: h, taskId }, n, me, cls, openTask, forYou = false }) {
  const skills = (h.task?.skills || []).map(tagOf).filter(Boolean)
  return (
    <li className="cr-tcard cr-xcard" style={{ '--tg': EXTRA_COLOR }}>
      <span className="cr-tcard__badge"><Art name="extra_hw" className="cr-art" /></span>
      <span className="cr-tcard__kind cr-xcard__kind">
        Extra {n + 1}
        {forYou && <span className="cr-xcard__foryou">For you</span>}
        {h.task?.gain && <span className="cr-xcard__gain" title="Joker for this task when your teacher accepts it">{h.task.gain === 0.5 ? '+½' : '+1'}</span>}
      </span>
      {(skills.length > 0 || h.task?.topic) && (
        <span className="cr-tcard__skills">
          {skills.map((t) => <span key={t.id} className="cr-tag" style={{ '--tg': t.color }}>{t.label.replace(/ practice$/, '')}</span>)}
          {h.task?.topic && <span className="cr-tag cr-tag--topic" title="Topic">{h.task.topic}</span>}
        </span>
      )}
      <b className="cr-tcard__title">{h.aim || 'Extra task'}</b>
      {h.activity && <RichText text={h.activity} className="cr-tcard__note cr-xcard__note" />}
      {/* a csatolmányok a feladat ablakában nyílnak meg – a kártyán csak egy kis jelzés (alacsony kártya) */}
      {h.task?.hand && <span className="cr-xcard__hand"><Art name="clip" className="cr-art cr-art--xs" />Hand in on Teams: {h.task.hand}</span>}
      <div className="cr-xcard__action">
        {h.resources?.length > 0 && (
          <button type="button" className="cr-xcard__files" onClick={() => openTask({ item: h, taskId })} title="Open the task to see the attachments">
            <Art name="clip" className="cr-art cr-art--xs" />{h.resources.length} file{h.resources.length === 1 ? '' : 's'}
          </button>
        )}
<button className="cr-btn cr-btn--primary cr-btn--sm" onClick={() => openTask({ item: h, taskId })}>Open</button>
      </div>
    </li>
  )
}


