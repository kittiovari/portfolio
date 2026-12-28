import { useState } from 'react'
import Avatar, { AvatarThemePicker, ClassAvatar, useAvatarTheme, themeOf, themeColors, themeBodies, AVATAR_THEMES, HEADWEAR, HAIR_COLORS } from './Avatar.jsx'
import { Sheet, Icon } from './ui.jsx'
import { Art } from './art.jsx'
import { LockMark, RewardMark } from './progress.jsx'
import { MyJourney, MyCollection } from './mytrack.jsx'
import ClassTrack from './classtrack.jsx'
import { themeOf as trackTheme } from './track.js'
import { LEVELS, lockLevel, levelIndex, positiveTotal } from './levels.js'
import {
  AVATAR, sortStudents, pickName, nameOf, newCode, ensureCodes, fullName, uid, parseName, randomAvatar, dayKey,
} from './model.js'

/*
  Diák / egész osztály / kijelölt diákok paneljei.
  target: { type: 'student', id } | { type: 'class' } | { type: 'multi', ids, title }
*/
export function TargetModal({ cls, doc, target, update, onClose, absentIds = [], onExtraTask = null, onExtraPoints = null }) {
  const student = target.type === 'student' ? doc.students.find((s) => s.id === target.id) : null
  const isClass = target.type === 'class'
  const [tab, setTab] = useState(student ? 'journey' : 'overview')
  if (target.type === 'student' && !student) return null

  const ids = student ? [student.id] : doc.students.map((s) => s.id)
  const title = student ? fullName(student) : 'Class'
  const run = trackTheme(doc, cls) === 'run'
  const tabs = student
    ? [{ id: 'journey', label: 'Journey', icon: <Icon.sun /> }, { id: 'collection', label: run ? 'Medals' : 'Passport', icon: <Icon.eye /> }]
    : [{ id: 'overview', label: run ? 'Our race' : 'Our line', icon: <Icon.sun /> }, { id: 'members', label: 'Students', icon: <Icon.people /> }, { id: 'avatars', label: 'Avatars', icon: <Icon.eye /> }]

  return (
    <Sheet onClose={onClose} wide className="cr-target">
      <header className="cr-target__head">
        <span className="cr-target__avatar">{student ? <Avatar a={student.avatar} /> : <ClassAvatar />}</span>
        <h2>{title}</h2>
        {student && absentIds.includes(student.id) && <span className="cr-chip cr-chip--absent">Absent</span>}
        {!isClass && (onExtraTask || onExtraPoints) && (
          <span className="cr-target__xt">
            {onExtraPoints && <button className="cr-btn cr-btn--sm" onClick={() => onExtraPoints(ids)} title="Mark extra work on the track"><Art name="extra_hw" className="cr-art cr-art--xs" />Extra points</button>}
            {onExtraTask && <button className="cr-btn cr-btn--sm" onClick={() => onExtraTask(ids)} title={`An extra task just for ${student ? nameOf(student) : 'them'} – they see it on their own page`}><Icon.plus />Extra task</button>}
          </span>
        )}
      </header>
      <div className="cr-target__layout">
        <nav className="cr-target__nav" aria-label="Menu">
          {tabs.map((t) => (
            <button key={t.id} className={`cr-navbtn ${tab === t.id ? 'is-active' : ''}`} onClick={() => setTab(t.id)}>
              {t.icon}{t.label}
            </button>
          ))}
        </nav>
        <div className="cr-target__content">
          {tab === 'journey' && student && <MyJourney doc={doc} cls={cls} sid={student.id} avatar={student.avatar} teacher update={update} />}
          {tab === 'collection' && student && <MyCollection doc={doc} cls={cls} sid={student.id} avatar={student.avatar} teacher />}
          {tab === 'overview' && isClass && <ClassTrack doc={doc} cls={cls} />}
          {tab === 'members' && <ClassMembers doc={doc} update={update} />}
          {tab === 'avatars' && <ClassAvatars doc={doc} cls={cls} update={update} />}
        </div>
      </div>
    </Sheet>
  )
}

// Az avatar-szerkesztő sorai három csoportban; a „Hair” és a „Hats” ugyanazt a mezőt (h) állítja:
// egy avatarnak vagy frizurája, vagy kalapja van.
const HAIR_IDX = [0, 1, 2, 3, 4, 5]
const HAT_IDX = [6, 7, 8, 9, 10, 11, 12, 13]
const EXTRA_NAMES = ['None', 'Horns', 'Antenna', 'Ears']
function Row({ label, children }) {
  return (
    <div className="cr-avedit__row" role="radiogroup" aria-label={label}>
      <span className="cr-avedit__label">{label}</span>
      <div className="cr-avedit__items">{children}</div>
    </div>
  )
}

// level: a diák szintje (0–5) – null esetén (tanár) minden elem választható.
// current: a diák mentett avatarja – a tanártól kapott zárolt elem megtartható.
// teacherLevel: tanári nézet – a diák szintje fölötti elemek lakatot kapnak, de választhatók maradnak
export function AvatarEditor({ value, onChange, level = null, current = null, teacherLevel = null }) {
  const set = (k, v) => onChange({ ...value, [k]: v })
  const lockedOpt = (k, i) => level != null && lockLevel(k, i) > level && current?.[k] !== i
  // véletlen avatar: a zárolt elemek helyett „semmi”
  const random = () => {
    const r = randomAvatar()
    if (level != null) for (const k of ['h', 'x']) if (lockedOpt(k, r[k])) r[k] = 0
    onChange(r)
  }
  const ctx = useAvatarTheme()
  const theme = themeOf(ctx, value)
  const bodies = themeBodies(theme)

  const opt = (k, i, title) => {
    const locked = lockedOpt(k, i)
    const above = !locked && teacherLevel != null && lockLevel(k, i) > teacherLevel
    const need = LEVELS[lockLevel(k, i) - 1]
    // szintlépéssel megszerzett jutalom: mindig jelölve (arany csillag)
    const earned = !locked && !above && lockLevel(k, i) > 0
    const on = (value[k] ?? (k === 'h' || k === 'x' ? 0 : undefined)) === i // régi avatarnál nincs h/x → „None”
    return (
      <button type="button" key={`${k}${i}`} role="radio" aria-checked={on} disabled={locked}
        title={locked || above ? `${title ? `${title} – ` : ''}${above ? 'above the student’s level – ' : ''}unlocks at ${need?.name} (${need?.min} XP)` : earned ? `${title ? `${title} – ` : ''}reward, unlocked at ${need?.name}` : title}
        aria-label={locked ? `${title || 'Item'} – locked, unlocks at ${need?.name}` : title}
        className={`cr-avopt ${on ? 'is-active' : ''} ${locked ? 'is-locked' : ''} ${above ? 'is-above' : ''} ${earned ? 'is-earned' : ''}`} onClick={() => set(k, i)}>
        <Avatar a={{ ...value, [k]: i }} />
        {(locked || above) && <LockMark />}
        {earned && <RewardMark />}
      </button>
    )
  }
  const swatches = (k, colors, cur) => colors.map((c, i) => (
    <button type="button" key={c} role="radio" aria-checked={cur === i} aria-label={`Colour ${i + 1}`}
      className={`cr-swatch ${cur === i ? 'is-active' : ''}`} style={{ background: c }} onClick={() => set(k, i)} />
  ))

  return (
    <div className="cr-avedit">
      <div className="cr-avedit__preview">
        <Avatar a={value} />
        <button type="button" className="cr-btn cr-btn--sm" onClick={random}><Icon.shuffle />Random</button>
      </div>
      <div className="cr-avedit__opts">
        <section className="cr-avedit__group" aria-label="Shape">
          <h4>Shape</h4>
          {ctx === 'mixed' && (
            <Row label="Style">
              {AVATAR_THEMES.map((t) => (
                <button type="button" key={t.id} role="radio" aria-checked={theme === t.id} title={t.label}
                  className={`cr-avopt ${theme === t.id ? 'is-active' : ''}`} onClick={() => set('t', t.id)}>
                  <Avatar a={{ ...value, t: t.id }} theme={t.id} />
                </button>
              ))}
            </Row>
          )}
          <Row label="Body">{bodies.map((_, i) => opt('b', i))}</Row>
          <Row label="Colour">{swatches('c', bodies[value.b]?.palette || themeColors(theme), value.c)}</Row>
        </section>
        <section className="cr-avedit__group" aria-label="Face">
          <h4>Face</h4>
          <Row label="Eyes">{AVATAR.eyes.map((_, i) => opt('e', i))}</Row>
          <Row label="Mouth">{AVATAR.mouths.map((_, i) => opt('m', i))}</Row>
        </section>
        <section className="cr-avedit__group" aria-label="Accessories">
          <h4>Hair & accessories</h4>
          <Row label="Hair">{HAIR_IDX.map((i) => opt('h', i, HEADWEAR[i]))}</Row>
          {HAIR_IDX.slice(1).includes(value.h) && <Row label="Hair colour">{swatches('hc', HAIR_COLORS, value.hc ?? 0)}</Row>}
          <Row label="Hats">{HAT_IDX.map((i) => opt('h', i, HEADWEAR[i]))}</Row>
          <Row label="Extra">{AVATAR.extras.map((_, i) => opt('x', i, EXTRA_NAMES[i]))}</Row>
        </section>
      </div>
    </div>
  )
}

// ── Diákok felvétele (több név egyszerre) ──
export function AddStudents({ update, onClose }) {
  const [text, setText] = useState('')
  const parsed = text.split(/\r?\n/).map(parseName).filter(Boolean)
  const submit = (e) => {
    e.preventDefault()
    if (!parsed.length) return
    update((d) => ensureCodes({ ...d, students: [...d.students, ...parsed.map((p) => ({ id: uid(), ...p, avatar: randomAvatar() }))] }))
    onClose()
  }
  return (
    <Sheet title="Add students" onClose={onClose}>
      <form className="cr-form" onSubmit={submit}>
        <label className="cr-field">
          <span>One name per line (Surname First name)</span>
          <textarea rows={8} value={text} onChange={(e) => setText(e.target.value)} placeholder={'Kovács Anna\nNagy Bence\nSzabó L. Dóra'} autoFocus />
        </label>
        <p className="cr-hint">Data minimisation: a first name and surname initial is enough (e.g. “K. Anna”). Data is encrypted and only accessible with the teacher password.</p>
        <div className="cr-form__actions">
          <span className="cr-muted">{parsed.length ? `${parsed.length} student${parsed.length === 1 ? '' : 's'}` : ''}</span>
          <span className="cr-spacer" />
          <button type="button" className="cr-btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="cr-btn cr-btn--primary" disabled={!parsed.length}>Add</button>
        </div>
      </form>
    </Sheet>
  )
}

// ── Csoport szerkesztése ──
export function GroupEditor({ doc, group, update, onClose }) {
  const todays = doc.groups || []
  const [name, setName] = useState(group?.name ?? `Group ${todays.length + 1}`)
  const [ids, setIds] = useState(new Set(group?.ids ?? []))
  const toggle = (id) => setIds((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })
  const save = (e) => {
    e.preventDefault()
    const item = { id: group?.id ?? uid(), name: name.trim() || 'Group', ids: [...ids] }
    // egy diák csak egy csoportban lehet: akit ide teszünk, az a többi csoportból kikerül
    update((d) => {
      const base = (d.groups || []).map((g) => (g.id === item.id ? g : { ...g, ids: g.ids.filter((x) => !ids.has(x)) }))
      return { ...d, groupsDate: d.groupsDate || dayKey(), groups: group ? base.map((g) => (g.id === group.id ? item : g)) : [...base, item] }
    })
    onClose()
  }
  const remove = () => {
    update((d) => ({ ...d, groups: d.groups.filter((g) => g.id !== group.id) }))
    onClose()
  }
  return (
    <Sheet title={group ? 'Edit group' : 'New group'} onClose={onClose}>
      <form className="cr-form" onSubmit={save}>
        <label className="cr-field"><span>Group name</span><input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} autoFocus /></label>
        <p className="cr-muted">Each student can be in one group only. Picking someone from another group moves them here.</p>
        <div className="cr-pickgrid">
          {sortStudents(doc.students).map((s) => {
            const other = todays.find((g) => g.id !== group?.id && g.ids.includes(s.id))
            return (
              <button type="button" key={s.id} className={`cr-pick ${ids.has(s.id) ? 'is-active' : ''}`} onClick={() => toggle(s.id)} aria-pressed={ids.has(s.id)}
                title={other ? `Now in ${other.name}${ids.has(s.id) ? ' \u2013 will move here' : ''}` : undefined}>
                <Avatar a={s.avatar} /><span className="cr-name"><small>{s.last || '\u00a0'}</small><b>{nameOf(s)}</b></span>
                {other && <span className={`cr-pick__in ${ids.has(s.id) ? 'is-moving' : ''}`}>{ids.has(s.id) ? `from ${other.name}` : other.name}</span>}
              </button>
            )
          })}
        </div>
        <div className="cr-form__actions">
          {group && <button type="button" className="cr-btn cr-btn--danger" onClick={remove}><Icon.trash />Delete</button>}
          <span className="cr-spacer" />
          <button type="button" className="cr-btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="cr-btn cr-btn--primary">Save</button>
        </div>
      </form>
    </Sheet>
  )
}

// ── Jelenlét (Attendance) – két lépésben, mint a házi-ellenőrzés ──
// 1. Ki van itt?  2. A többiek hiányoznak – akire rákattintasz, az késett (late).
export function AttendanceWizard({ doc, date, preselect = null, onSave, onClose }) {
  const all = sortStudents(doc.students)
  const prev = doc.attendance?.[date] || {}
  const hasPrev = Object.keys(prev).length > 0
  const [step, setStep] = useState(1)
  // 1. lépés: aki végig itt volt; 2. lépés: a többiek állapota – hiányzik / késett / korábban távozott
  const [here, setHere] = useState(() => new Set(preselect?.length ? preselect
    : hasPrev ? all.filter((s) => prev[s.id] === 'present').map((s) => s.id) : all.map((s) => s.id)))
  const [status, setStatus] = useState(() => Object.fromEntries(all.filter((s) => ['late', 'left'].includes(prev[s.id])).map((s) => [s.id, prev[s.id]])))
  const rest = all.filter((s) => !here.has(s.id))
  const toggle = (setter, id) => setter((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n })
  const stOf = (id) => status[id] || 'absent'
  const save = () => {
    const map = {}
    for (const s of all) map[s.id] = here.has(s.id) ? 'present' : stOf(s.id)
    onSave(map)
  }
  const count = (st) => rest.filter((s) => stOf(s.id) === st).length
  const absentN = count('absent')
  const lateN = count('late')
  const leftN = count('left')

  return (
    <Sheet title="Take attendance" onClose={onClose} className="cr-hwwiz">
      <ol className="cr-hwwiz__steps">
        <li className={step === 1 ? 'is-current' : 'is-done'}>1. Who's here?</li>
        <li className={step === 2 ? 'is-current' : ''}>2. Absent / late / left</li>
      </ol>
      {step === 1 ? (
        <>
          <p className="cr-hwwiz__q">Who's here?</p>
          <div className="cr-hwwiz__quick">
            <button className="cr-btn cr-btn--sm" onClick={() => setHere(new Set(all.map((s) => s.id)))}>Everyone</button>
            <button className="cr-btn cr-btn--sm" onClick={() => setHere(new Set())}>Nobody</button>
            <span className="cr-muted">{here.size} / {all.length} here</span>
          </div>
          <div className="cr-pickgrid">
            {all.map((s) => (
              <button type="button" key={s.id} className={`cr-pick ${here.has(s.id) ? 'is-active is-yes' : ''}`} onClick={() => toggle(setHere, s.id)} aria-pressed={here.has(s.id)}>
                <Avatar a={s.avatar} /><span className="cr-name"><small>{s.last || '\u00a0'}</small><b>{nameOf(s)}</b></span>
                {here.has(s.id) && <i className="cr-pick__mark is-yes">✓</i>}
              </button>
            ))}
          </div>
          <div className="cr-form__actions">
            <span className="cr-spacer" />
            <button className="cr-btn" onClick={onClose}>Cancel</button>
            <button className="cr-btn cr-btn--primary" onClick={() => (rest.length ? setStep(2) : save())}>{rest.length ? 'Next' : 'Save'}</button>
          </div>
        </>
      ) : (
        <>
          <p className="cr-hwwiz__q">What about these students?</p>
          <div className="cr-attlist">
            {rest.map((s) => {
              const st = stOf(s.id)
              return (
                <div key={s.id} className={`cr-attrow is-${st}`}>
                  <Avatar a={s.avatar} />
                  <b>{pickName(s, doc.students)}</b>
                  <div className="cr-attrow__seg" role="radiogroup" aria-label={pickName(s, doc.students)}>
                    {[['absent', 'Absent'], ['late', 'Late'], ['left', 'Left early']].map(([v, l]) => (
                      <button key={v} role="radio" aria-checked={st === v} className={st === v ? `is-on is-${v}` : ''}
                        onClick={() => setStatus((x) => ({ ...x, [s.id]: v }))}>{l}</button>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
          <p className="cr-hwwiz__sum">
            <span className="is-yes">✓ {here.size} here</span>
            <span className="is-no">✗ {absentN} absent</span>
            {lateN > 0 && <span className="is-late">{lateN} late</span>}
            {leftN > 0 && <span className="is-late">{leftN} left early</span>}
          </p>
          <div className="cr-form__actions">
            <button className="cr-btn" onClick={() => setStep(1)}>Back</button>
            <span className="cr-spacer" />
            <button className="cr-btn cr-btn--primary" onClick={save}>Save</button>
          </div>
        </>
      )}
    </Sheet>
  )
}

// ── Class panel: tagok – szerkesztés, törlés, felvétel ──
export function ClassMembers({ doc, update }) {
  const [text, setText] = useState('')
  const [copied, setCopied] = useState(false)
  const copyCodes = async () => {
    const t = sortStudents(doc.students).map((s) => `${fullName(s)}\t${s.code || ''}`).join('\n')
    try { await navigator.clipboard.writeText(t) } catch { /* */ }
    setCopied(true); setTimeout(() => setCopied(false), 1500)
  }
  const parsed = text.split(/\r?\n/).map(parseName).filter(Boolean)
  const setStudent = (id, patch) => update((d) => ({ ...d, students: d.students.map((s) => (s.id === id ? { ...s, ...patch } : s)) }))
  const remove = (s) => {
    if (!window.confirm(`Remove ${fullName(s)} from the class? Their points are deleted too.`)) return
    update((d) => ({
      ...d,
      students: d.students.filter((x) => x.id !== s.id),
      events: d.events.filter((e) => e.s !== s.id),
      groups: d.groups.map((g) => ({ ...g, ids: g.ids.filter((id) => id !== s.id) })),
      deskmates: (d.deskmates || []).map((x) => x.filter((id) => id !== s.id)).filter((x) => x.length),
    }))
  }
  return (
    <div className="cr-members">
      <div className="cr-members__bar">
        <p className="cr-muted">The personal code opens a student's own full report on the class page. An e-mail address is optional: it is only used to notify the student when you reply – the message text is never e-mailed.</p>
        <button className="cr-btn cr-btn--sm" onClick={copyCodes}><Icon.list />{copied ? 'Copied' : 'Copy codes'}</button>
      </div>
      <ul className="cr-members__list">
        {sortStudents(doc.students).map((s) => (
          <li key={s.id}>
            <span className="cr-members__av" aria-hidden="true"><Avatar a={s.avatar} /></span>
            <input value={s.last} placeholder="Surname" onChange={(e) => setStudent(s.id, { last: e.target.value })} aria-label="Surname" />
            <input value={s.first} placeholder="First name" onChange={(e) => setStudent(s.id, { first: e.target.value })} aria-label="First name" />
            <input className="cr-members__nick" value={s.nick || ''} placeholder="Nickname" maxLength={30} onChange={(e) => setStudent(s.id, { nick: e.target.value })} aria-label={`Nickname of ${fullName(s)}`} title="Nickname (optional) – shown in class instead of the first name" />
            <input className={`cr-members__email ${s.email && !/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(s.email) ? 'is-invalid' : ''}`} type="email" inputMode="email" autoComplete="off" value={s.email || ''} maxLength={120} placeholder="E-mail (optional)"
              onChange={(e) => setStudent(s.id, { email: e.target.value.trim() })} aria-label={`E-mail of ${fullName(s)}`} title="Optional – the student gets a notification (never the message text) when you reply to them" />
            <code className="cr-members__code" title="Personal code">{s.code || '—'}</code>
            <button className="cr-iconbtn cr-iconbtn--sm" title="New code" aria-label={`New code for ${fullName(s)}`}
              onClick={() => window.confirm(`New code for ${fullName(s)}? The old one stops working.`) && setStudent(s.id, { code: newCode(new Set(doc.students.map((x) => x.code))) })}><Icon.reset /></button>
            <button className="cr-iconbtn cr-iconbtn--sm" onClick={() => remove(s)} aria-label={`Remove ${fullName(s)}`}><Icon.trash /></button>
          </li>
        ))}
      </ul>
      <form className="cr-form" onSubmit={(e) => { e.preventDefault(); if (!parsed.length) return; update((d) => ensureCodes({ ...d, students: [...d.students, ...parsed.map((p) => ({ id: uid(), ...p, avatar: randomAvatar() }))] })); setText('') }}>
        <label className="cr-field"><span>Add students – one per line (Surname First name)</span>
          <textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder={'Kovács Anna\nNagy Bence'} />
        </label>
        <div className="cr-form__actions"><span className="cr-spacer" /><button className="cr-btn cr-btn--primary" type="submit" disabled={!parsed.length}><Icon.plus />Add {parsed.length || ''}</button></div>
      </form>
    </div>
  )
}

// ── Class panel → Avatars: az osztály avatar-stílusa és a diákok avatarja ──
function ClassAvatars({ doc, cls, update }) {
  return (
    <div className="cr-classav">
      <h3 className="cr-settings__h">Style <small className="cr-muted">· for this class</small></h3>
      <AvatarThemePicker value={doc.avatarTheme || 'monsters'} onChange={(t) => update((d) => ({ ...d, avatarTheme: t }))} />
      <h3 className="cr-settings__h">Student avatars <small className="cr-muted">· pick a student to change their avatar</small></h3>
      <StudentAvatars doc={doc} cls={cls} update={update} />
    </div>
  )
}
function StudentAvatars({ doc, cls, update }) {
  const [open, setOpen] = useState(null)
  const setStudent = (id, patch) => update((d) => ({ ...d, students: d.students.map((s) => (s.id === id ? { ...s, ...patch } : s)) }))
  if (!doc.students.length) return <p className="cr-hint">Add students first (Class → Students).</p>
  return (
    <ul className="cr-stavatars">
      {sortStudents(doc.students).map((s) => {
        const lv = levelIndex(positiveTotal(doc.events.filter((e) => e.s === s.id)))
        return (
          <li key={s.id} className={open === s.id ? 'is-open' : ''}>
            <button type="button" className="cr-stavatars__row" onClick={() => setOpen((x) => (x === s.id ? null : s.id))} aria-expanded={open === s.id}>
              <span className="cr-stavatars__av"><Avatar a={s.avatar} /></span>
              <b>{fullName(s)}</b>
              <small>{LEVELS[lv - 1]?.name || 'No level yet'}</small>
              <span className="cr-stavatars__edit"><Icon.pencil />{open === s.id ? 'Close' : 'Change'}</span>
            </button>
            {open === s.id && (
              <div className="cr-stavatars__editor">
                <AvatarEditor value={s.avatar} onChange={(a) => setStudent(s.id, { avatar: a })} teacherLevel={lv} />
                <p className="cr-muted">Gold star: a reward {nameOf(s)} has unlocked. Lock: above {nameOf(s)}’s level – the student can’t pick it yet, but you can still give it.</p>
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
