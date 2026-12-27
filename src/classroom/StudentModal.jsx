import { useState } from 'react'
import Avatar, { AvatarThemePicker, ClassAvatar, useAvatarTheme, themeOf, themeColors, themeBodies, AVATAR_THEMES, HEADWEAR, HAIR_COLORS } from './Avatar.jsx'
import { Sheet, Icon } from './ui.jsx'
import { Art, SkillArt, ART_CHOICES } from './art.jsx'
import { ReportPanel } from './report.jsx'
import { LevelCard, LockMark, RewardMark } from './progress.jsx'
import { MyJourney, MyCollection } from './mytrack.jsx'
import ClassTrack from './classtrack.jsx'
import { themeOf as trackTheme, trackIsOn } from './track.js'
import { Passport, ClassPassports } from './passport.jsx'
import { PrivilegeEditor } from './privmenu.jsx'
import { LEVELS, lockLevel, levelIndex, positiveTotal } from './levels.js'
import {
  AVATAR, sortStudents, pickName, nameOf, POINT_RULES, RULE_LABELS, RULE_FIXED, ruleSkills, ruleHas, skillByKey, newCode, ensureCodes, fullName, uid, parseName, randomAvatar, dayKey,
} from './model.js'

/*
  Diák / egész osztály / kijelölt diákok paneljei.
  target: { type: 'student', id } | { type: 'class' } | { type: 'multi', ids, title }
*/
export function TargetModal({ cls, doc, target, points, onAward, update, onClose, initialTab = 'give', homeworkMode = false, absentIds = [], classLabel = '', onExtraTask = null, onExtraPoints = null }) {
  const student = target.type === 'student' ? doc.students.find((s) => s.id === target.id) : null
  const trackOn = trackIsOn(doc) && target.type === 'student'
  // az egész osztály a pályarendszerben: pályás áttekintés a régi pontos összesítő, szintek és pontszabályok helyett
  const classTrack = trackIsOn(doc) && target.type === 'class'
  const [tab, setTab] = useState(initialTab === 'give' ? (trackOn ? 'journey' : classTrack ? 'overview' : 'report') : initialTab)
  if (target.type === 'student' && !student) return null

  const ids = target.type === 'student' ? [student.id] : target.type === 'multi' ? target.ids : doc.students.map((s) => s.id)
  const total = target.type === 'student'
    ? points[student.id] || 0
    : ids.reduce((sum, id) => sum + (points[id] || 0), 0)
  const title = student ? fullName(student) : target.type === 'class' ? 'Class' : target.title

  const tabs = [
    ...(trackOn ? [{ id: 'journey', label: 'Journey', icon: <Icon.sun /> }, { id: 'collection', label: trackTheme(doc, cls) === 'run' ? 'Medals' : 'Passport', icon: <Icon.eye /> }] : []),
    ...(classTrack ? [{ id: 'overview', label: trackTheme(doc, cls) === 'run' ? 'Our race' : 'Our line', icon: <Icon.sun /> }, { id: 'members', label: 'Students', icon: <Icon.people /> }, { id: 'avatars', label: 'Avatars', icon: <Icon.eye /> }] : [{ id: 'report', label: 'Report', icon: <Icon.list /> }]),
    ...(target.type === 'class' && !classTrack ? [{ id: 'levels', label: 'Levels & passports', icon: <Icon.sun /> }, { id: 'rules', label: 'Point rules', icon: <Icon.pencil /> }, { id: 'members', label: 'Students', icon: <Icon.people /> }, { id: 'avatars', label: 'Avatars', icon: <Icon.eye /> }] : []),
    ...(student && !trackOn ? [{ id: 'progress', label: 'Level & passport', icon: <Icon.sun /> }, { id: 'custom', label: 'Customise', icon: <Icon.pencil /> }] : []),
  ]

  return (
    <Sheet onClose={onClose} wide className="cr-target">
      <header className="cr-target__head">
        <span className="cr-target__avatar">{student ? <Avatar a={student.avatar} /> : <ClassAvatar />}</span>
        <h2>{title}</h2>
        {!trackOn && !classTrack && <span className={`cr-chip ${total < 0 ? 'cr-chip--neg' : ''}`}><b>{total}</b> point{Math.abs(total) === 1 ? '' : 's'}</span>}
        {student && absentIds.includes(student.id) && <span className="cr-chip cr-chip--absent">Absent</span>}
        {target.type === 'multi' && <span className="cr-chip cr-chip--muted">{ids.length} student{ids.length === 1 ? '' : 's'}</span>}
        {target.type !== 'class' && (onExtraTask || onExtraPoints) && (
          <span className="cr-target__xt">
            {onExtraPoints && <button className="cr-btn cr-btn--sm" onClick={() => onExtraPoints(ids)} title="Points for extra work – not tied to a lesson or a task"><Art name="extra_hw" className="cr-art cr-art--xs" />Extra points</button>}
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
          {tab === 'journey' && trackOn && <MyJourney doc={doc} cls={cls} sid={student.id} avatar={student.avatar} teacher update={update} />}
          {tab === 'collection' && trackOn && <MyCollection doc={doc} cls={cls} sid={student.id} avatar={student.avatar} teacher />}
          {tab === 'overview' && classTrack && <ClassTrack doc={doc} cls={cls} />}
          {tab === 'levels' && <ClassPassports doc={doc} classLabel={classLabel} />}
          {tab === 'rules' && <PointRules doc={doc} update={update} />}
          {tab === 'members' && <ClassMembers doc={doc} update={update} />}
          {tab === 'avatars' && <ClassAvatars doc={doc} update={update} />}
          {tab === 'report' && <ReportPanel doc={doc} update={update} ids={ids} isClass={target.type === 'class'} studentId={student?.id || null} />}
          {tab === 'progress' && student && (
            <>
              <LevelCard events={doc.events.filter((e) => e.s === student.id)} avatar={student.avatar} />
              <Passport events={doc.events.filter((e) => e.s === student.id)} name={fullName(student)} classLabel={classLabel} />
            </>
          )}
          {tab === 'custom' && student && <Customize student={student} update={update} onClose={onClose} level={levelIndex(positiveTotal(doc.events.filter((e) => e.s === student.id)))} />}
        </div>
      </div>
    </Sheet>
  )
}

// ── Pont adása: pozitív / fejlesztendő készségek, szerkeszthetők ──
// ── Ikonválasztó: a csillagra (aktuális ikonra) kattintva nyíló rács ──
const ICON_GROUPS = [
  { label: 'Praise', icons: ART_CHOICES.filter((x) => !['disruptive', 'passivity', 'missing_eq', 'late', 'no_hw', 'warning'].includes(x)) },
  { label: 'Needs work', icons: ['disruptive', 'passivity', 'missing_eq', 'late', 'no_hw', 'warning'] },
]

// A rács a mezősor alatt nyílik ki (nem lebeg), így a panel görgetése sem vágja le
function IconGrid({ value, onPick }) {
  return (
    <div className="cr-iconpick__pop" role="group" aria-label="Icons">
      {ICON_GROUPS.map((g) => (
        <div key={g.label} className="cr-iconpick__group">
          <span>{g.label}</span>
          <div className="cr-iconpick__grid">
            {g.icons.map((ic) => (
              <button type="button" key={ic} className={`art:${ic}` === value ? 'is-active' : ''} onClick={() => onPick(`art:${ic}`)} aria-label={ic}><Art name={ic} className="cr-art cr-art--md" /></button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

// Homework review módban: csak „elkészítette / nem készítette el”
// A meglévő készségeket használja (név alapján), ha nincsenek, alapértékkel.
const findSkill = (list, re) => (list || []).find((k) => re.test(k.name))
function HomeworkCheck({ doc, onGive }) {
  const done = findSkill(doc.skills?.positive, /homework done|elkészített házi/i) || { id: 'hw-done', name: 'Homework done', icon: '👍', value: 2 }
  const missing = findSkill(doc.skills?.negative, /no homework|nincs házi/i) || { id: 'hw-missing', name: 'No homework', icon: '🗑️', value: -2 }
  return (
    <div className="cr-hwcheck">
      <p className="cr-hint">Homework review – did they do the homework?</p>
      <div className="cr-hwcheck__row">
        <button className="cr-hwcheck__btn is-done" onClick={() => onGive(done)}>
          <span className="cr-hwcheck__icon" aria-hidden="true">✓</span>
          <b>Homework done</b>
          <small>{done.value > 0 ? `+${done.value}` : done.value} {Math.abs(done.value) === 1 ? 'point' : 'points'}</small>
        </button>
        <button className="cr-hwcheck__btn is-missing" onClick={() => onGive(missing)}>
          <span className="cr-hwcheck__icon" aria-hidden="true">✗</span>
          <b>No homework</b>
          <small>{missing.value} {Math.abs(missing.value) === 1 ? 'point' : 'points'}</small>
        </button>
      </div>
    </div>
  )
}

// A pontszabályok csak az Everyone (egész osztály) menüben szerkeszthetők
function GivePoints({ doc, update, onGive, editable = false, rulesOnly = false }) {
  const [kind, setKind] = useState('positive')
  const [editing, setEditing] = useState(rulesOnly)
  const [form, setForm] = useState(null) // { id?, name, icon, value }
  const [picking, setPicking] = useState(false)
  const list = doc.skills[kind]

  const saveSkill = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    const value = kind === 'positive' ? Math.abs(Number(form.value) || 1) : -Math.abs(Number(form.value) || 1)
    const item = { id: form.id || uid(), name: form.name.trim(), icon: form.icon.trim() || (kind === 'positive' ? 'art:star' : 'art:warning'), value }
    update((d) => ({
      ...d,
      skills: { ...d.skills, [kind]: form.id ? d.skills[kind].map((s) => (s.id === form.id ? item : s)) : [...d.skills[kind], item] },
    }))
    setForm(null)
    setPicking(false)
  }
  const removeSkill = () => {
    update((d) => ({ ...d, skills: { ...d.skills, [kind]: d.skills[kind].filter((s) => s.id !== form.id) } }))
    setForm(null)
  }

  if (form) {
    return (
      <form className="cr-form" onSubmit={saveSkill}>
        <h3>{form.id ? 'Edit skill' : 'New skill'}</h3>
        <div className="cr-form__row">
          <div className="cr-field cr-field--icon">
            <span>Icon</span>
            <button type="button" className="cr-iconpick__btn" onClick={() => setPicking((o) => !o)} aria-expanded={picking} aria-label="Choose icon">
              <SkillArt skill={{ icon: form.icon, value: kind === 'positive' ? 1 : -1 }} className="cr-art cr-art--lg" />
            </button>
          </div>
          <label className="cr-field">
            <span>Name</span>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoFocus maxLength={60} />
          </label>
          <label className="cr-field cr-field--num">
            <span>Points</span>
            <select value={Math.abs(form.value)} onChange={(e) => setForm({ ...form, value: Number(e.target.value) })}>
              {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{kind === 'positive' ? `+${n}` : `−${n}`}</option>)}
            </select>
          </label>
        </div>
        {picking && <IconGrid value={form.icon} onPick={(icon) => { setForm({ ...form, icon }); setPicking(false) }} />}
        <div className="cr-form__actions">
          {form.id && <button type="button" className="cr-btn cr-btn--danger" onClick={removeSkill}><Icon.trash />Delete</button>}
          <span className="cr-spacer" />
          <button type="button" className="cr-btn" onClick={() => setForm(null)}>Cancel</button>
          <button type="submit" className="cr-btn cr-btn--primary">Save</button>
        </div>
      </form>
    )
  }

  return (
    <>
      <div className="cr-tabs">
        <button className={kind === 'positive' ? 'is-active' : ''} onClick={() => setKind('positive')}>Positive</button>
        <button className={kind === 'negative' ? 'is-active' : ''} onClick={() => setKind('negative')}>Needs work</button>
        <span className="cr-spacer" />
        {editable && !rulesOnly && (
          <button className={`cr-link ${editing ? 'is-on' : ''}`} onClick={() => setEditing((v) => !v)}>
            <Icon.pencil />{editing ? 'Done' : 'Edit'}
          </button>
        )}
      </div>
      <div className={`cr-skills ${editing ? 'is-editing' : ''}`}>
        {list.map((s) => (
          <button
            key={s.id}
            className="cr-skill"
            onClick={() => (editing ? setForm({ ...s }) : onGive(s))}
          >
            <span className={`cr-skill__val ${s.value < 0 ? 'is-neg' : ''}`}>{s.value > 0 ? `+${s.value}` : s.value}</span>
            <span className="cr-skill__icon"><SkillArt skill={s} className="cr-art cr-art--lg" /></span>
            <span className="cr-skill__name">{s.name}</span>
            {editing && <span className="cr-skill__edit"><Icon.pencil /></span>}
          </button>
        ))}
        {editable && (
          <button className="cr-skill cr-skill--add" onClick={() => setForm({ name: '', icon: '', value: kind === 'positive' ? 1 : -1 })}>
            <span className="cr-skill__plus"><Icon.plus /></span>
            <span className="cr-skill__name">New skill</span>
          </button>
        )}
      </div>
    </>
  )
}

// ── Testreszabás: név, avatar, eltávolítás ──
function Customize({ student, update, onClose, level = 0 }) {
  const [first, setFirst] = useState(student.first)
  const [last, setLast] = useState(student.last)
  const [nick, setNick] = useState(student.nick || '')

  const save = (e) => {
    e.preventDefault()
    if (!first.trim()) return
    update((d) => ({ ...d, students: d.students.map((s) => (s.id === student.id ? { ...s, first: first.trim(), last: last.trim(), nick: nick.trim() } : s)) }))
    onClose()
  }
  const remove = () => {
    if (!window.confirm(`Remove ${fullName(student)} from the class? Their points will be deleted too.`)) return
    update((d) => ({
      ...d,
      students: d.students.filter((s) => s.id !== student.id),
      events: d.events.filter((e) => e.s !== student.id),
      groups: d.groups.map((g) => ({ ...g, ids: g.ids.filter((id) => id !== student.id) })),
      avoid: d.avoid.filter(([a, b]) => a !== student.id && b !== student.id),
    }))
    onClose()
  }

  return (
    <form className="cr-form" onSubmit={save}>
      <p className="cr-muted">{nameOf(student)}’s avatar: Class → Avatars.</p>
      <div className="cr-form__row">
        <label className="cr-field"><span>Surname</span><input value={last} onChange={(e) => setLast(e.target.value)} maxLength={40} /></label>
        <label className="cr-field"><span>First name</span><input value={first} onChange={(e) => setFirst(e.target.value)} maxLength={40} required /></label>
        <label className="cr-field"><span>Nickname <small>(optional)</small></span><input value={nick} onChange={(e) => setNick(e.target.value)} maxLength={30} placeholder="Shown in class" /></label>
      </div>
      <div className="cr-form__actions">
        <button type="button" className="cr-btn cr-btn--danger" onClick={remove}><Icon.trash />Remove from class</button>
        <span className="cr-spacer" />
        <button type="submit" className="cr-btn cr-btn--primary">Save</button>
      </div>
    </form>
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

// ── Házi feladat ellenőrzése (Homework review) – két lépésben ──
// 1. Kik csinálták meg? (mindenki / bizonyos diákok)  2. A többiek nem – kivéve, akit felmentesz.
export function HomeworkWizard({ doc, presentIds, preselect = [], onSave, onClose }) {
  const present = sortStudents(doc.students.filter((s) => presentIds.includes(s.id)))
  const absentees = sortStudents(doc.students.filter((s) => !presentIds.includes(s.id)))
  const AbsentCards = () => absentees.map((s) => (
    <span key={s.id} className="cr-pick is-absentee" aria-label={`${pickName(s, doc.students)} – absent`}>
      <Avatar a={s.avatar} /><span className="cr-name"><small>{s.last || '\u00a0'}</small><b>{nameOf(s)}</b></span><i className="cr-pick__mark is-abs">absent</i>
    </span>
  ))
  const [step, setStep] = useState(1)
  const [done, setDone] = useState(() => new Set(preselect))
  const [bonus, setBonus] = useState({}) // id → { perfect, extra }
  const rest = present.filter((s) => !done.has(s.id))
  const doneList = present.filter((s) => done.has(s.id))
  const flip = (id, k) => setBonus((b) => ({ ...b, [id]: { ...b[id], [k]: !b[id]?.[k] } }))
  const finish = () => onSave([...done], missing.map((s) => s.id), doneSkill, missSkill,
    Object.keys(bonus).filter((id) => bonus[id]?.perfect && done.has(id)), Object.keys(bonus).filter((id) => bonus[id]?.extra && done.has(id)))
  const hasPerfect = ruleHas(doc, 'hwreview', 'perfect_hw'), hasExtra = ruleHas(doc, 'hwreview', 'extra_hw')
  const toBonus = () => (done.size && (hasPerfect || hasExtra) ? setStep(3) : finish())
  const missing = rest // akik nem jelölték „kész”-nek, azok nem csinálták meg (nincs külön ellenpróba)
  const perfectSk = skillByKey(doc, 'perfect_hw'), extraSk = skillByKey(doc, 'extra_hw')
  const pts = (k) => (k ? (k.value > 0 ? `+${k.value}` : String(k.value)) : '')
  const toggle = (_set, setter, id) => setter((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n })
  const doneSkill = findSkill(doc.skills?.positive, /homework done|elkészített házi/i) || { id: 'hw-done', name: 'Homework done', icon: '👍', value: 2 }
  const missSkill = findSkill(doc.skills?.negative, /no homework|nincs házi/i) || { id: 'hw-missing', name: 'No homework', icon: '🗑️', value: -2 }

  return (
    <Sheet title="Check homework" onClose={onClose} className="cr-hwwiz">
      <ol className="cr-hwwiz__steps">
        <li className={step === 1 ? 'is-current' : 'is-done'}>1. Who did it?</li>
        <li className={step === 3 ? 'is-current' : ''}>2. Bonus</li>
      </ol>

      {step === 3 ? (
        <>
          <p className="cr-hwwiz__q">Bonus points?</p>
          <div className="cr-attlist">
            {doneList.map((s) => (
              <div key={s.id} className="cr-attrow is-present">
                <Avatar a={s.avatar} />
                <b>{pickName(s, doc.students)}</b>
                <div className="cr-attrow__seg">
                  {hasPerfect && <button className={bonus[s.id]?.perfect ? 'is-on is-bonus' : ''} onClick={() => flip(s.id, 'perfect')} aria-pressed={Boolean(bonus[s.id]?.perfect)}><Art name="perfect_hw" className="cr-art cr-art--xs" /> {perfectSk?.name || 'Perfect'} <b>{pts(perfectSk)}</b></button>}
                  {hasExtra && <button className={bonus[s.id]?.extra ? 'is-on is-bonus' : ''} onClick={() => flip(s.id, 'extra')} aria-pressed={Boolean(bonus[s.id]?.extra)}><Art name="extra_hw" className="cr-art cr-art--xs" /> {extraSk?.name || 'Extra'} <b>{pts(extraSk)}</b></button>}
                </div>
              </div>
            ))}
          </div>
          <div className="cr-form__actions">
            <button className="cr-btn" onClick={() => setStep(1)}>Back</button>
            <span className="cr-spacer" />
            <button className="cr-btn cr-btn--primary" onClick={finish}>Save</button>
          </div>
        </>
      ) : step === 1 ? (
        <>
          <p className="cr-hwwiz__q">Who did their homework?</p>
          <div className="cr-hwwiz__quick">
            <button className="cr-btn cr-btn--sm" onClick={() => setDone(new Set(present.map((s) => s.id)))}>Everyone</button>
            <button className="cr-btn cr-btn--sm" onClick={() => setDone(new Set())}>Nobody</button>
            <span className="cr-muted">{done.size} / {present.length} selected</span>
          </div>
          <div className="cr-pickgrid">
            {present.map((s) => (
              <button type="button" key={s.id} className={`cr-pick ${done.has(s.id) ? 'is-active is-yes' : ''}`} onClick={() => toggle(done, setDone, s.id)} aria-pressed={done.has(s.id)}>
                <Avatar a={s.avatar} /><span className="cr-name"><small>{s.last || '\u00a0'}</small><b>{nameOf(s)}</b></span>
                {done.has(s.id) && <i className="cr-pick__mark is-yes">✓</i>}
              </button>
            ))}
            <AbsentCards />
          </div>
          <div className="cr-form__actions">
            <span className="cr-spacer" />
            <button className="cr-btn" onClick={onClose}>Cancel</button>
            <button className="cr-btn cr-btn--primary" onClick={toBonus}>{done.size && (hasPerfect || hasExtra) ? 'Next' : 'Save'}</button>
          </div>
        </>
      ) : null}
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

// ── Pontadás csoportonként / páronként: csoport kiválasztása → pont (alapból 1×, ±) → Add → következő csoport ──
function UnitAward({ doc, skill, sets, presentIds, onAward, onBack, onClose }) {
  const [setId, setSetId] = useState(sets[0].id)
  const set = sets.find((x) => x.id === setId) || sets[0]
  const [cur, setCur] = useState(set.units[0]?.id || null)
  const [times, setTimes] = useState(1)
  const [given, setGiven] = useState({}) // `${setId}:${unitId}` → összes adott pont
  const unit = set.units.find((u) => u.id === cur) || null
  const byId = Object.fromEntries(doc.students.map((s) => [s.id, s]))
  const pts = skill.value * times
  const sign = (n) => (n > 0 ? `+${n}` : `${n}`)
  const pickSet = (id) => { setSetId(id); setCur(sets.find((x) => x.id === id)?.units[0]?.id || null); setTimes(1) }
  const add = () => {
    if (!unit) return
    const ids = unit.ids.filter((id) => presentIds.includes(id))
    if (!ids.length) return
    onAward(skill, ids, unit.label, times > 1 ? Object.fromEntries(ids.map((id) => [id, times])) : null)
    const k = `${set.id}:${unit.id}`
    setGiven((g) => ({ ...g, [k]: (g[k] || 0) + pts }))
    // a következő, még pont nélküli csoport/pár
    const i = set.units.findIndex((u) => u.id === unit.id)
    const rest = [...set.units.slice(i + 1), ...set.units.slice(0, i)]
    const next = rest.find((u) => !given[`${set.id}:${u.id}`])
    if (next) setCur(next.id)
    setTimes(1)
  }
  return (
    <div className="cr-uaward">
      {sets.length > 1 && (
        <label className="cr-field cr-uaward__set"><span>From</span>
          <select value={set.id} onChange={(e) => pickSet(e.target.value)}>
            {sets.map((x) => <option key={x.id} value={x.id}>{x.label} ({x.units.length})</option>)}
          </select>
        </label>
      )}
      <label className="cr-field cr-uaward__pick"><span>{set.label.replace(/s$/, '')}</span>
        <select value={cur || ''} onChange={(e) => { setCur(e.target.value); setTimes(1) }}>
          {set.units.map((u) => {
            const g = given[`${set.id}:${u.id}`]
            return <option key={u.id} value={u.id}>{g ? '✓ ' : ''}{u.label}{g ? ` (${sign(g)})` : ''}</option>
          })}
        </select>
      </label>
      {unit && (
        <div className="cr-uaward__card">
          <ul className="cr-uaward__members">
            {unit.ids.map((id) => byId[id]).filter(Boolean).map((s) => {
              const away = !presentIds.includes(s.id)
              return <li key={s.id} className={away ? 'is-absent' : ''}><Avatar a={s.avatar} /><span>{pickName(s, doc.students)}</span>{away && <small>absent</small>}</li>
            })}
          </ul>
          <div className="cr-uaward__row">
            <span className="cr-times" title="How many times the points are given to each member">
              <button type="button" className="cr-iconbtn" aria-label="Fewer points" onClick={() => setTimes((n) => Math.max(1, n - 1))} disabled={times <= 1}>−</button>
              <b className={`cr-uaward__pts ${pts < 0 ? 'is-neg' : 'is-pos'}`}>{sign(pts)}</b>
              <button type="button" className="cr-iconbtn" aria-label="More points" onClick={() => setTimes((n) => Math.min(20, n + 1))}>+</button>
            </span>
            <span className="cr-spacer" />
            <button type="button" className="cr-btn cr-btn--primary" onClick={add}><Icon.plus />Add {sign(pts)} to {unit.label}</button>
          </div>
        </div>
      )}
      {Object.keys(given).length > 0 && (
        <p className="cr-uaward__done">
          {set.units.filter((u) => given[`${set.id}:${u.id}`]).map((u) => <span key={u.id}>✓ {u.label} {sign(given[`${set.id}:${u.id}`])}</span>)}
        </p>
      )}
      <div className="cr-form__actions">
        {onBack && <button className="cr-btn" onClick={onBack}>Back</button>}
        <span className="cr-spacer" />
        <button className="cr-btn cr-btn--primary" onClick={onClose}>Done</button>
      </div>
    </div>
  )
}

// ── Pontadás egy lépéshez – két lépésben (mint a jelenlét és a házi) ──
// 1. Mi­ért? (a lépéshez megadott pontok)  2. Ki kapja? (a hiányzók halványan, nem választhatók)
export function PointsWizard({ doc, skills, stepTitle, presentIds, preselect = [], units = null, unitLabel = 'group', unitSets = null, onAward, onSave, onClose }) {
  // csoportonként / páronként: a mentett csoportok és a padtársak közül választva, egyenként hozzáadva
  const sets = (unitSets || (units ? [{ id: unitLabel, label: unitLabel === 'pair' ? 'Pairs' : 'Groups', units }] : []))
    .map((x) => ({ ...x, units: x.units.filter((u) => u.ids.some((id) => presentIds.includes(id))) })).filter((x) => x.units.length)
  const [byUnit, setByUnit] = useState(() => Boolean(onAward) && sets.length > 0 && !preselect.length)
  const [skill, setSkill] = useState(skills.length === 1 ? skills[0] : null)
  const [who, setWho] = useState(() => new Set(preselect.filter((id) => presentIds.includes(id))))
  // „Összesítve”: a feladatsor végén megszámolt hibátlan megoldások – diákonként a darabszám × a tétel pontja
  // csak a hibátlan feladatmegoldásra (Perfect solution / class task): alapból be van kapcsolva
  const canTally = Boolean(skill) && (skill.key === 'perfect_task' || /perfect (class task|solution)|hibátlan órai/i.test(skill.name || ''))
  const [tallyOn, setTallyOn] = useState(null) // null: a „Perfect solution” alapból egyenként, a többi egységesen
  const tally = tallyOn ?? canTally
  // minden kijelöltnek ugyanannyi alkalom (pl. ×3 = háromszoros pont egyszerre)
  const [times, setTimes] = useState(1)
  const [counts, setCounts] = useState(() => Object.fromEntries(preselect.filter((id) => presentIds.includes(id)).map((id) => [id, 1])))
  const setCount = (id, n) => setCounts((c) => ({ ...c, [id]: Math.max(0, Math.min(99, n || 0)) }))
  const present = sortStudents(doc.students.filter((s) => presentIds.includes(s.id)))
  const absentees = sortStudents(doc.students.filter((s) => !presentIds.includes(s.id)))
  const tallyIds = present.filter((s) => (counts[s.id] || 0) > 0).map((s) => s.id)
  const tallyTotal = tallyIds.reduce((t, id) => t + counts[id], 0)
  const toggle = (id) => setWho((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n })
  const pos = skills.filter((k) => k.value > 0)
  const neg = skills.filter((k) => k.value < 0)
  // „Kiváló megoldások – összesítve”: a hibátlan megoldások a végén összeszámolva, diákonként eltérő darabszámmal
  const isPerfect = (k) => k.key === 'perfect_task' || /perfect (class task|solution)|hibátlan órai/i.test(k.name || '')
  const perfect = skills.find(isPerfect) || skillByKey(doc, 'perfect_task') || { id: 'perfect-task', name: 'Perfect solution', icon: '🎯', value: 1 }

  return (
    <Sheet title="Give points" onClose={onClose} className="cr-hwwiz cr-ptwiz">
      <p className="cr-ptwiz__step">{stepTitle}</p>
      <ol className="cr-hwwiz__steps">
        <li className={!skill ? 'is-current' : 'is-done'}>1. What for?</li>
        <li className={skill ? 'is-current' : ''}>2. Who?</li>
      </ol>
      {!skill ? (
        <>
          <p className="cr-hwwiz__q">What for?</p>
          <div className="cr-skills cr-skills--sm">
            <button className="cr-skill cr-skill--sum" onClick={() => { setSkill(perfect); setTallyOn(true) }} title="Count each student's excellent solutions, then enter the totals">
              <span className="cr-skill__val">Σ</span>
              <span className="cr-skill__icon"><SkillArt skill={perfect} className="cr-art cr-art--lg" /></span>
              <span className="cr-skill__name">Excellent solutions – add up</span>
            </button>
            {[...pos, ...neg].filter((k) => k.id !== perfect.id).map((k) => (
              <button key={k.id} className="cr-skill" onClick={() => setSkill(k)}>
                <span className={`cr-skill__val ${k.value < 0 ? 'is-neg' : ''}`}>{k.value > 0 ? `+${k.value}` : k.value}</span>
                <span className="cr-skill__icon"><SkillArt skill={k} className="cr-art cr-art--lg" /></span>
                <span className="cr-skill__name">{k.name}</span>
              </button>
            ))}
          </div>
          <div className="cr-form__actions"><span className="cr-spacer" /><button className="cr-btn" onClick={onClose}>Cancel</button></div>
        </>
      ) : (
        <>
          <p className="cr-hwwiz__q"><SkillArt skill={skill} className="cr-art cr-art--md" /> {skill.name} <b className={skill.value < 0 ? 'is-neg' : 'is-pos'}>{skill.value > 0 ? `+${skill.value}` : skill.value}</b> – who?</p>
          {sets.length > 0 && onAward && (
            <div className="cr-seg cr-ptwiz__mode" role="tablist" aria-label="Give points to">
              <button role="tab" aria-selected={byUnit} className={byUnit ? 'is-active' : ''} onClick={() => setByUnit(true)}>By group / pair</button>
              <button role="tab" aria-selected={!byUnit} className={!byUnit ? 'is-active' : ''} onClick={() => setByUnit(false)}>Pick students</button>
            </div>
          )}
          {byUnit && sets.length > 0 && onAward ? (
            <UnitAward doc={doc} skill={skill} sets={sets} presentIds={presentIds} onAward={onAward} onBack={skills.length > 1 ? () => setSkill(null) : null} onClose={onClose} />
          ) : (<>
          <div className="cr-hwwiz__quick">
            {!tally && <button className="cr-btn cr-btn--sm" onClick={() => setWho(new Set(present.map((s) => s.id)))}>Everyone</button>}
            {!tally && <button className="cr-btn cr-btn--sm" onClick={() => setWho(new Set())}>Nobody</button>}
            {!tally && <span className="cr-muted">{who.size} / {present.length} selected</span>}
            {tally && <span className="cr-muted">{tallyIds.length} students · {tallyTotal} in total</span>}
            <button type="button" className={`cr-btn cr-btn--sm cr-tallybtn ${tally ? 'is-on' : ''}`} aria-pressed={tally}
              title="Give a different number of points to each student (e.g. the flawless solutions counted at the end)"
              onClick={() => { if (!tally) setCounts((c) => ({ ...Object.fromEntries([...who].map((id) => [id, times])), ...c })); setTallyOn(!tally) }}>Different for each student</button>
            {!tally && (
              <span className="cr-times" title="How many times the points are given to each selected student">
                <span className="cr-muted">Times</span>
                <button type="button" className="cr-iconbtn cr-iconbtn--sm" aria-label="Fewer times" onClick={() => setTimes((n) => Math.max(1, n - 1))} disabled={times <= 1}>−</button>
                <b>{times}</b>
                <button type="button" className="cr-iconbtn cr-iconbtn--sm" aria-label="More times" onClick={() => setTimes((n) => Math.min(20, n + 1))}>+</button>
              </span>
            )}
          </div>
          {tally && (
            <ul className="cr-tally">
              {present.map((s) => {
                const n = counts[s.id] || 0
                return (
                  <li key={s.id} className={n > 0 ? 'is-on' : ''}>
                    <Avatar a={s.avatar} /><span className="cr-name"><small>{s.last || '\u00a0'}</small><b>{nameOf(s)}</b></span>
                    <span className="cr-tally__step">
                      <button type="button" className="cr-iconbtn cr-iconbtn--sm" aria-label={`Fewer for ${nameOf(s)}`} onClick={() => setCount(s.id, n - 1)} disabled={!n}>−</button>
                      <input type="number" inputMode="numeric" min="0" max="99" value={n || ''} placeholder="0" aria-label={`Number for ${nameOf(s)}`} onChange={(e) => setCount(s.id, parseInt(e.target.value, 10))} />
                      <button type="button" className="cr-iconbtn cr-iconbtn--sm" aria-label={`More for ${nameOf(s)}`} onClick={() => setCount(s.id, n + 1)}>+</button>
                    </span>
                    <i className={`cr-pick__mark ${skill.value < 0 ? 'is-no' : 'is-yes'}`}>{n > 0 ? (skill.value * n > 0 ? `+${skill.value * n}` : skill.value * n) : '–'}</i>
                  </li>
                )
              })}
            </ul>
          )}
          {!tally && units?.length > 0 && (
            <div className="cr-units">
              {units.map((u) => {
                const ids = u.ids.filter((id) => presentIds.includes(id))
                const on = ids.length > 0 && ids.every((id) => who.has(id))
                return (
                  <button key={u.id} className={`cr-unit ${on ? 'is-on' : ''}`} disabled={!ids.length}
                    onClick={() => setWho((p) => { const n = new Set(p); ids.forEach((id) => (on ? n.delete(id) : n.add(id))); return n })}>
                    <b>{u.label}</b>
                    <span>{u.ids.map((id) => doc.students.find((s) => s.id === id)).filter(Boolean).map((s) => pickName(s, doc.students)).join(', ')}</span>
                  </button>
                )
              })}
            </div>
          )}
          {!tally && units && !units.length && <p className="cr-hint">No {unitLabel}s yet – pick students below.</p>}
          {!tally && <div className={`cr-pickgrid ${units?.length ? 'cr-pickgrid--sub' : ''}`}>
            {present.map((s) => (
              <button type="button" key={s.id} className={`cr-pick ${who.has(s.id) ? `is-active ${skill.value < 0 ? 'is-no' : 'is-yes'}` : ''}`} onClick={() => toggle(s.id)} aria-pressed={who.has(s.id)}>
                <Avatar a={s.avatar} /><span className="cr-name"><small>{s.last || '\u00a0'}</small><b>{nameOf(s)}</b></span>
                {who.has(s.id) && <i className={`cr-pick__mark ${skill.value < 0 ? 'is-no' : 'is-yes'}`}>{skill.value * times > 0 ? `+${skill.value * times}` : skill.value * times}</i>}
              </button>
            ))}
            {absentees.map((s) => (
              <span key={s.id} className="cr-pick is-absentee"><Avatar a={s.avatar} /><span className="cr-name"><small>{s.last || '\u00a0'}</small><b>{nameOf(s)}</b></span><i className="cr-pick__mark is-abs">absent</i></span>
            ))}
          </div>}
          <div className="cr-form__actions">
            {skills.length > 1 && <button className="cr-btn" onClick={() => setSkill(null)}>Back</button>}
            <span className="cr-spacer" />
            {tally
              ? <button className="cr-btn cr-btn--primary" disabled={!tallyIds.length} onClick={() => onSave(skill, tallyIds, counts)}>Save</button>
              : <button className="cr-btn cr-btn--primary" disabled={!who.size} onClick={() => onSave(skill, [...who], times > 1 ? Object.fromEntries([...who].map((id) => [id, times])) : null)}>Save</button>}
          </div>
          </>)}
        </>
      )}
    </Sheet>
  )
}

// ── Class panel: pontszabályok – munkaformánként / lépésenként: név, pont és ikon helyben módosítható,
// tétel levehető, új vagy meglévő tétel hozzáadható. A Homework review és az Attendance kötött folyamat,
// ott csak a meglévő tételek módosíthatók. Ugyanaz a tétel több helyen is szerepelhet (pl. Pair és Group work).
export function PointRules({ doc, update }) {
  const all = [...(doc.skills?.positive || []), ...(doc.skills?.negative || [])]
  const [icon, setIcon] = useState(null) // `${ctx}:${skillId}` vagy `${ctx}:new`
  const [adding, setAdding] = useState(null) // ctx
  const [form, setForm] = useState(null) // { pick, name, sign, value, icon }
  const setSkill = (id, patch) => update((d) => ({
    ...d,
    skills: {
      positive: d.skills.positive.map((k) => (k.id === id ? { ...k, ...patch } : k)),
      negative: d.skills.negative.map((k) => (k.id === id ? { ...k, ...patch } : k)),
    },
  }))
  const idsOf = (d, ctx) => ruleSkills(d, ctx).map((k) => k.id)
  const remove = (ctx, k) => {
    if (!window.confirm(`Remove “${k.name}” from ${RULE_LABELS[ctx]}? Points already given stay.`)) return
    update((d) => {
      const pointRules = { ...(d.pointRules || {}), [ctx]: idsOf(d, ctx).filter((id) => id !== k.id) }
      // egy saját (nem alap) tétel, amely sehol máshol nem szerepel, a listából is törlődik
      const used = Object.keys(POINT_RULES).some((c) => idsOf({ ...d, pointRules }, c).includes(k.id))
      const skills = !k.key && !used
        ? { positive: d.skills.positive.filter((x) => x.id !== k.id), negative: d.skills.negative.filter((x) => x.id !== k.id) }
        : d.skills
      return { ...d, skills, pointRules }
    })
  }
  // kötött lépésnél a törölt alapértelmezett tétel visszatehető (az alapsorrendben)
  const restore = (ctx, k) => update((d) => {
    const order = POINT_RULES[ctx]
    const ids = [...idsOf(d, ctx), k.id]
    const all2 = [...(d.skills?.positive || []), ...(d.skills?.negative || [])]
    ids.sort((a, b) => order.indexOf(all2.find((x) => x.id === a)?.key) - order.indexOf(all2.find((x) => x.id === b)?.key))
    return { ...d, pointRules: { ...(d.pointRules || {}), [ctx]: ids } }
  })
  const closeAdd = () => { setAdding(null); setForm(null); setIcon(null) }
  const openAdd = (ctx) => { setAdding(ctx); setIcon(null); setForm({ pick: 'new', name: '', sign: 1, value: 1, icon: 'art:star' }) }
  const saveAdd = (e) => {
    e.preventDefault()
    const ctx = adding
    if (form.pick === 'new') {
      const name = form.name.trim()
      if (!name) return
      const value = form.sign * Math.max(1, Math.min(10, Math.round(Number(form.value) || 1)))
      const item = { id: uid(), name: name.slice(0, 60), icon: form.icon, value }
      update((d) => ({
        ...d,
        skills: value > 0 ? { ...d.skills, positive: [...d.skills.positive, item] } : { ...d.skills, negative: [...d.skills.negative, item] },
        pointRules: { ...(d.pointRules || {}), [ctx]: [...idsOf(d, ctx), item.id] },
      }))
    } else {
      update((d) => ({ ...d, pointRules: { ...(d.pointRules || {}), [ctx]: [...idsOf(d, ctx).filter((id) => id !== form.pick), form.pick] } }))
    }
    closeAdd()
  }
  const flipSign = (sign) => {
    // az alapikon igazodik az előjelhez (csillag / figyelmeztetés), a kézzel választott marad
    const auto = form.icon === 'art:star' || form.icon === 'art:warning'
    setForm({ ...form, sign, icon: auto ? (sign > 0 ? 'art:star' : 'art:warning') : form.icon })
  }
  return (
    <div className="cr-rules">
      {Object.keys(POINT_RULES).map((ctx) => {
        const list = ruleSkills(doc, ctx)
        const fixed = RULE_FIXED.includes(ctx)
        const others = all.filter((k) => !list.some((x) => x.id === k.id))
        return (
          <section key={ctx} className="cr-rules__ctx">
            <h3>{RULE_LABELS[ctx]}</h3>
            {list.map((k) => (
              <div key={k.id} className="cr-rules__item">
                <div className="cr-rules__row">
                  <button type="button" className="cr-rules__icon" onClick={() => setIcon((o) => (o === `${ctx}:${k.id}` ? null : `${ctx}:${k.id}`))} aria-expanded={icon === `${ctx}:${k.id}`} aria-label={`Change icon of ${k.name}`} title="Change icon">
                    <SkillArt skill={k} className="cr-art cr-art--sm" />
                  </button>
                  <input className="cr-rules__name" value={k.name} maxLength={60} onChange={(e) => setSkill(k.id, { name: e.target.value })} aria-label="Name" />
                  <input className={`cr-rules__val ${k.value < 0 ? 'is-neg' : ''}`} type="number" min={k.value < 0 ? -10 : 1} max={k.value < 0 ? -1 : 10} value={k.value}
                    onChange={(e) => { const v = Math.min(10, Math.abs(Math.round(Number(e.target.value) || 0))); if (v) setSkill(k.id, { value: k.value < 0 ? -v : v }) }} aria-label="Points" />
                  <button type="button" className="cr-iconbtn cr-iconbtn--sm cr-rules__del" onClick={() => remove(ctx, k)} aria-label={`Remove ${k.name}`} title="Remove"><Icon.trash /></button>
                </div>
                {icon === `${ctx}:${k.id}` && <IconGrid value={k.icon} onPick={(ic) => { setSkill(k.id, { icon: ic }); setIcon(null) }} />}
              </div>
            ))}
            {fixed && (
              <>
                {POINT_RULES[ctx].filter((key) => !list.some((x) => x.key === key) && skillByKey(doc, key)).length > 0 && (
                  <div className="cr-rules__restore">
                    <span>Add back:</span>
                    {POINT_RULES[ctx].filter((key) => !list.some((x) => x.key === key)).map((key) => skillByKey(doc, key)).filter(Boolean).map((k) => (
                      <button key={k.id} type="button" className="cr-plan__restorebtn" onClick={() => restore(ctx, k)}><Icon.plus />{k.name}</button>
                    ))}
                  </div>
                )}
                <p className="cr-rules__note">Fixed step – you can rename, re-score or remove the items you don’t use; this step only gives points for the ones listed.</p>
              </>
            )}
            {!fixed && adding !== ctx && (
              <button type="button" className="cr-rules__addbtn" onClick={() => openAdd(ctx)}><Icon.plus />Add point</button>
            )}
            {!fixed && adding === ctx && form && (
              <form className="cr-rules__add" onSubmit={saveAdd}>
                <select value={form.pick} onChange={(e) => setForm({ ...form, pick: e.target.value })} aria-label="Point to add">
                  <option value="new">New point…</option>
                  {others.length > 0 && (
                    <optgroup label="Existing points">
                      {others.map((k) => <option key={k.id} value={k.id}>{k.name} ({k.value > 0 ? `+${k.value}` : k.value})</option>)}
                    </optgroup>
                  )}
                </select>
                {form.pick === 'new' && (
                  <div className="cr-rules__row">
                    <button type="button" className="cr-rules__icon" onClick={() => setIcon((o) => (o === `${ctx}:new` ? null : `${ctx}:new`))} aria-expanded={icon === `${ctx}:new`} aria-label="Choose icon" title="Choose icon">
                      <SkillArt skill={{ icon: form.icon, value: form.sign }} className="cr-art cr-art--sm" />
                    </button>
                    <input className="cr-rules__name is-new" value={form.name} maxLength={60} autoFocus placeholder="Name" onChange={(e) => setForm({ ...form, name: e.target.value })} aria-label="Name" />
                    <select className="cr-rules__sign" value={form.sign} onChange={(e) => flipSign(Number(e.target.value))} aria-label="Praise or needs work">
                      <option value={1}>+</option>
                      <option value={-1}>−</option>
                    </select>
                    <input className={`cr-rules__val ${form.sign < 0 ? 'is-neg' : ''}`} type="number" min={1} max={10} value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} aria-label="Points" />
                  </div>
                )}
                {form.pick === 'new' && icon === `${ctx}:new` && <IconGrid value={form.icon} onPick={(ic) => { setForm({ ...form, icon: ic }); setIcon(null) }} />}
                <div className="cr-rules__addbar">
                  <button type="button" className="cr-btn cr-btn--sm" onClick={closeAdd}>Cancel</button>
                  <button type="submit" className="cr-btn cr-btn--sm cr-btn--primary" disabled={form.pick === 'new' && !form.name.trim()}>Add</button>
                </div>
              </form>
            )}
          </section>
        )
      })}
      {/* az Attendance alatt: szaggatott vonallal leválasztott, külön blokk */}
      <div className="cr-rules__divider" role="separator" />
      <section className="cr-rules__ctx cr-rules__privs">
        <h3>Privileges <small className="cr-muted">· unlock at a level, no points spent</small></h3>
        <PrivilegeEditor doc={doc} update={update} />
      </section>
    </div>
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
function ClassAvatars({ doc, update }) {
  return (
    <div className="cr-classav">
      <h3 className="cr-settings__h">Style <small className="cr-muted">· for this class</small></h3>
      <AvatarThemePicker value={doc.avatarTheme || 'monsters'} onChange={(t) => update((d) => ({ ...d, avatarTheme: t }))} />
      <h3 className="cr-settings__h">Student avatars <small className="cr-muted">· pick a student to change their avatar</small></h3>
      <StudentAvatars doc={doc} update={update} />
    </div>
  )
}
function StudentAvatars({ doc, update }) {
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
