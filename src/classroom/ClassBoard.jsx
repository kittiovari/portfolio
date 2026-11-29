import { useEffect, useMemo, useState } from 'react'
import Avatar, { ClassAvatar, AvatarThemeContext } from './Avatar.jsx'
import { Sheet, Icon } from './ui.jsx'
import { AvatarEditor } from './StudentModal.jsx'
import { sortStudents, fullName, lessonLabel, nameOf } from './model.js'
import { PlanTimeline, Resource } from './plan.jsx'
import { RichText } from './richtext.jsx'
import { StudentQuizletCard, StudentTestsCard } from './quizletui.jsx'
import { Art } from './art.jsx'
import { ReportPanel } from './report.jsx'
import SeasonScene from './SeasonScene.jsx'
import { ExtraTaskSheet, taskIdOf, isPastDue } from './extratask.jsx'
import { LevelCard } from './progress.jsx'
import { Passport } from './passport.jsx'
import { PrivilegeShop } from './privmenu.jsx'
import { levelIndex, positiveTotal } from './levels.js'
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

  useEffect(() => {
    let alive = true
    const load = async () => {
      if (document.hidden) return
      try {
        const res = await fetch(`/api/classview/${cls}`, { credentials: 'same-origin', cache: 'no-store' })
        if (!res.ok) throw new Error(res.status)
        const d = await res.json()
        if (alive) { setData(d); setError(false) }
      } catch {
        if (alive) setError(true)
      }
    }
    load()
    const id = setInterval(load, 60000)
    document.addEventListener('visibilitychange', load)
    return () => { alive = false; clearInterval(id); document.removeEventListener('visibilitychange', load) }
  }, [cls])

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
  }), [data])
  const myDoc = useMemo(() => publicDoc && me && ({
    ...publicDoc, students: data.students.filter((s) => s.id === me.id), events: me.events, resets: { [me.id]: me.resets || {} },
  }), [publicDoc, me, data])

  if (!data) return error ? <p className="cr-hint">Couldn't load the class page right now. Please try again later.</p> : <div className="cr-skeleton" />

  const students = sortStudents(data.students)
  // diák avatarja: a saját kódjával nyílik a saját riportja
  const openStudent = (s) => (me?.id === s.id ? setOpen({ ids: [s.id], title: fullName(s), student: s }) : setAsking(s))
  const meStudent = me && data.students.find((s) => s.id === me.id)
  const lessons = data.lessons || []
  const key = lessonKey || data.planKey || lessons[lessons.length - 1]?.key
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
  const openExtras = [
    ...lessons.flatMap((l) => l.items.filter((it) => it.role === 'extra' && it.task && !isPastDue(it.task.due))
      .map((it) => ({ item: it, taskId: taskIdOf(l.key, it.id), setOn: l.date }))),
    ...(data.extraTasks || []).filter((e) => !isPastDue(e.task?.due))
      .map((e) => ({ item: e, taskId: taskIdOf('x', e.id), setOn: new Date(e.at || 0).toISOString().slice(0, 10) })),
  ].sort((a, b) => (a.setOn < b.setOn ? 1 : -1))
  // szorgalmi beadás: ha még nincs megnyitva a saját riport, előbb a saját avatar + kód
  const openTask = (t) => {
    if (me) setTask(t)
    else setWho(t)
  }
  const signOut = () => { ssSet(codeKey(cls), null); setMe(null) }
  // a legújabb, még be nem adott szorgalmi – az útlevél „Now exploring” kártyájához
  const nextTask = openExtras.find((t) => !me?.subs?.[t.taskId]) || null

  return (
    <AvatarThemeContext.Provider value={data.avatarTheme || 'monsters'}>
    <div className="cr cr-board">
      {lessons.length > 0 && (
      <label className="cr-board__pick">
        <span className="sr-only">Lesson</span>
        <select value={key} onChange={(e) => setLessonKey(e.target.value)}>
          {lessons.map((l) => <option key={l.key} value={l.key}>{lessonLabel(l.key, { weekday: 'short', day: 'numeric', month: 'short' }, publicDoc)}{l.key === data.planKey ? (data.isToday ? ' · today' : ' · next') : ''}</option>)}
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
      {/* fontos dátumok (dolgozatok) és a Quizlet – a felelős neve, a legújabb szókészlet */}
      {(data.quizlet || data.tests?.length > 0 || data.vocabQuiz) && (
        <div className="cr-board__info cr-board__info--hw cr-board__info--qt">
          <StudentTestsCard data={data} />
          <StudentQuizletCard data={data} />
        </div>
      )}
      {openExtras.length > 0 && (
        <div className="cr-board__info cr-board__info--hw">
          <div className="cr-board__card cr-hwcard cr-extracard">
            <h3><Art name="extra_hw" className="cr-art cr-art--lg" />Extra tasks <small>optional</small></h3>
            {openExtras.map(({ item: h, taskId }) => {
              const mine = me?.subs?.[taskId]
              return (
                <div key={taskId} className="cr-hwcard__item">
                  {h.aim && <b>{h.aim}</b>}
                  {h.activity && <RichText text={h.activity} />}
                  {h.resources?.length > 0 && <div className="cr-tcard__res">{h.resources.map((r) => <Resource key={r.id} r={r} cls={cls} />)}</div>}
                  <div className="cr-extracard__go">
                    {h.task?.due && <small>Deadline: {new Date(`${h.task.due}T12:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</small>}
                    {mine && <small className="is-done"><Icon.check /> Handed in{mine.checked ? ' · checked' : ''}</small>}
                    <button className="cr-btn cr-btn--primary cr-btn--sm" onClick={() => openTask({ item: h, taskId })}>
                      {mine ? 'Open my answers' : 'Answer & hand in'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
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
          <span className="cr-mebar"><span className="cr-muted">Signed in as <b>{nameOf(meStudent)}</b></span><button className="cr-link" onClick={signOut}>Sign out</button></span>
        </div>
      )}

      <div className="cr-main">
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

      {/* évszakos tájkép a lap alján – ugyanaz, mint a tanári oldalon */}
      <SeasonScene />

      {/* a diákoldalon a lapok azonnal záródnak (kilépő animáció nélkül) */}
      <>
        {open && me && open.student?.id === me.id && (() => {
          const mine = true
          const doc = mine ? myDoc : publicDoc
          const sum = open.ids.reduce((a, id) => a + doc.events.filter((e) => e.s === id).reduce((x, e) => x + e.v, 0), 0)
          return (
            <Sheet key="rep" onClose={() => { setOpen(null); setEditing(null) }} wide className="cr-target cr-readonly">
              <header className="cr-target__head">
                <span className="cr-target__avatar">{open.student ? <Avatar a={(mine && data.students.find((x) => x.id === me.id)?.avatar) || open.student.avatar} /> : <ClassAvatar />}</span>
                <h2>{open.title}</h2>
                <span className={`cr-chip ${sum < 0 ? 'cr-chip--neg' : ''}`}><b>{sum}</b> point{Math.abs(sum) === 1 ? '' : 's'}</span>
                {mine && !editing && <button className="cr-btn cr-btn--sm" onClick={() => setEditing(data.students.find((x) => x.id === me.id)?.avatar || {})}><Icon.pencil />Edit avatar</button>}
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
                      {[['report', 'My report'], ['passport', 'My passport'], ['privileges', 'Privileges']].map(([id, label]) => (
                        <button key={id} role="tab" aria-selected={meTab === id} className={meTab === id ? 'is-active' : ''} onClick={() => setMeTab(id)}>{label}</button>
                      ))}
                    </div>
                    {meTab !== 'privileges' && <LevelCard events={me.events} own avatar={data.students.find((x) => x.id === me.id)?.avatar} />}
                    {meTab === 'privileges'
                      ? <PrivilegeShop cls={cls} code={ssGet(codeKey(cls))} me={me} privileges={data.privileges || []} onChange={(patch) => setMe((m) => ({ ...m, ...patch }))} />
                      : meTab === 'passport'
                      ? <Passport events={me.events} name={fullName(data.students.find((x) => x.id === me.id) || open.student)} classLabel={data.label || ''} own nextTask={nextTask && { title: nextTask.item.aim || 'Extra task', onOpen: () => setTask(nextTask) }} />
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
