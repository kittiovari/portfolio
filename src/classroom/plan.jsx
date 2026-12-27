import { useEffect, useRef, useState } from 'react'
import LessonCalendar from './lessoncal.jsx'
import { createPortal } from 'react-dom'
import { Reorder, useDragControls } from 'framer-motion'
import { Sheet, Icon } from './ui.jsx'
import { Art, SkillArt, fileArt, stepArt } from './art.jsx'
import { KretaSheet } from './kreta.jsx'
import { YearPanel, FilesPanel, AccessPanel, DeleteClassPanel } from './upkeep.jsx'
import { ExtraTaskSetup, taskIdOf, isCurrent, CurrentTag } from './extratask.jsx'
import { PlanCopy } from './plancopy.jsx'
import { PlanPaste, PasteIcon } from './planpasteui.jsx'
import { TrophyIcon } from './podium.jsx'
import { BankPicker, BankSheet, BankIcon, ArchiveIcon, SleepIcon, TrayIcon } from './bank.jsx'
import { TimetableGrid, useOtherSchedules, toggleSlot, toggleHistSlot } from './timetable.jsx'
import { RichText, FormatBar, EnglishCheck, fmtKeys } from './richtext.jsx'
import { StepsEditor, hasSteps } from './steps.jsx'
import { QuizletSettings, TestsSettings } from './quizletui.jsx'
import { helpersOn, quizletOn, testsOnLesson, testKindLabel } from './quizlet.js'
import {
  ORG_FORMS, sortedHist, WEEKDAYS, addMinutes, dayKey, getPlan, lessonLabel, lessonTimeline, newItem, nextLessonKey, splitKey, tagOf, uid, previousHomework, withSkeleton, ROLE_LABELS, isHomeworkItem, newHomeworkItem, homeworkNumbers, TASK_TAGS, plannedKeys, stepSkills, BELLS, isShortDay, lessonStart, lessonLength, breakOn, moveToNext, undoMove, nextKeyAfter, parkItem, unparkLast, ruleHas, nameOf, sortStudents,
} from './model.js'
import Avatar from './Avatar.jsx'
import { LessonNotes } from './notes.jsx'

/*
  Óraterv – osztályonként, naponként (előre több alkalomra is).
  Kártyák (bemelegítés / feladat / házi feladat) skill-címkékkel és
  forrásokkal: link, kép/képernyőkép, hangfájl, dokumentum.
  A fájlok titkosítva a szerverre kerülnek (/api/classfile), és csak az
  osztály jelszavával vagy tanárként érhetők el.
*/

// ── Dátum-segédek ──
const parseDay = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d) }
export const dayLabel = (k, opts = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }) => parseDay(k).toLocaleDateString('en-GB', opts)

// ── Fájlok ──
export const fileUrl = (cls, id) => `/api/classfile/${cls}/${id}`
const MAX_UPLOAD = 5.5 * 1024 * 1024
const EXT_TYPES = {
  pdf: 'application/pdf', mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', ogg: 'audio/ogg',
  mp4: 'video/mp4', webm: 'video/webm', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp',
  doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  odt: 'application/vnd.oasis.opendocument.text', txt: 'text/plain', zip: 'application/zip',
}
const typeOf = (f) => f.type || EXT_TYPES[(f.name || '').split('.').pop().toLowerCase()] || 'application/octet-stream'

// Nagy képek (pl. képernyőképek) kicsinyítése feltöltés előtt
async function prepare(file) {
  let type = typeOf(file)
  let name = file.name || 'file'
  if (/^image\/(png|jpeg|webp)$/.test(type) && file.size > 350 * 1024 && window.createImageBitmap) {
    try {
      const bmp = await createImageBitmap(file)
      const scale = Math.min(1, 1800 / Math.max(bmp.width, bmp.height))
      const c = document.createElement('canvas')
      c.width = Math.round(bmp.width * scale)
      c.height = Math.round(bmp.height * scale)
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height)
      const blob = await new Promise((r) => c.toBlob(r, 'image/webp', 0.86))
      if (blob && blob.size < file.size) { file = blob; type = 'image/webp'; name = name.replace(/\.\w+$/, '') + '.webp' }
    } catch { /* marad az eredeti */ }
  }
  if (/^image\.(png|webp)$/i.test(name)) name = `screenshot-${new Date().toLocaleTimeString('en-GB').replace(/:/g, '')}.${name.split('.').pop()}`
  return { body: file, type, name }
}

export async function uploadFile(cls, file) {
  const { body, type, name } = await prepare(file)
  if (body.size > MAX_UPLOAD) throw new Error(`“${name}” is too large (max 5.5 MB). Use a link for large video/audio files.`)
  const res = await fetch(`/api/classfile/${cls}`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': type, 'X-File-Name': encodeURIComponent(name) },
    body,
  })
  if (res.status === 415) throw new Error(`“${name}”: this file type can't be uploaded.`)
  if (!res.ok) throw new Error(`“${name}” couldn't be uploaded.`)
  const f = await res.json()
  return { id: uid(), type: 'file', fileId: f.id, name: f.name, mime: f.type, size: f.size }
}

// A fájl a tárolóban marad (más óra vagy egy archivált tanév is hivatkozhat rá);
// a nem használt fájlokat a Class settings → Files panelen lehet törölni.
const removeFile = () => {}

const normalizeUrl = (u) => {
  const s = u.trim()
  if (!s) return null
  try { return new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`).href } catch { return null }
}
const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, '') } catch { return u } }
// YouTube-azonosító (watch, youtu.be, shorts, embed)
export const ytId = (u) => { try { const x = new URL(u); if (/youtu\.be$/.test(x.hostname)) return x.pathname.slice(1).split('/')[0] || null; if (/youtube\.com$/.test(x.hostname)) return x.searchParams.get('v') || (x.pathname.match(/^\/(shorts|embed|live)\/([\w-]{6,})/) || [])[2] || null } catch { /* */ } return null }
const fmtSize = (b) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} kB`)

// Nagyítás: kép vagy PDF teljes méretben (a PDF-et a böngésző beépített nézegetője mutatja); Esc / háttér / X zár
function Lightbox({ url, mime, name, onClose }) {
  useEffect(() => {
    const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } }
    document.addEventListener('keydown', esc, true)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', esc, true); document.body.style.overflow = prev }
  }, [onClose])
  return createPortal(
    <div className="cr-lightbox" role="dialog" aria-label={name || 'Preview'} onClick={onClose}>
      <div className="cr-lightbox__bar" onClick={(e) => e.stopPropagation()}>
        <b>{name}</b>
        <span className="cr-spacer" />
        <a className="cr-btn cr-btn--sm" href={url} download={name || true}><Icon.download />Download</a>
        <button type="button" className="cr-iconbtn cr-iconbtn--sm" onClick={onClose} aria-label="Close"><Icon.close /></button>
      </div>
      <div className="cr-lightbox__body" onClick={(e) => e.stopPropagation()}>
        {mime.startsWith('image/') ? <img src={url} alt={name || ''} /> : <iframe src={url} title={name || 'PDF'} />}
      </div>
    </div>,
    document.body,
  )
}

// ── Forrás megjelenítése (tanár és diák is ezt látja): képek és PDF-ek kis előnézettel, kattintásra nagyítható ──
export function Resource({ r, cls, onRemove }) {
  const [view, setView] = useState(false)
  const url = r.type === 'file' ? fileUrl(cls, r.fileId) : r.url
  const mime = r.mime || ''
  const isImg = r.type === 'file' && mime.startsWith('image/')
  const isPdf = r.type === 'file' && mime === 'application/pdf'
  let body
  if (isImg) {
    body = <button type="button" className="cr-res__thumb" onClick={() => setView(true)} aria-label={`Open ${r.name || 'image'}`} title={r.name}><img src={url} alt={r.name || ''} loading="lazy" /></button>
  } else if (isPdf) {
    body = <button type="button" className="cr-res__thumb cr-res__thumb--pdf" onClick={() => setView(true)} aria-label={`Open ${r.name || 'PDF'}`} title={r.name}><Art name={fileArt(mime)} className="cr-art cr-art--md" /><b>PDF</b><span>{r.name}</span></button>
  } else if (r.type === 'file' && mime.startsWith('audio/')) {
    body = <div className="cr-res__audio"><span><Art name="headphones" className="cr-art cr-art--sm" />{r.name}</span><audio controls preload="none" src={url} /></div>
  } else if (r.type === 'file' && mime.startsWith('video/')) {
    body = <VideoRes url={url} name={r.name} />
  } else if (r.type === 'file') {
    body = (
      <a href={url} target="_blank" rel="noopener noreferrer" className="cr-res__chip">
        <Art name={fileArt(mime)} className="cr-art cr-art--sm" /><span className="cr-res__name">{r.name}</span>{r.size ? <small>{fmtSize(r.size)}</small> : null}
      </a>
    )
  } else if (ytId(url)) {
    // YouTube: bélyegkép + lejátszás jel, mint a Padleten
    body = (
      <a href={url} target="_blank" rel="noopener noreferrer" className="cr-res__yt" title={r.name || 'YouTube video'}>
        <img src={`https://i.ytimg.com/vi/${ytId(url)}/hqdefault.jpg`} alt="" loading="lazy" />
        <span className="cr-res__ytplay" aria-hidden="true"><Icon.play /></span>
        <span className="cr-res__ytname">{r.name && r.name !== hostOf(url) ? r.name : 'YouTube'}</span>
      </a>
    )
  } else {
    body = (
      <a href={url} target="_blank" rel="noopener noreferrer" className="cr-res__chip cr-res__chip--link cr-res__card">
        <img className="cr-res__fav" src={`https://www.google.com/s2/favicons?sz=64&domain=${hostOf(url)}`} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none' }} />
        <Art name="link" className="cr-art cr-art--sm" /><span className="cr-res__name">{r.name || hostOf(url)}</span><small>{hostOf(url)}</small>
      </a>
    )
  }
  return (
    <div className={`cr-res ${isImg || isPdf ? 'cr-res--thumb' : ''}`}>
      {body}
      {r.type === 'file' && (
        <a className="cr-iconbtn cr-iconbtn--sm cr-res__dl" href={url} download={r.name || true} aria-label={`Download ${r.name || 'file'}`} title="Download"><Icon.download /></a>
      )}
      {onRemove && <button type="button" className="cr-iconbtn cr-iconbtn--sm cr-res__rm" onClick={onRemove} aria-label={`Remove ${r.name || 'resource'}`}><Icon.close /></button>}
      {view && <Lightbox url={url} mime={mime} name={r.name} onClose={() => setView(false)} />}
    </div>
  )
}

// Videó: kattintásra töltődik be és indul – betöltetlenül a böngésző egy üres, szürke
// lejátszót rajzolt, ami a képernyő alján furcsa, „betöltetlen” sávnak látszott
function VideoRes({ url, name }) {
  const [on, setOn] = useState(false)
  if (on) return <video className="cr-res__video" controls autoPlay src={url} />
  return (
    <button type="button" className="cr-res__chip cr-res__chip--video" onClick={() => setOn(true)}>
      <span className="cr-res__play"><Icon.play /></span><span className="cr-res__name">{name || 'Video'}</span><small>video</small>
    </button>
  )
}

// Linkek a leírásban kattinthatók legyenek
export function Linkify({ text }) {
  const parts = String(text || '').split(/(https?:\/\/[^\s]+)/g)
  return parts.map((p, i) => (/^https?:\/\//.test(p) ? <a key={i} href={p} target="_blank" rel="noopener noreferrer">{hostOf(p)}</a> : p))
}

// ── Tanári szerkesztő ──
// Fix váz: 1. Warmer, 2. Homework review | saját feladatok (húzhatók) | Future homework, Self-reflection
// Az óraterv-szerkesztő ablaka; stepId esetén csak az adott lépést szerkeszti
export function PlanEditor(props) { return <PlanEditorBody {...props} /> }
export function PlanEditorBody({ doc, update, cls, onClose, onBack, onOpenSettings, initialKey, initialOpen = null, stepId = null }) {
  const timeline = lessonTimeline(doc)
  const hasSchedule = (doc.schedule || []).length > 0
  const [key, setKey] = useState(() => initialKey || nextLessonKey(doc) || dayKey())
  const [open, setOpen] = useState(initialOpen)
  const [busy, setBusy] = useState(0)
  const [error, setError] = useState('')
  const [copying, setCopying] = useState(false)
  const [pasting, setPasting] = useState(false)
  const plan = withSkeleton(getPlan(doc, key))
  const { date, time } = splitKey(key)
  const prevHw = previousHomework(doc, key)
  const length = lessonLength(doc, key)
  const start0 = lessonStart(doc, key)
  const short = time ? isShortDay(doc, date) : false
  const holiday = breakOn(doc, date)
  // az áthúzott (házi nélküli) Homework review nem számít bele az időbe
  // Homework review: csak ha az előző órán volt házi, vagy kézzel hozzáadták (forced – pl. helyettesítés után)
  const hwHidden = (it) => it.role === 'hwreview' && !prevHw && !it.forced
  const mins = (it) => (hwHidden(it) ? 0 : Number(it.minutes) || 0)
  const hwItem = plan.items.find((it) => it.role === 'hwreview')
  const total = plan.items.reduce((s, it) => s + mins(it), 0)
  const left = length - total
  // az óra menete: minden lépés egy listában, szabadon átrendezhető (a szorgalmi külön szekció)
  // az óra menete: minden lépés (a házik is) egy listában, szabadon átrendezhető;
  // a szorgalmi külön szekció
  const flow = plan.items.filter((it) => it.role !== 'extra' && !hwHidden(it))
  const dropped = (plan.drop || []).filter((r) => ROLE_LABELS[r])
  // a szorgalmi feladat nem része az óra menetének: külön szekció az óraterv alatt
  const extraItem = plan.items.find((it) => it.role === 'extra')

  const idx = timeline.indexOf(key)
  const step = (dir) => {
    setOpen(null)
    if (hasSchedule && timeline.length) {
      const i = idx >= 0 ? idx + dir : dir > 0 ? timeline.findIndex((k) => k > key) : timeline.filter((k) => k < key).length - 1
      if (timeline[i]) setKey(timeline[i])
      return
    }
    const d = new Date(`${date}T12:00`)
    d.setDate(d.getDate() + dir)
    setKey(dayKey(d))
  }
  const nextKey = nextLessonKey(doc)
  const upcoming = timeline // az egész tanév: a már megtartott órák is felvehetők / pótolhatók visszamenőleg

  const setPlan = (fn) => update((d) => {
    const next = withSkeleton(fn(withSkeleton(getPlan(d, key))))
    const plans = { ...(d.plans || {}), [key]: next }
    const today = { ...(d.today || {}) }
    if (time && plans[date] && key !== date) delete plans[date]
    delete today[date]
    return { ...d, plans, today }
  })
  const setItem = (id, patch) => setPlan((p) => ({ ...p, items: p.items.map((it) => (it.id === id ? { ...it, ...(typeof patch === 'function' ? patch(it) : patch) } : it)) }))
  const addItem = () => {
    const it = newItem()
    setPlan((p) => {
      const items = [...p.items]
      const at = ['homework', 'reflection'].map((r) => items.findIndex((x) => x.role === r)).find((x) => x >= 0)
      items.splice(at ?? items.length, 0, it) // a Next homework (vagy a Self-reflection) elé
      return { ...p, items }
    })
    setOpen(it.id)
  }
  // Bármelyik lépés törölhető. A fix lépés (Attendance, Warmer…) ennél az óránál kimarad
  // (plan.drop), és a lista alján egy kattintással visszatehető.
  const addHomework = () => {
    const it = newHomeworkItem()
    setPlan((p) => {
      const items = [...p.items]
      const after = open ? items.findIndex((x) => x.id === open) : -1
      const refl = items.findIndex((x) => x.role === 'reflection')
      items.splice(after >= 0 ? after + 1 : refl >= 0 ? refl : items.length, 0, it)
      return { ...p, items }
    })
    setOpen(it.id)
  }
  const removeItem = (it) => {
    const named = it.role === 'attendance' || it.role === 'reflection' ? '' : (it.aim || '').trim()
    const filled = Boolean(named || (it.activity || '').trim() || it.resources?.length || it.xt?.items?.length)
    if (filled && !window.confirm(`Delete “${it.aim || roleLabel(it) || 'this step'}”?${it.resources?.length ? ' (Its files stay in Class settings → Files.)' : ''}`)) return
    if (open === it.id) setOpen(null)
    setPlan((p) => ({
      ...p,
      items: p.items.filter((x) => x.id !== it.id),
      ...(it.role ? { drop: [...new Set([...(p.drop || []), it.role])] } : {}),
    }))
  }
  const restoreRole = (role) => setPlan((p) => ({ ...p, drop: (p.drop || []).filter((r) => r !== role) }))
  // a sorrend szabad: az óra menetének új sorrendje; a kimaradó (szorgalmi, rejtett review) lépések a helyükön
  const reorderFlow = (next) => setPlan((p) => {
    const inFlow = new Set(next.map((x) => x.id))
    let i = 0
    return { ...p, items: p.items.map((x) => (inFlow.has(x.id) ? next[i++] : x)) }
  })
  const addFiles = async (itemId, files) => {
    setError('')
    for (const f of files) {
      setBusy((n) => n + 1)
      try {
        const r = await uploadFile(cls, f)
        setItem(itemId, (it) => ({ resources: [...(it.resources || []), r] }))
      } catch (e) {
        setError(e.message)
      } finally {
        setBusy((n) => n - 1)
      }
    }
  }

  // a lépések BEFEJEZÉSÉNEK időpontja a teljes sorrend szerint (a percmező alatt látszik)
  const timed = flow
  let acc = 0
  const endOf = {}
  timed.forEach((it) => { acc += mins(it); endOf[it.id] = addMinutes(start0, acc) })
  const stepNo = Object.fromEntries(timed.map((it, i) => [it.id, i + 1]))

  const hwNo = homeworkNumbers(flow)
  const row = (it, extra = {}) => (
    <PlanRow
      key={it.id} item={it} step={stepNo[it.id]} start={endOf[it.id]} cls={cls} doc={doc} hwNo={hwNo[it.id]}
      maxMinutes={Math.max(0, length - (total - mins(it)))}
      review={it.role === 'hwreview' ? prevHw : undefined}
      open={open === it.id} onToggle={() => setOpen(open === it.id ? null : it.id)}
      onChange={(patch) => setItem(it.id, patch)}
      onFiles={(files) => addFiles(it.id, files)}
      {...extra}
    />
  )

  // Egyetlen lépés szerkesztése külön ablakban (az idővonal kártyájának Edit gombja)
  if (stepId) {
    const i = flow.findIndex((x) => x.id === stepId)
    const it = i >= 0 ? flow[i] : plan.items.find((x) => x.id === stepId)
    return (
      <Sheet title="Edit step" color="#E0B33A" icon={<Icon.pencil />} onClose={onClose} wide className="cr-sheet--darktext cr-plan cr-plan--xl cr-stepmodal">
        {!it ? <p className="cr-hint cr-hint--center">This step no longer exists.</p> : (
          <>
            <div className="cr-editing__head">
              <b>{i >= 0 ? `Step ${stepNo[it.id]} of ${flow.length}` : 'Extra task'} · {lessonLabel(key, { weekday: 'long', day: 'numeric', month: 'long' }, doc)}</b>
            </div>
            {error && <p className="cr-hint is-neg" role="alert">{error}</p>}
            {busy > 0 && <p className="cr-hint" role="status">Uploading… ({busy})</p>}
            <ol className="cr-prows cr-prows--middle">
              {row(it, {
                open: true, onToggle: () => {}, simple: true,
                onRemove: it.role === 'hwreview' && it.forced && !prevHw ? () => { setItem(it.id, { forced: false }); onClose() } : () => { removeItem(it); onClose() },
                onPark: (!it.role || it.role === 'warmer') && i >= 0 ? () => { update((d) => parkItem(d, key, it.id)); onClose() } : undefined,
              })}
            </ol>
            {onBack && <div className="cr-plan__copybar"><button type="button" className="cr-link" onClick={onBack}>Open the whole lesson plan →</button></div>}
          </>
        )}
      </Sheet>
    )
  }

  const content = (
    <>
      <div className="cr-plan__nav">
        <button className="cr-iconbtn" onClick={() => step(-1)} aria-label="Previous lesson"><Icon.back /></button>
        <div className="cr-plan__lesson">
          {hasSchedule ? (
            <LessonPicker
              doc={doc} value={key} nextKey={nextKey}
              options={upcoming.includes(key) ? upcoming : [key, ...upcoming]}
              planned={(k) => Boolean(doc.plans?.[k])}
              onChange={(k) => { setKey(k); setOpen(null) }}
            />
          ) : (
            <label className="cr-plan__date">
              <span>{lessonLabel(key, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
              <input type="date" value={date} onChange={(e) => e.target.value && setKey(e.target.value)} aria-label="Date" />
            </label>
          )}
        </div>
        <button className="cr-iconbtn" onClick={() => step(1)} aria-label="Next lesson"><Icon.next /></button>
      </div>
      {(time || holiday) && (
        <div className="cr-plan__daybar">
          {holiday && <span className="cr-plan__holiday"><Art name="holiday" className="cr-art cr-art--sm" /> {holiday.name || 'Break'} – no school</span>}
          {time && (
            <button className={`cr-plan__short ${short ? 'is-on' : ''}`} aria-pressed={short}
              onClick={() => update((d) => ({ ...d, shortDays: short ? (d.shortDays || []).filter((x) => x !== date) : [...new Set([...(d.shortDays || []), date])] }))}>
              <span className="cr-plan__switch" aria-hidden="true" />Shortened day (35 min)
            </button>
          )}
        </div>
      )}
      {!hasSchedule && (
        <p className="cr-hint cr-hint--center">
          Tip: add your weekly timetable in <button className="cr-link" onClick={onOpenSettings}>Class settings</button> to step from lesson to lesson.
        </p>
      )}

      {copying ? (
        <PlanCopy key={key} cls={cls} plan={plan} fromKey={key} doc={doc} update={update} onClose={() => setCopying(false)} />
      ) : pasting ? (
        <PlanPaste key={key} plan={plan} length={length} onApply={(fn) => { setOpen(null); setPlan(fn) }} onClose={() => setPasting(false)} />
      ) : (
        <div className="cr-plan__copybar">
          <button type="button" className="cr-btn cr-btn--sm" onClick={() => setPasting(true)} title="Paste a lesson plan, a warmer or a homework text generated in Claude"><PasteIcon className="cr-planpaste__icon" />Paste from Claude</button>
          <button type="button" className="cr-btn cr-btn--sm" onClick={() => setCopying(true)}><Art name="copy" className="cr-art cr-art--xs" />Copy plan</button>
        </div>
      )}

      <input className="cr-plan__title" value={plan.title || ''} placeholder="Lesson title, e.g. Unit 5 – Past simple"
        onChange={(e) => setPlan((p) => ({ ...p, title: e.target.value }))} aria-label="Lesson title" />

      <div className={`cr-timebar ${left < 0 ? 'is-over' : left === 0 ? 'is-full' : ''}`}>
        <div className="cr-timebar__track" aria-hidden="true">
          {flow.map((it) => (
            <span key={it.id} style={{ flexGrow: mins(it), background: typeColor(it) }} title={`${it.aim || roleLabel(it) || 'Step'} – ${it.minutes} min`} />
          ))}
          {left > 0 && <span className="cr-timebar__free" style={{ flexGrow: left }} />}
        </div>
        <span className="cr-timebar__text">
          <b>{total}</b> / {length} min{left >= 0 ? ' · ' : ''}{left > 0 ? `${left} min left` : left === 0 ? 'perfect fit ✓' : null}
        </span>
      </div>

      {error && <p className="cr-hint is-neg" role="alert">{error}</p>}
      {busy > 0 && <p className="cr-hint" role="status">Uploading… ({busy})</p>}

      {hwItem && hwHidden(hwItem) && (
        <button className="cr-link cr-plan__addhw" onClick={() => { setItem(hwItem.id, { forced: true }); setOpen(hwItem.id) }}>
          <Icon.plus />Add homework review <small>(no homework was set in the previous lesson – e.g. after a substitute lesson)</small>
        </button>
      )}
      <Reorder.Group as="ol" axis="y" values={flow} onReorder={reorderFlow} className="cr-prows cr-prows--middle">
        {flow.map((it, i) => row(it, {
          draggable: true,
          // a kézzel hozzáadott (előző házi nélküli) Homework review törlése = visszarejtés
          onRemove: it.role === 'hwreview' && it.forced && !prevHw ? () => setItem(it.id, { forced: false }) : () => removeItem(it),
          onPark: (!it.role || it.role === 'warmer') ? () => { if (open === it.id) setOpen(null); update((d) => parkItem(d, key, it.id)) } : undefined,
        }))}
      </Reorder.Group>
      <div className="cr-pcards__add">
        <button className="cr-btn cr-btn--primary" onClick={addItem}><Icon.plus />Add task</button>
        <button className="cr-btn" onClick={addHomework} title="Add homework – it goes after the open task (drag it anywhere); students see all homework of the lesson together"><Art name="homework" className="cr-art cr-art--sm" />Add homework</button>
      </div>
      <BankPicker doc={doc} update={update} lessonKey={key} />
      {dropped.length > 0 && (
        <div className="cr-plan__restore">
          <span>Add back:</span>
          {dropped.map((r) => <button key={r} type="button" className="cr-plan__restorebtn" onClick={() => restoreRole(r)}><Icon.plus />{ROLE_LABELS[r]}</button>)}
        </div>
      )}
      {extraItem && (
        <section className="cr-plan__extra" aria-label="Extra task">
          <h3><Art name="extra_hw" className="cr-art cr-art--md" />Extra task <small>optional · outside the lesson</small></h3>
          <ol className="cr-prows">{row(extraItem, { onRemove: () => removeItem(extraItem) })}</ol>
        </section>
      )}
      {(doc.plans?.[key] || doc.today?.[key]) && (
        <div className="cr-plan__danger">
          <button className="cr-btn cr-btn--sm cr-btn--danger" onClick={() => {
            if (!window.confirm('Delete this whole lesson plan? Its tasks are removed; points already given stay in the reports.')) return
            update((d) => {
              const plans = { ...(d.plans || {}) }; delete plans[key]
              const today = { ...(d.today || {}) }; delete today[key]
              return { ...d, plans, today }
            })
            onClose()
          }}><Icon.trash />Delete lesson plan</button>
        </div>
      )}
    </>
  )
  return (
    <Sheet title="Lesson plan" color="#E0B33A" icon={<Icon.sun />} onClose={onClose} onBack={onBack} wide className="cr-sheet--darktext cr-plan cr-plan--xl">{content}</Sheet>
  )
}

// Óraválasztó: egyedi gomb + lenyíló lista (a natív select helyett)
export function LessonPicker({ value, options, nextKey, planned, onChange, doc = null }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return
    const close = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false) } }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', esc, true)
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc, true) }
  }, [open])
  // megnyitáskor a kijelölt óra legyen látható (a lista a tanév elejétől indul)
  useEffect(() => {
    if (!open) return
    // csak a lista görög (a scrollIntoView az ablakot / a lapot is elmozdíthatná, és nem mindig ér célba)
    const raf = requestAnimationFrame(() => {
      const list = ref.current?.querySelector('.cr-lpick__list')
      const el = list?.querySelector('.is-active')
      if (!list || !el) return
      const top = el.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop
      list.scrollTop = Math.max(0, top - list.clientHeight / 2 + el.offsetHeight / 2)
    })
    return () => cancelAnimationFrame(raf)
  }, [open])
  const label = (k) => lessonLabel(k, { weekday: 'long', day: 'numeric', month: 'long' }, doc)
  const labelShort = (k) => lessonLabel(k, { weekday: 'short', day: 'numeric', month: 'short' }, doc)
  // az óra címe a dátum mellett (ha van)
  const titleOf = (k) => (doc ? String(getPlan(doc, k).title || '').trim() : '')
  // már megtartott óra: a napja elmúlt, vagy a mai óra csengetési ideje letelt
  const past = (k) => {
    const { date, time } = splitKey(k)
    const now = new Date()
    const today = dayKey(now)
    if (date !== today) return date < today
    if (!time || !doc) return false
    return addMinutes(lessonStart(doc, k), lessonLength(doc, k)) <= `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  }
  const Done = () => <small className="cr-lpick__past" title="Lesson already held"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>done</small>
  return (
    <div className="cr-lpick" ref={ref}>
      <button className="cr-lpick__btn" onClick={() => setOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={open}>
        <span className="cr-lpick__d"><span className="cr-lpick__d--long">{label(value)}</span><span className="cr-lpick__d--short">{labelShort(value)}</span></span>
        {titleOf(value) && <span className="cr-lpick__title" title={titleOf(value)}>{titleOf(value)}</span>}
        {value === nextKey && <small className="cr-lpick__badge">next</small>}
        {past(value) && <Done />}
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5" /></svg>
      </button>
      {open && (
        <ul className="cr-lpick__list" role="listbox" aria-label="Lessons">
          {options.map((k, i) => (
            <li key={k}>
              {(i === 0 || k.slice(0, 7) !== options[i - 1].slice(0, 7)) && (
                <span className="cr-lpick__month">{new Date(`${k.slice(0, 7)}-01T12:00`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</span>
              )}
              <button role="option" aria-selected={k === value} className={`${k === value ? 'is-active' : ''} ${past(k) ? 'is-past' : ''}`} onClick={() => { onChange(k); setOpen(false) }}>
                <span className="cr-lpick__opt">{label(k)}{titleOf(k) && <small className="cr-lpick__sub">{titleOf(k)}</small>}</span>
                {k === nextKey && <small className="cr-lpick__badge">next</small>}
                {past(k) ? <Done /> : planned(k) && <small className="cr-lpick__done" title="Planned">✓</small>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

const ROLE_LABEL = { attendance: 'Attendance', warmer: 'Warmer', hwreview: 'Homework review', homework: 'Next homework', extra: 'Extra task', reflection: 'Overall evaluation' }
const roleLabel = (it) => ROLE_LABEL[it.role] || ''
// A lépés típusának színe (sor háttere, bal csík, idősáv): fix lépésnél a szerepé, házinál a házié,
// saját feladatnál az első készség-címkéé (Reading, Speaking…), címke nélkül semleges
export const typeColor = (it) => tagOf(it.role || (isHomeworkItem(it) ? 'homework' : it.tags?.[0]))?.color || '#B9A9B6'
const AIM_PLACEHOLDER = {
  warmer: 'Warmer – e.g. Quizlet game, picture talk',
  homework: 'Next homework – e.g. WB p3/5–6',
  extra: 'Extra task (optional) – e.g. write a short story',
}

const BOARD_MINS = [0, 1, 2, 3, 5, 10]
function BoardField({ board, onChange, onRemove }) {
  const secs = Number(board.secs) || 0
  return (
    <div className="cr-boardfield">
      <div className="cr-boardfield__head">
        <Icon.board /><b>Board</b><small>shown big, full screen – the Board button on the lesson card projects it</small>
        <button type="button" className="cr-iconbtn cr-iconbtn--sm" onClick={onRemove} aria-label="Remove board text" title="Remove"><Icon.trash /></button>
      </div>
      <textarea rows={3} value={board.text || ''} autoFocus={!board.text} placeholder={'e.g. Pairs: compare your lists\n(new lines stay new lines)'} maxLength={2000}
        onChange={(e) => onChange({ ...board, text: e.target.value })} aria-label="Board text" />
      <div className="cr-boardfield__timer" role="radiogroup" aria-label="Timer">
        <span>Timer</span>
        {BOARD_MINS.map((m) => (
          <button key={m} type="button" role="radio" aria-checked={secs === m * 60} className={secs === m * 60 ? 'is-on' : ''}
            onClick={() => onChange({ ...board, secs: m ? m * 60 : undefined })}>{m ? `${m} min` : 'none'}</button>
        ))}
        {secs > 0 && !BOARD_MINS.includes(secs / 60) && <button type="button" role="radio" aria-checked className="is-on">{Math.round(secs / 6) / 10} min</button>}
      </div>
    </div>
  )
}

function PlanRow({ item, step, start, cls, doc, hwNo, review, maxMinutes = 45, open, onToggle, onChange, onFiles, draggable, onRemove, onPark, simple = false }) {
  const controls = useDragControls()
  const fileRef = useRef(null)
  const taRef = useRef(null)
  const barRef = useRef(null)
  // az instrukciók összideje a feladat legkisebb perce
  const stepsMin = Math.ceil((item.steps || []).filter((x) => (x.text || '').trim()).reduce((a, x) => a + (Number(x.min) || 0), 0))
  const [linkForm, setLinkForm] = useState(null)
  // Instructions: csak ha van tartalma, vagy a leírás alján a gombbal hozzáadják
  const [stepsOn, setStepsOn] = useState(false)
  // Instructions minden feladattípusnál opcionális: csak ha van tartalma, vagy gombbal hozzáadták; eltávolítható
  const showSteps = stepsOn || hasSteps(item)
  const removeSteps = () => {
    if (hasSteps(item) && !window.confirm('Remove the instructions from this task?')) return
    onChange({ steps: [], stepMusic: null })
    setStepsOn(false)
  }
  const stepsBtn = !showSteps && (
    <button type="button" className="cr-compose__btn" onClick={() => setStepsOn(true)} title="Step-by-step instructions on the board, with optional timers"><Icon.list className="cr-art cr-art--sm" />Instructions</button>
  )
  // Board: a táblaíróra kivetíthető szöveg (opcionális időzítővel) – egy gombnyomással hozzáadható
  const [boardOn, setBoardOn] = useState(false)
  const showBoard = boardOn || Boolean(item.board)
  const removeBoard = () => {
    if ((item.board?.text || '').trim() && !window.confirm('Remove the board text from this task?')) return
    onChange({ board: null })
    setBoardOn(false)
  }
  const boardBtn = !showBoard && (
    <button type="button" className="cr-compose__btn" onClick={() => { setBoardOn(true); onChange({ board: { text: '' } }) }} title="Text to put on the board, big and full screen – with an optional timer"><Icon.board className="cr-art cr-art--sm" />Board</button>
  )
  const boardBlock = showBoard && <BoardField board={item.board || { text: '' }} onChange={(b) => onChange({ board: b })} onRemove={removeBoard} />
  const stepsBlock = showSteps
    ? <StepsEditor item={item} onChange={onChange} doc={doc} defaultOpen={!hasSteps(item)} onRemove={removeSteps} />
    : <div className="cr-stepsadd">{stepsBtn}{boardBtn}</div>
  const [over, setOver] = useState(false)
  const role = item.role
  const locked = role === 'hwreview' && Boolean(review) // az előző óra házijából jön
  const struck = false // ha nem volt házi és nem adták hozzá kézzel, a sor meg sem jelenik
  const compactOnly = role === 'attendance' || struck // csak cím + idő, nem nyitható
  const canFiles = !locked && !compactOnly && role !== 'reflection'
  const org = ORG_FORMS.find((o) => o.id === item.org)
  const reviewAim = locked ? (review ? review.items.map((h) => h.aim).filter(Boolean).join(' · ') || 'homework' : 'no homework set in the previous lesson') : null
  const toggleTag = (id) => onChange((it) => ({ tags: it.tags?.includes(id) ? it.tags.filter((t) => t !== id) : [...(it.tags || []), id] }))
  const addLink = (e) => {
    e.preventDefault()
    const url = normalizeUrl(linkForm.url)
    if (!url) return
    onChange((it) => ({ resources: [...(it.resources || []), { id: uid(), type: 'link', url, name: linkForm.name.trim() || hostOf(url) }] }))
    setLinkForm(null)
  }
  const removeRes = (r) => { removeFile(cls, r); onChange((it) => ({ resources: (it.resources || []).filter((x) => x.id !== r.id) })) }
  const shownTags0 = role === 'reflection' || role === 'attendance' || struck ? [] : role ? [tagOf(role === 'warmer' ? 'warmer' : role === 'hwreview' ? 'hwreview' : role === 'homework' ? 'homework' : role === 'extra' ? 'extra' : 'reflection')] : (item.tags || []).map(tagOf).filter(Boolean)
  // több házi esetén sorszám: „Next homework 2”
  const shownTags = hwNo ? shownTags0.map((t) => (t.id === 'homework' ? { ...t, label: `${t.label} ${hwNo}` } : t)) : shownTags0

  const Wrap = draggable ? Reorder.Item : 'li'
  const wrapProps = draggable
    ? { as: 'li', value: item, dragListener: false, dragControls: controls, layout: 'position', transition: { layout: { duration: 0.14, ease: 'easeOut' } } }
    : {}

  return (
    <Wrap
      {...wrapProps}
      style={{ '--tg': typeColor(item) }}
      data-row={item.id}
      className={`cr-prow ${open ? 'is-open' : ''} ${role ? `is-fixed is-${role}` : ''} ${struck ? 'is-struck' : ''} ${over ? 'is-over' : ''}`}
      onPaste={(e) => { const files = [...(e.clipboardData?.files || [])]; if (files.length && canFiles) { e.preventDefault(); onFiles(files) } }}
      onDragOver={(e) => { if (canFiles && e.dataTransfer?.types?.includes('Files')) { e.preventDefault(); setOver(true) } }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { if (canFiles && e.dataTransfer?.files?.length) { e.preventDefault(); setOver(false); onFiles([...e.dataTransfer.files]) } }}
    >
      <div className="cr-prow__line" onClick={(e) => { if (!compactOnly && !e.target.closest('input, button, select, textarea, a')) onToggle() }}>
        {draggable
          ? <button className="cr-pcard__grip" onPointerDown={(e) => controls.start(e)} aria-label="Drag to reorder" title="Drag to reorder">⠿</button>
          : <span className="cr-prow__pin" aria-hidden="true" />}
        {role !== 'extra' && <span className="cr-prow__step">{step}</span>}
        {role !== 'extra' && <span className="cr-prow__time">
          <span className="cr-prow__min">
            <input type="number" min={stepsMin} max={maxMinutes} value={item.minutes}
              onChange={(e) => onChange({ minutes: Math.max(stepsMin, Math.min(maxMinutes, Math.round(Number(e.target.value) || 0))) })}
              title={stepsMin ? `Min. ${stepsMin} min (the instructions' timers) · max. ${maxMinutes} min (lesson length)` : `Max. ${maxMinutes} min (lesson length)`} aria-label="Minutes" />
            <small>min</small>
          </span>
          {start && <small className="cr-prow__clock" title={`Ends at ${start}`}>→{start}</small>}
        </span>}
        {/* a lépés ikonja – ugyanaz, mint az órai idővonal kártyáján */}
        <span className="cr-prow__aimwrap">
        <span className="cr-prow__icon" aria-hidden="true"><Art name={stepArt(item)} className="cr-art" /></span>
        <span className="cr-prow__aim">
          {shownTags.length > 0 && (
            <span className="cr-prow__tags">
              {shownTags.map((t) => <span key={t.id} className="cr-tag" style={{ '--tg': t.color }}>{t.label}</span>)}
            </span>
          )}
          {locked ? (
            struck
              ? <span className="cr-prow__locked">Homework review</span>
              : <span className="cr-prow__locked" title={`From ${lessonLabel(review.key)}`}><Art name="lock" className="cr-art cr-art--xs" /> {reviewAim}</span>
          ) : compactOnly || role === 'reflection' ? (
            <span className="cr-prow__locked">{ROLE_LABEL[role]}</span>
          ) : (
            <input value={item.aim} placeholder="Title" onChange={(e) => onChange({ aim: e.target.value })} aria-label="Title" />
          )}
        </span>
        </span>
        <span className="cr-prow__org" title={org?.label || ''}>{org && !compactOnly ? <><OrgIcon id={org.id} /><small>{org.label}</small></> : null}</span>
        <span className="cr-prow__end">
          {item.resources?.length > 0 && <span className="cr-prow__count" title="Resources"><Art name="clip" className="cr-art cr-art--xs" />{item.resources.length}</span>}
          {onPark && (
            <button className="cr-iconbtn cr-iconbtn--sm cr-prow__park" onClick={onPark} aria-label={`Move ${item.aim || 'step'} to the task bank`} title="Move to the task bank (use it in a later lesson)">
              <BankIcon className="cr-bankicon cr-bankicon--sm" />
            </button>
          )}
          {onRemove && (
            <button className="cr-iconbtn cr-iconbtn--sm cr-prow__del" onClick={onRemove} aria-label={`Delete ${item.aim || roleLabel(item) || 'step'}`} title="Delete step">
              <Icon.trash />
            </button>
          )}
          {!compactOnly && (
            <button className="cr-iconbtn cr-iconbtn--sm cr-prow__toggle" onClick={onToggle} aria-expanded={open} aria-label={open ? 'Collapse' : 'Edit details'}>
              <Icon.next />
            </button>
          )}
        </span>
      </div>

      {open && locked && (
        <div className="cr-prow__details">
          <p className="cr-hint"><Art name="lock" className="cr-art cr-art--xs" /> Copied from the previous lesson's <b>Next homework</b>{review ? ` (${lessonLabel(review.key, { weekday: 'long', day: 'numeric', month: 'long' })})` : ''}. Edit it there.</p>
          {review?.items.map((h) => (
            <div key={h.id} className="cr-review">
              <b>{h.aim || 'Homework'}</b>
              {h.activity && <RichText text={h.activity} />}
              {h.equipment && <small><Art name="bag" className="cr-art cr-art--xs" /> {h.equipment}</small>}
              {h.resources?.length > 0 && <div className="cr-pcard__res">{h.resources.map((r) => <Resource key={r.id} r={r} cls={cls} />)}</div>}
            </div>
          ))}
          <OrgPicker item={item} onChange={onChange} />
          {stepsBlock}
          {boardBlock}
        </div>
      )}

      {open && role === 'reflection' && (
        <div className="cr-prow__details">
          {stepsBlock}
          {boardBlock}
        </div>
      )}

      {open && !locked && !compactOnly && role !== 'reflection' && (
        <div className="cr-prow__details">
          {/* Leírás + források egy dobozban: szöveg, alatta az előnézetek, alul a csatolás */}
          {role !== 'extra' && <OrgPicker item={item} onChange={onChange} />}
          <FormatBar taRef={taRef} value={item.activity || ''} onChange={(v) => onChange({ activity: v })} ref={barRef}>
            <EnglishCheck value={item.activity || ''} onChange={(v) => onChange({ activity: v })} />
          </FormatBar>
          <div className={`cr-compose ${over ? 'is-over' : ''}`}>
            <textarea rows={3} value={item.activity || ''} ref={taRef} spellCheck lang="en-GB" onKeyDown={(e) => fmtKeys(e, barRef)}
              placeholder={isHomeworkItem(item) || role === 'extra' ? (role === 'extra' ? 'Extra task: what, where, until when…' : 'Homework: exercises, pages, deadline…') : 'Activity: what happens, instructions, pages…'}
              onChange={(e) => onChange({ activity: e.target.value })} aria-label={isHomeworkItem(item) ? 'Homework details' : 'Activity'} />
            {item.resources?.length > 0 && (
              <div className="cr-compose__res">{item.resources.map((r) => <Resource key={r.id} r={r} cls={cls} onRemove={() => removeRes(r)} />)}</div>
            )}
            {linkForm ? (
              <form className="cr-compose__link" onSubmit={addLink}>
                <input value={linkForm.url} onChange={(e) => setLinkForm({ ...linkForm, url: e.target.value })} placeholder="Paste a link – LearningApps, Quizlet, YouTube, Drive…" autoFocus aria-label="Link" />
                <input value={linkForm.name} onChange={(e) => setLinkForm({ ...linkForm, name: e.target.value })} placeholder="Name (optional)" aria-label="Link name" />
                <button type="submit" className="cr-btn cr-btn--primary cr-btn--sm" disabled={!normalizeUrl(linkForm.url)}>Add</button>
                <button type="button" className="cr-btn cr-btn--sm" onClick={() => setLinkForm(null)}>Cancel</button>
              </form>
            ) : (
              <div className="cr-compose__bar">
                <button className="cr-compose__btn" onClick={() => setLinkForm({ url: '', name: '' })} title="Add a link"><Art name="link" className="cr-art cr-art--sm" />Link</button>
                <button className="cr-compose__btn" onClick={() => fileRef.current?.click()} title="Attach a file, image or audio – or drop / paste it here"><Art name="clip" className="cr-art cr-art--sm" />File</button>
                {role !== 'extra' && stepsBtn}
                {role !== 'extra' && boardBtn}
                <input ref={fileRef} type="file" multiple hidden
                  accept="image/*,audio/*,video/mp4,video/webm,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.odt,.txt,.zip"
                  onChange={(e) => { const f = [...e.target.files]; e.target.value = ''; if (f.length) onFiles(f) }} />
              </div>
            )}
          </div>
          {role === 'extra' && <ExtraTaskSetup item={item} cls={cls} onChange={onChange} />}
          {/* lépésenkénti instrukciók – minden feladattípusnál (a jelenlét és a szorgalmi kivételével) */}
          {role !== 'extra' && showSteps && stepsBlock}
          {role !== 'extra' && boardBlock}
          {!simple && !isHomeworkItem(item) && role !== 'extra' && (
            <label className="cr-pfield">
              <input value={item.equipment || ''} placeholder="Equipment: coursebook, worksheet, speakers…" onChange={(e) => onChange({ equipment: e.target.value })} aria-label="Equipment" />
            </label>
          )}
          {!simple && !role && !isHomeworkItem(item) && (
            <div className="cr-pfield">
              <div className="cr-pcard__skills">
                {TASK_TAGS.map((t) => (
                  <button key={t.id} className={`cr-sk ${item.tags?.includes(t.id) ? 'is-on' : ''}`} style={{ '--sk': t.color }} onClick={() => toggleTag(t.id)} aria-pressed={item.tags?.includes(t.id)}>{t.label}</button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Wrap>
  )
}

// Munkaforma-ikonok: babszem-figurák az oldal illusztrációinak stílusában
const beanPath = (cx, base, w, h) => {
  const l = cx - w / 2, r = cx + w / 2, t = base - h
  return `M${l} ${base}C${l - 0.3} ${base - h * 0.6} ${l + w * 0.06} ${t + h * 0.12} ${cx} ${t}C${r - w * 0.06} ${t + h * 0.12} ${r + 0.3} ${base - h * 0.6} ${r} ${base}Z`
}
const Bean = ({ cx, base, w, h }) => {
  const ey = base - h * 0.6
  return (
    <g>
      <path d={beanPath(cx, base, w, h)} fill="var(--bean, #F3E3C8)" />
      <circle cx={cx - w * 0.17} cy={ey} r="1.15" fill="currentColor" stroke="none" />
      <circle cx={cx + w * 0.17} cy={ey} r="1.15" fill="currentColor" stroke="none" />
      <path d={`M${cx - w * 0.15} ${ey + h * 0.16}q${w * 0.15} ${h * 0.09} ${w * 0.3} 0`} strokeWidth="1.3" />
    </g>
  )
}
export function OrgIcon({ id, className = 'cr-orgicon' }) {
  const figures = {
    frontal: (
      <>
        <rect x="2.5" y="3" width="15" height="11" rx="1.5" fill="#fff" />
        <path d="M5.5 7h8M5.5 10.5h5.5" strokeWidth="1.3" opacity=".6" />
        <path d="M19.5 17.5L15 12" strokeWidth="1.5" />
        <Bean cx={27} base={29} w={13} h={22} />
      </>
    ),
    individual: <Bean cx={20} base={29} w={14} h={24} />,
    pairs: (<><Bean cx={13.5} base={29} w={12} h={21} /><Bean cx={26.5} base={29} w={12} h={23} /></>),
    groups: (<><Bean cx={9} base={29} w={10.5} h={17} /><Bean cx={20} base={29} w={11} h={21} /><Bean cx={31} base={29} w={10.5} h={17} /></>),
  }
  return (
    <svg className={className} viewBox="0 0 40 31" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {figures[id]}
    </svg>
  )
}

// A lépésnél adható pontok (a munkaforma szerint; a Class panelen módosíthatók)
function RuleChips({ doc, item }) {
  const list = stepSkills(doc, item)
  if (!list.length) return item.role ? null : <p className="cr-ruleline cr-ruleline--hint">Choose the organisation form first</p>
  return (
    <p className="cr-ruleline">
      {list.map((k) => <span key={k.id} className={`cr-rulechip ${k.value < 0 ? 'is-neg' : ''}`}><SkillArt skill={k} className="cr-art cr-art--xs" /> {k.name} <b>{k.value > 0 ? `+${k.value}` : k.value}</b></span>)}
    </p>
  )
}

function OrgPicker({ item, onChange }) {
  return (
    <div className="cr-pfield">
      <div className="cr-pcard__kinds" role="radiogroup" aria-label="Organisation form">
        {ORG_FORMS.map((o) => (
          <button key={o.id} role="radio" aria-checked={item.org === o.id} className={item.org === o.id ? 'is-active' : ''}
            onClick={() => onChange((it) => ({ org: it.org === o.id ? '' : o.id }))}><OrgIcon id={o.id} />{o.label}</button>
        ))}
      </div>
    </div>
  )
}

// ── Osztálybeállítások: heti órarend (csengetési rend alapján), rövidített napok, tanév rendje ──
const SETTINGS_TABS = [
  { id: 'timetable', label: 'Timetable' }, { id: 'calendar', label: 'Calendar' }, { id: 'units', label: 'Units' },
  { id: 'quizlet', label: 'Quizlet & tests' }, { id: 'access', label: 'Access' }, { id: 'data', label: 'Data' },
]
export function ClassSettings({ doc, update, onClose, className = '', cls, onReload, meta, onClassesChanged, initialTab = 'timetable' }) {
  const [tab, setTab] = useState(initialTab)
  const sched = doc.schedule || []
  const others = useOtherSchedules(cls, tab === 'timetable')
  const cal = doc.calendar || {}
  const setUnits = (fn) => update((d) => ({ ...d, units: fn(d.units || []) }))
  const setCal = (patch) => update((d) => ({ ...d, calendar: { ...(d.calendar || {}), ...(typeof patch === 'function' ? patch(d.calendar || {}) : patch) } }))
  const shortDays = [...(doc.shortDays || [])].sort()
  const [newShort, setNewShort] = useState('')
  const [histUntil, setHistUntil] = useState('')
  const count = sched.length

  return (
    <Sheet title={`${className ? `${className} – ` : ''}Class settings`} onClose={onClose} wide className="cr-settings">
      <div className="cr-seg cr-settings__tabs" role="tablist" aria-label="Settings">
        {SETTINGS_TABS.map((t) => <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'is-active' : ''} onClick={() => setTab(t.id)}>{t.label}</button>)}
      </div>
      {tab === 'timetable' && (<>
      <h3 className="cr-settings__h">Weekly timetable <small className="cr-muted">· {count} lesson{count === 1 ? '' : 's'} a week</small></h3>
      <TimetableGrid schedule={sched} onToggle={(day, p) => update((d) => toggleSlot(d, day, p))} others={others} ownLabel={className} />

      {sched.filter((x) => !Number.isInteger(x.period) && !BELLS.normal.some(([t]) => t === x.time)).length > 0 && (
        <div className="cr-chiplist cr-chiplist--other">
          <span className="cr-muted">Other times:</span>
          {sched.filter((x) => !Number.isInteger(x.period) && !BELLS.normal.some(([t]) => t === x.time)).map((x) => (
            <span key={x.id} className="cr-chipx">
              {WEEKDAYS.find((w) => w.id === x.day)?.short} {x.time}
              <button className="cr-iconbtn cr-iconbtn--sm" aria-label="Remove" onClick={() => update((d) => ({ ...d, schedule: (d.schedule || []).filter((y) => y.id !== x.id) }))}><Icon.close /></button>
            </span>
          ))}
        </div>
      )}

      <h3 className="cr-settings__h">Earlier timetables <small className="cr-muted">· if the timetable changed, set the old one for the past weeks</small></h3>
      {sortedHist(doc).map((h) => (
        <div key={h.id} className="cr-hist">
          <div className="cr-hist__head">
            <label>Valid until (including) <input type="date" value={h.until} onChange={(e) => e.target.value && update((d) => ({ ...d, schedHist: (d.schedHist || []).map((x) => (x.id === h.id ? { ...x, until: e.target.value } : x)) }))} /></label>
            <span className="cr-muted">{(h.schedule || []).length} lesson{(h.schedule || []).length === 1 ? '' : 's'} a week</span>
            <span className="cr-spacer" />
            <button className="cr-iconbtn cr-iconbtn--sm" aria-label="Remove this earlier timetable" title="Remove"
              onClick={() => { if (window.confirm('Remove this earlier timetable? Those weeks will use the next timetable again.')) update((d) => ({ ...d, schedHist: (d.schedHist || []).filter((x) => x.id !== h.id) })) }}><Icon.trash /></button>
          </div>
          <TimetableGrid schedule={h.schedule || []} onToggle={(day, p) => update((d) => toggleHistSlot(d, h.id, day, p))} ownLabel={className} />
        </div>
      ))}
      <form className="cr-chiplist__add" onSubmit={(e) => { e.preventDefault(); if (!histUntil) return; update((d) => ({ ...d, schedHist: [...(d.schedHist || []), { id: uid(), until: histUntil, schedule: (d.schedule || []).map((s) => ({ ...s, id: uid() })) }] })); setHistUntil('') }}>
        <label className="cr-muted">The timetable changed after <input type="date" value={histUntil} onChange={(e) => setHistUntil(e.target.value)} aria-label="Last day of the earlier timetable" /></label>
        <button className="cr-btn cr-btn--sm" type="submit" disabled={!histUntil}><Icon.plus />Add earlier timetable</button>
      </form>

      </>)}
      {tab === 'calendar' && (<>
      <h3 className="cr-settings__h">Shortened days <small className="cr-muted">· 35-minute lessons · shared by all classes</small></h3>
      <div className="cr-chiplist">
        {shortDays.map((d) => (
          <span key={d} className="cr-chipx">
            {lessonLabel(d, { weekday: 'short', day: 'numeric', month: 'short' })}
            <button className="cr-iconbtn cr-iconbtn--sm" aria-label="Remove" onClick={() => update((x) => ({ ...x, shortDays: (x.shortDays || []).filter((y) => y !== d) }))}><Icon.close /></button>
          </span>
        ))}
        <form className="cr-chiplist__add" onSubmit={(e) => { e.preventDefault(); if (newShort) { update((x) => ({ ...x, shortDays: [...new Set([...(x.shortDays || []), newShort])] })); setNewShort('') } }}>
          <input type="date" value={newShort} onChange={(e) => setNewShort(e.target.value)} aria-label="Shortened day" />
          <button className="cr-btn cr-btn--sm" type="submit" disabled={!newShort}><Icon.plus />Add</button>
        </form>
      </div>

      <h3 className="cr-settings__h">School year <span className="cr-muted">· shared by all classes</span></h3>
      <div className="cr-year">
        <label className="cr-year__f"><span>First day</span><input type="date" value={cal.start || ''} onChange={(e) => setCal({ start: e.target.value })} /></label>
        <label className="cr-year__f"><span>Last day</span><input type="date" value={cal.end || ''} onChange={(e) => setCal({ end: e.target.value })} /></label>
      </div>
      <ul className="cr-breaks">
        {(cal.breaks || []).map((b) => (
          <li key={b.id}>
            <input value={b.name} placeholder="Break, e.g. Winter break" onChange={(e) => setCal((c) => ({ breaks: c.breaks.map((x) => (x.id === b.id ? { ...x, name: e.target.value } : x)) }))} aria-label="Break name" />
            <input type="date" value={b.from || ''} onChange={(e) => setCal((c) => ({ breaks: c.breaks.map((x) => (x.id === b.id ? { ...x, from: e.target.value, to: x.to && x.to >= e.target.value ? x.to : e.target.value } : x)) }))} aria-label="From" />
            <span className="cr-muted">–</span>
            <input type="date" value={b.to || ''} min={b.from || undefined} onChange={(e) => setCal((c) => ({ breaks: c.breaks.map((x) => (x.id === b.id ? { ...x, to: e.target.value } : x)) }))} aria-label="To" />
            <button className="cr-iconbtn cr-iconbtn--sm" aria-label="Remove break" onClick={() => setCal((c) => ({ breaks: c.breaks.filter((x) => x.id !== b.id) }))}><Icon.close /></button>
          </li>
        ))}
      </ul>
      <button className="cr-btn cr-btn--sm" onClick={() => setCal((c) => ({ breaks: [...(c.breaks || []), { id: uid(), name: '', from: '', to: '' }] }))}>
        <Icon.plus />Add break / day off
      </button>

      </>)}
      {tab === 'units' && (<>
      <h3 className="cr-settings__h">Units</h3>
      <ul className="cr-breaks">
        {[...(doc.units || [])].sort((a, b) => ((a.from || '9') < (b.from || '9') ? -1 : 1)).map((u) => (
          <li key={u.id}>
            <input value={u.name} placeholder="Unit name, e.g. Unit 3 – Food" onChange={(e) => setUnits((l) => l.map((x) => (x.id === u.id ? { ...x, name: e.target.value } : x)))} aria-label="Unit name" />
            <input type="date" value={u.from || ''} onChange={(e) => setUnits((l) => l.map((x) => (x.id === u.id ? { ...x, from: e.target.value, to: x.to && x.to >= e.target.value ? x.to : e.target.value } : x)))} aria-label="Start" />
            <span className="cr-muted">–</span>
            <input type="date" value={u.to || ''} min={u.from || undefined} onChange={(e) => setUnits((l) => l.map((x) => (x.id === u.id ? { ...x, to: e.target.value } : x)))} aria-label="End" />
            <button className="cr-iconbtn cr-iconbtn--sm" aria-label="Remove unit" onClick={() => setUnits((l) => l.filter((x) => x.id !== u.id))}><Icon.close /></button>
          </li>
        ))}
      </ul>
      <button className="cr-btn cr-btn--sm" onClick={() => setUnits((l) => [...l, { id: uid(), name: '', from: '', to: '' }])}>
        <Icon.plus />Add unit
      </button>

      </>)}
      {tab === 'quizlet' && (<><QuizletSettings doc={doc} update={update} onOpenUnits={() => setTab('units')} /><TestsSettings doc={doc} update={update} /></>)}
      {tab === 'access' && (<>
      <AccessPanel cls={cls} meta={meta} onChanged={onClassesChanged} />
      </>)}
      {tab === 'data' && (<>
      <YearPanel doc={doc} cls={cls} onReload={() => { onClose(); onReload?.() }} />
      <FilesPanel doc={doc} cls={cls} />
      <DeleteClassPanel cls={cls} meta={meta} onDeleted={async () => { onClose(); await onClassesChanged?.() }} />
      </>)}
    </Sheet>
  )
}


// Vízszintes idővonal léptetőnyilakkal (oldalra görgetés is működik)
export function useTrackNav(ref) {
  const [can, setCan] = useState({ prev: false, next: false })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const upd = () => { const prev = el.scrollLeft > 4, next = el.scrollLeft + el.clientWidth < el.scrollWidth - 4; setCan((c) => (c.prev === prev && c.next === next ? c : { prev, next })) }
    upd()
    el.addEventListener('scroll', upd, { passive: true })
    window.addEventListener('resize', upd)
    return () => { el.removeEventListener('scroll', upd); window.removeEventListener('resize', upd) }
  }) // minden rendernél újrakötjük (a sáv később jelenik meg, mint a komponens)
  const step = (dir) => {
    const el = ref.current
    if (!el) return
    const card = el.querySelector('.cr-tcard, .cr-xcard')
    const w = card ? card.getBoundingClientRect().width + 16 : el.clientWidth * 0.8
    const from = el.scrollLeft
    el.scrollBy({ left: dir * w, behavior: 'smooth' })
    // ha a sima görgetés nem indul el (pl. háttérben), azonnal lépünk
    setTimeout(() => { if (Math.abs(el.scrollLeft - from) < 2) el.scrollLeft = from + dir * w; el.dispatchEvent(new Event('scroll')) }, 350)
    setTimeout(() => el.dispatchEvent(new Event('scroll')), 700)
  }
  return { ...can, step }
}
export function TrackArrows({ nav }) {
  return (
    <>
      <button type="button" className={`cr-trackarrow is-prev ${nav.prev ? '' : 'is-off'}`} onClick={() => nav.step(-1)} aria-label="Previous step" disabled={!nav.prev}><Icon.back /></button>
      <button type="button" className={`cr-trackarrow is-next ${nav.next ? '' : 'is-off'}`} onClick={() => nav.step(1)} aria-label="Next step" disabled={!nav.next}><Icon.next /></button>
    </>
  )
}

// ── Diákoknak: Padlet-szerű idővonal ──
export function PlanTimeline({ plan, cls, heading, startTime }) {
  let acc = 0
  const ref = useRef(null)
  const nav = useTrackNav(ref)
  return (
    <div className="cr-timeline">
      <div className="cr-timeline__head">
        <h3><CalendarArt className="cr-art cr-art--lg" />{heading}</h3>
        {plan.title && <p>{plan.title}</p>}
      </div>
      <div className="cr-trackwrap">
      <TrackArrows nav={nav} />
      <ol className="cr-timeline__track" ref={ref}>
        {plan.items.filter((it) => it.role !== 'extra').map((it, i) => {
          const start = addMinutes(startTime, acc)
          acc += Number(it.minutes) || 0
          const org = ORG_FORMS.find((o) => o.id === it.org)
          const tags = (it.tags || []).map(tagOf).filter(Boolean)
          return (
            <li key={it.id} className={`cr-tcard ${it.done ? 'is-done' : ''}`} style={{ '--tg': tags[0]?.color || '#C9B8C6' }}>
              <span className="cr-tcard__badge"><Art name={stepArt(it)} className="cr-art" /></span>
              {/* a diákok az időpontot látják, a lépés hosszát (perc) nem */}
              <span className="cr-tcard__kind">Step {i + 1}{start && Number(it.minutes) > 0 ? ` · ${start}–${addMinutes(start, Number(it.minutes))}` : ''}{it.done && ' · done ✓'}</span>
              {tags.length > 0 && <span className="cr-tcard__skills">{tags.map((t) => <span key={t.id} className="cr-tag" style={{ '--tg': t.color }}>{t.label}</span>)}</span>}
              {it.aim && <b className="cr-tcard__title">{it.aim}</b>}
              {it.activity && <RichText text={it.activity} className="cr-tcard__note" />}
              {it.resources?.length > 0 && <div className="cr-tcard__res">{it.resources.map((r) => <Resource key={r.id} r={r} cls={cls} />)}</div>}
              {(org || it.equipment) && (
                <p className="cr-tcard__meta">
                  {org && <span className="cr-tcard__org"><OrgIcon id={org.id} />{org.label}</span>}
                  {it.equipment && <span><Art name="bag" className="cr-art cr-art--xs" /> {it.equipment}</span>}
                </p>
              )}
            </li>
          )
        })}
      </ol>
      </div>
    </div>
  )
}

// Vonalrajzos naptár az oldal illusztrációinak stílusában (spirál, kiemelt nap)
export function CalendarArt({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none" stroke="#241422" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="8" width="30" height="27" rx="5" fill="#FBF4DC" />
      <path d="M5 16h30" />
      <path d="M12 5v6M20 5v6M28 5v6" />
      <g fill="#241422" stroke="none" opacity=".55">
        <circle cx="12" cy="22" r="1.3" /><circle cx="20" cy="22" r="1.3" />
        <circle cx="12" cy="29" r="1.3" /><circle cx="20" cy="29" r="1.3" /><circle cx="28" cy="29" r="1.3" />
      </g>
      <circle cx="28" cy="22" r="3.6" fill="#E0B33A" />
    </svg>
  )
}

// Jelenlét összesítése egy napra
function attSummary(doc, date) {
  const a = doc.attendance?.[date]
  if (!a || !Object.keys(a).length) return 'Not taken yet'
  const v = Object.values(a)
  const n = (st) => v.filter((x) => x === st).length
  const late = n('late'), left = n('left')
  return `${n('present')} here · ${n('absent')} absent${late ? ` · ${late} late` : ''}${left ? ` · ${left} left early` : ''}`
}

// ── Tanári osztálynézet: az óra idővonala, feladathoz kötött pontozással ──
// Választható órák: a már megtartott (betervezett) órák, az éppen aktuális óra,
// és a következő, már előkészített órák.
// Az órai idővonal kártyája: a fogantyúval (⠿) vízszintesen húzható
function BoardCard({ id, className, style, children }) {
  const controls = useDragControls()
  const dragged = useRef(false)
  // egérrel a kártya bárhol megfogható (a gombok, linkek és a munkaforma-választó kivételével); érintéssel a felső fogantyú
  const NO_DRAG = 'a, input, select, textarea, [role=radio], .cr-lcard__tools, .cr-lcard__later, .cr-lcard__action, .cr-lcard__org, .cr-lcard__more, .cr-link, .cr-res, .cr-lcard__grip'
  return (
    <Reorder.Item as="li" value={id} data-step={id} className={className} style={style} dragListener={false} dragControls={controls} layout="position" transition={{ layout: { duration: 0.16, ease: 'easeOut' } }}
      onPointerDown={(e) => { if (e.pointerType === 'mouse' && e.button === 0 && !e.target.closest(NO_DRAG)) controls.start(e) }}
      onDragStart={() => { dragged.current = true }}
      onDragEnd={() => { setTimeout(() => { dragged.current = false }, 0) }}
      onClickCapture={(e) => { if (dragged.current) { e.stopPropagation(); e.preventDefault() } }}>
      <button type="button" className="cr-lcard__grip" onPointerDown={(e) => controls.start(e)} aria-label="Drag to reorder" title="Drag to reorder" />
      {children}
    </Reorder.Item>
  )
}

// Az óra előrehaladása: kezdés–zárás konkrét időponttal, az eltelt idővel és a lépések szerinti sávokkal.
// Csak órarendi (időponttal rendelkező) óránál; élőben frissül.
const toMin = (t) => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m }
function LessonProgress({ doc, lessonKey, segs }) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 15000); return () => clearInterval(id) }, [])
  const { date, time } = splitKey(lessonKey)
  const start = lessonStart(doc, lessonKey)
  if (!time || !start) return null
  const length = lessonLength(doc, lessonKey)
  const end = addMinutes(start, length)
  const today = dayKey(now)
  const nowMin = now.getHours() * 60 + now.getMinutes()
  const elapsed = date === today ? nowMin - toMin(start) : date < today ? length : -1
  const state = date > today || (date === today && elapsed < 0) ? 'before' : elapsed >= length ? 'done' : 'live'
  const pct = state === 'done' ? 100 : state === 'live' ? Math.max(0, Math.min(100, (elapsed / length) * 100)) : 0
  // a most zajló lépés (a lépések sorrendi idői szerint)
  let acc = 0
  const cur = state === 'live' ? segs.findIndex((x) => (acc += x.m) > elapsed && x.m > 0) : -1
  const text = state === 'live' ? `${elapsed} min elapsed · ${length - elapsed} min left`
    : state === 'done' ? 'Lesson finished'
      : date === today ? `Starts in ${toMin(start) - nowMin} min` : `${length} min lesson`
  return (
    <div className={`cr-lprog is-${state}`} role="progressbar" aria-valuemin={0} aria-valuemax={length} aria-valuenow={Math.max(0, Math.min(length, elapsed))} aria-label="Lesson progress">
      <div className="cr-lprog__row">
        <b>{start}</b>
        <span className="cr-lprog__text">{text}{cur >= 0 ? <> · <em>{segs[cur].title}</em></> : null}</span>
        <b>{end}</b>
      </div>
      <div className="cr-lprog__bar">
        <div className="cr-lprog__segs" aria-hidden="true">
          {segs.filter((x) => x.m > 0).map((x) => <span key={x.id} style={{ flexGrow: x.m, background: x.color }} title={`${x.title} – ${x.m} min`} />)}
          {length - segs.reduce((n, x) => n + x.m, 0) > 0 && <span className="cr-lprog__free" style={{ flexGrow: length - segs.reduce((n, x) => n + x.m, 0) }} />}
        </div>
        <i className="cr-lprog__fill" style={{ width: `${pct}%` }} aria-hidden="true" />
        {state === 'live' && <i className="cr-lprog__now" style={{ left: `${pct}%` }} aria-hidden="true" />}
      </div>
    </div>
  )
}

// ── Gyors hozzáadás az idővonalon: cím (vagy beillesztett link) + munkaforma, Enter → kész lépés ──
// A részletek (fájl, videó/hang, instrukciók, tábla) a létrejött kártya Edit gombjával – vagy a „More” gombbal azonnal.
const QUICK_ORGS = ['individual', 'pairs', 'groups']
// rövid cím a linkhez: a domain két utolsó tagja (learnenglishteens.britishcouncil.org → britishcouncil.org)
const siteOf = (u) => hostOf(u).split('.').slice(-2).join('.')
const isUrl = (t) => /^https?:\/\/\S+$/i.test(t.trim())
function QuickAdd({ onAdd, onFiles }) {
  const [text, setText] = useState('')
  const [org, setOrg] = useState('')
  const ref = useRef(null)
  const fileRef = useRef(null)
  const add = () => {
    const t = text.trim()
    if (!t) { ref.current?.focus(); return }
    const it = { ...newItem(), org }
    if (isUrl(t)) Object.assign(it, { aim: ytId(t) ? 'Video' : siteOf(t), resources: [{ id: uid(), type: 'link', url: t, name: ytId(t) ? 'YouTube' : hostOf(t) }] })
    else it.aim = t
    onAdd(it)
    setText(''); setOrg('')
    ref.current?.focus()
  }
  const files = (list) => { if (list?.length) { onFiles([...list], { title: text.trim(), org }); setText(''); setOrg('') } }
  return (
    <li className="cr-quickadd">
      <form onSubmit={(e) => { e.preventDefault(); add() }}>
        <span className="cr-quickadd__h"><Icon.plus />New task</span>
        <span className="cr-quickadd__in">
          <input ref={ref} value={text} onChange={(e) => setText(e.target.value)} placeholder="Title – or paste a link" aria-label="New task title or link"
            onPaste={(e) => { const f = [...(e.clipboardData?.files || [])]; if (f.length) { e.preventDefault(); files(f) } }} />
          <button type="submit" className="cr-quickadd__go" aria-label="Add" disabled={!text.trim()}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" /></svg></button>
        </span>
        <span className="cr-quickadd__org" role="radiogroup" aria-label="How it is organised">
          {QUICK_ORGS.map((id) => (
            <button key={id} type="button" role="radio" aria-checked={org === id} className={org === id ? 'is-on' : ''} onClick={() => setOrg(org === id ? '' : id)}>
              <OrgIcon id={id} />{{ individual: 'Alone', pairs: 'Pairs', groups: 'Groups' }[id]}
            </button>
          ))}
        </span>
        <button type="button" className="cr-quickadd__file" onClick={() => fileRef.current?.click()}>
          <Art name="clip" className="cr-art cr-art--xs" />Upload a file<small>picture, PDF, audio, video</small>
        </button>
        <input ref={fileRef} type="file" multiple hidden onChange={(e) => { files(e.target.files); e.target.value = '' }} />
        <small className="cr-quickadd__tip">…or drop files anywhere on the timeline</small>
      </form>
    </li>
  )
}

export function LessonBoard({ doc, update, cls, active, onSelect, onEdit, onCheckHomework, onTakeAttendance, onMakeGroups, onGivePoints, work = null, onReviewExtra, onRunSteps, onQuizlet, onOpenQuizlet, onPodium, onOrgChange, onLessonChange = null, trackMode = false, onRunBoard = null }) {
  const today = dayKey()
  const nowKey = nextLessonKey(doc)
  const planned = plannedKeys(doc)
  const current = nowKey && splitKey(nowKey).date === today ? nowKey : null
  const options = [...new Set([...planned, ...(current ? [current] : [])])].sort()
  const initial = current || planned.find((k) => !nowKey || k >= nowKey) || planned[planned.length - 1] || nowKey
  const [key, setKey] = useState(initial)
  // a naptárban kiválasztott óra – az új pályarendszer jelölései ehhez az órához könyvelődnek
  useEffect(() => { onLessonChange?.(key) }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  // ha a megnyitott óra terve törlődött, a tábla ne maradjon a már nem létező órán: ugrás a következőre
  // (csak ugyanannál az óránál: ha a naptárban egy tervezett óráról egy még üres órára váltunk, az nem törlés)
  const wasPlanned = useRef({ key, on: planned.includes(key) })
  useEffect(() => {
    const now = planned.includes(key)
    if (wasPlanned.current.key === key && wasPlanned.current.on && !now && key !== current) {
      const fallback = current || planned.find((k) => !nowKey || k >= nowKey) || planned[planned.length - 1] || nowKey
      if (fallback && fallback !== key) setKey(fallback)
    }
    wasPlanned.current = { key, on: now }
  }, [planned.join('|'), key]) // eslint-disable-line react-hooks/exhaustive-deps
  const [kreta, setKreta] = useState(false)
  const [undo, setUndo] = useState(null) // { key, itemId, title, to | bank } – az imént áttolt / gyűjteménybe tett feladat
  const [bankOpen, setBankOpen] = useState(false)
  const [stepEdit, setStepEdit] = useState(null) // az éppen szerkesztett lépés azonosítója (modal)
  // a kártyák alapból kompaktak; a részletek a kártyán belüli „Show more” gombbal nyílnak
  const [opened, setOpened] = useState(() => new Set())
  const toggleOpen = (id) => setOpened((s0) => { const n = new Set(s0); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const undoTimer = useRef(null)
  const showUndo = (u) => { clearTimeout(undoTimer.current); setUndo(u); undoTimer.current = setTimeout(() => setUndo(null), 10000) }
  const track = useRef(null)

  const plan = key ? withSkeleton(getPlan(doc, key)) : { title: '', items: [] }
  const isPlanned = key && planned.includes(key)
  const prevHw = key ? previousHomework(doc, key) : null
  const filled = (it) => Boolean((it.aim || '').trim() || (it.activity || '').trim() || it.resources?.length || it.xt?.items?.length)
  // a szorgalmi nem az óra része (több órán át beadható): az avatarok alatti Extra tasks panelen kezeljük
  const items = plan.items.filter((it) => !(it.role === 'hwreview' && !prevHw && !it.forced) && it.role !== 'extra')
  const boardHwNo = homeworkNumbers(items)
  const nav = useTrackNav(track)
  const { time } = key ? splitKey(key) : {}

  // a kijelölt feladat középre csúszik
  useEffect(() => {
    if (!active?.itemId) return
    track.current?.querySelector(`[data-step="${active.itemId}"]`)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' })
  }, [active?.itemId])

  const changeLesson = (k) => { setKey(k); onSelect(null); setStepEdit(null) }
  const [calOpen, setCalOpen] = useState(false)
  // húzás után: az idővonal új sorrendje, a nem látható lépések (szorgalmi, rejtett review) a helyükön
  const reorderBoard = (ids) => update((d) => {
    const p = withSkeleton(getPlan(d, key))
    const set = new Set(ids)
    const byId = Object.fromEntries(p.items.map((x) => [x.id, x]))
    let i = 0
    return { ...d, plans: { ...(d.plans || {}), [key]: { ...p, items: p.items.map((x) => (set.has(x.id) ? byId[ids[i++]] : x)) } } }
  })
  const setOrg = (itemId, org) => {
    // a lenti avatarblokk a most beállított munkaformát követi (és meg is tartja)
    const cur = withSkeleton(getPlan(doc, key)).items.find((x) => x.id === itemId)
    if (cur && cur.org !== org) onOrgChange?.(org) // a kikapcsolás (ugyanarra kattintva) nem vált nézetet
    setOrgIn(itemId, org)
  }
  const setOrgIn = (itemId, org) => update((d) => {
    const p = withSkeleton(getPlan(d, key))
    return { ...d, plans: { ...(d.plans || {}), [key]: { ...p, items: p.items.map((x) => (x.id === itemId ? { ...x, org: x.org === org ? '' : org } : x)) } } }
  })
  // gyors hozzáadás: a Next homework / Self-reflection elé, mint a tervezőben
  // fájlból feladat (feltöltés gombbal vagy az idővonalra húzva): fájlonként egy kártya, a fájl neve a cím
  const [uploading, setUploading] = useState(0)
  const [upErr, setUpErr] = useState('')
  const [dropOn, setDropOn] = useState(false)
  const patchItem = (id, fn) => update((d) => {
    const p = withSkeleton(getPlan(d, key))
    return { ...d, plans: { ...(d.plans || {}), [key]: { ...p, items: p.items.map((x) => (x.id === id ? { ...x, ...fn(x) } : x)) } } }
  })
  const fileTasks = async (files, opts = {}) => {
    setUpErr('')
    const one = files.length === 1 || opts.title
    const made = one ? [{ ...newItem(), org: opts.org || '', aim: opts.title || files[0].name.replace(/\.[^.]+$/, '') }] : files.map((f) => ({ ...newItem(), aim: f.name.replace(/\.[^.]+$/, '') }))
    made.forEach((it) => quickAdd(it))
    for (let k = 0; k < files.length; k++) {
      const target = one ? made[0] : made[k]
      setUploading((n) => n + 1)
      try {
        const r = await uploadFile(cls, files[k])
        patchItem(target.id, (x) => ({ resources: [...(x.resources || []), r] }))
      } catch (e) { setUpErr(e.message || 'Upload failed') } finally { setUploading((n) => n - 1) }
    }
  }
  const dropProps = key ? {
    onDragOver: (e) => { if ([...(e.dataTransfer?.types || [])].includes('Files')) { e.preventDefault(); setDropOn(true) } },
    onDragLeave: (e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDropOn(false) },
    onDrop: (e) => { const f = [...(e.dataTransfer?.files || [])]; setDropOn(false); if (f.length) { e.preventDefault(); fileTasks(f) } },
  } : {}
  const quickAdd = (it) => {
    update((d) => {
      const p = withSkeleton(getPlan(d, key))
      const its = [...p.items]
      const at = ['homework', 'reflection'].map((r) => its.findIndex((x) => x.role === r)).find((x) => x >= 0)
      its.splice(at ?? its.length, 0, it)
      return { ...d, plans: { ...(d.plans || {}), [key]: { ...p, items: its } } }
    })
    if (it.org === 'pairs' || it.org === 'groups') onOrgChange?.(it.org)
    setTimeout(() => track.current?.querySelector(`[data-step="${it.id}"]`)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }), 120)
  }
  let acc = 0

  return (
    <section className={`cr-lboard ${dropOn ? 'is-drop' : ''}`} aria-label="Lesson timeline" {...dropProps}>
      {dropOn && <div className="cr-lboard__drop" aria-hidden="true"><span><Art name="clip" className="cr-art cr-art--sm" />Drop to add as a new task</span></div>}
      {(uploading > 0 || upErr) && <p className={`cr-hint ${upErr ? 'is-neg' : ''} cr-lboard__up`} role="status">{upErr || `Uploading… (${uploading})`}</p>}
      <div className="cr-lboard__head">
        <span className="cr-lboard__calwrap">
          <button type="button" className="cr-lboard__calbtn" onClick={() => setCalOpen((o) => !o)} aria-expanded={calOpen} aria-label="Pick a lesson in the calendar" title="Pick a lesson in the calendar">
            <CalendarArt className="cr-lboard__icon" />
          </button>
          {calOpen && <LessonCalendar doc={doc} value={key} onPick={changeLesson} onClose={() => setCalOpen(false)} />}
        </span>
        <div className="cr-lboard__main">
          {key ? (
            <LessonPicker doc={doc} value={key} options={options.includes(key) ? options : [key, ...options]} nextKey={nowKey} planned={(k) => planned.includes(k)} onChange={changeLesson} />
          ) : (
            <b className="cr-lboard__none">No lessons yet</b>
          )}
          {/* dolgozat / szódolgozat ezen az órán – a választó alatt, vele egy vonalban */}
          {key && (() => {
            const tl = testsOnLesson(doc, key, lessonTimeline(doc))
            return tl.length > 0 && (
              <div className="cr-lboard__tests" role="note">
                {tl.map((t, i) => <span key={i} className={`is-${t.kind}`}><Art name={t.kind === 'vocab' ? 'vocabulary' : 'perfect_task'} className="cr-art cr-art--xs" />{t.rule ? t.title : `${t.kind === 'other' ? 'Note' : testKindLabel(t.kind)}${t.title ? `: ${t.title}` : ''}`}</span>)}
              </div>
            )
          })()}
        </div>
        {/* műveletek: ikonos gombok (a név a súgóban / képernyőolvasónak) */}
        <span className="cr-lboard__tools" role="group" aria-label="Lesson plan actions">
          {isPlanned && <button type="button" className="cr-iconbtn" onClick={() => setKreta(true)} aria-label="E-Kréta" title="E-Kréta – copy the lesson text, download files"><Icon.download /></button>}
          <button type="button" className="cr-iconbtn cr-inboxbtn" onClick={() => setBankOpen(true)} aria-label="Task bank" title="Task bank – tasks that did not fit into a lesson">
            <BankIcon className="cr-bankicon" />
            {(doc.bank || []).length > 0 && <i className="cr-inboxbtn__n">{doc.bank.length}</i>}
          </button>
        </span>
        {/* Új óraterv: a sor jobb szélén – a következő, még be nem tervezett órához */}
        <button type="button" className="cr-iconbtn cr-lboard__new" aria-label="Next empty lesson" title="Jump to the next lesson without tasks" onClick={() => {
          const from = nowKey || today
          const free = lessonTimeline(doc).find((k) => k >= from && !planned.includes(k))
          changeLesson(free || nowKey || today)
        }}><Icon.plus /></button>
      </div>
      {stepEdit && <PlanEditorBody key={stepEdit} doc={doc} update={update} cls={cls} initialKey={key} stepId={stepEdit} onClose={() => setStepEdit(null)} />}
      {bankOpen && <BankSheet doc={doc} update={update} lessonKey={key} onClose={() => setBankOpen(false)} />}
      {kreta && key && <KretaSheet doc={doc} cls={cls} lessonKey={key} onClose={() => setKreta(false)} />}
      {undo && (
        <div className="cr-undo" role="status">
          <span>{undo.bank ? 'Moved to the task bank' : `Moved to ${lessonLabel(undo.to, undefined, doc)}`}: <b>{undo.title}</b></span>
          <button className="cr-btn cr-btn--sm cr-btn--primary" onClick={() => { update((d) => (undo.bank ? unparkLast(d, undo.itemId, undo.key) : undoMove(d, undo.key, undo.itemId))); setUndo(null) }}>Undo</button>
        </div>
      )}
      {isPlanned && key && (
        <LessonProgress doc={doc} lessonKey={key} segs={items.map((it, i) => ({
          id: it.id,
          m: (it.role === 'hwreview' && !prevHw && !it.forced) || it.moved ? 0 : Number(it.minutes) || 0,
          color: typeColor(it),
          title: it.aim || (it.role === 'hwreview' ? 'Homework review' : ROLE_LABEL[it.role]) || `Task ${i + 1}`,
        }))} />
      )}

      {isPlanned ? (
        <>
          <div className="cr-trackwrap">
          <TrackArrows nav={nav} />
          <Reorder.Group as="ol" axis="x" values={items.map((x) => x.id)} onReorder={reorderBoard} layoutScroll className="cr-timeline__track cr-lboard__track" ref={track}>
            {items.map((it, i) => {
              const start = addMinutes(lessonStart(doc, key), acc)
              acc += (it.role === 'hwreview' && !prevHw && !it.forced) || it.moved ? 0 : Number(it.minutes) || 0
              const title = it.role === 'hwreview'
                ? (prevHw ? `Homework review: ${prevHw.items.map((h) => h.aim).filter(Boolean).join(' · ') || 'homework'}` : `Homework review${(it.aim || '').trim() ? `: ${it.aim.trim()}` : ''}`)
                : it.aim || (boardHwNo[it.id] ? `Next homework ${boardHwNo[it.id]}` : ROLE_LABEL[it.role]) || `Task ${i + 1}`
              const tags = (it.role ? [tagOf(it.role === 'reflection' ? 'reflection' : it.role)] : (it.tags || []).map(tagOf)).filter(Boolean)
                .map((t) => (t.id === 'homework' && boardHwNo[it.id] ? { ...t, label: `${t.label} ${boardHwNo[it.id]}` } : t))
              const org = ORG_FORMS.find((o) => o.id === it.org)
              const evs = doc.events.filter((e) => e.l === key && e.st === it.id)
              const sum = evs.reduce((s, e) => s + e.v, 0)
              const kids = new Set(evs.map((e) => e.s)).size
              const sel = active?.key === key && active?.itemId === it.id
              return (
                <BoardCard key={it.id} id={it.id} className={`cr-tcard cr-lcard ${sel ? 'is-selected' : ''} ${it.moved ? 'is-moved' : ''}`} style={{ '--tg': tags[0]?.color || '#C9B8C6' }}>
                  <button className="cr-lcard__btn" onClick={() => { if (!isHomeworkItem(it) && it.role !== 'extra') onSelect(sel ? null : { key, itemId: it.id, title, role: it.role || null }) }} aria-pressed={sel}>
                    <span className="cr-tcard__badge"><Art name={stepArt(it)} className="cr-art" /></span>
                    {/* nagy sorszám a kártya bal felső sarkában, félig kilógva */}
                    <span className="cr-lcard__no" aria-hidden="true">{i + 1}</span>
                    <span className="cr-tcard__kind"><span className="sr-only">Step {i + 1} · </span>{start && Number(it.minutes) > 0 ? `${start}–${addMinutes(start, Number(it.minutes))} · ` : ''}{it.minutes} min</span>
                    {tags.length > 0 && <span className="cr-tcard__skills">{tags.map((t) => <span key={t.id} className="cr-tag" style={{ '--tg': t.color }}>{t.label}</span>)}</span>}
                    <b className="cr-tcard__title">{title}</b>
                    {it.from && <small className="cr-lcard__from">↪ from {lessonLabel(it.from, undefined, doc)}</small>}
                    {!isHomeworkItem(it) && it.role !== 'extra' && (!trackMode || it.role === 'attendance') && <span className={`cr-lcard__pts ${evs.length ? 'has' : ''}`}>
                      {it.role === 'attendance' ? attSummary(doc, splitKey(key).date)
                        : evs.length ? `${sum > 0 ? '+' : ''}${sum} pts · ${kids} student${kids === 1 ? '' : 's'}` : sel ? 'Give points above ↑' : 'No points yet'}
                    </span>}
                  </button>
                  {/* részletek: leírás és feltöltött tartalmak. Kompakt nézetben rövidítve, kattintásra nyílik */}
                  {(() => {
                    const src = it.role === 'hwreview' && prevHw ? prevHw.items : [it]
                    const text = src.map((x) => x.activity).filter(Boolean).join('\n')
                    const res = src.flatMap((x) => x.resources || [])
                    const eq = src.map((x) => x.equipment).filter(Boolean).join(', ')
                    if (!text && !res.length && !eq) return null
                    const full = opened.has(it.id)
                    return (
                      <div className={`cr-lcard__detail ${full ? '' : 'is-compact'}`}>
                        {text && <RichText text={text} className="cr-tcard__note" />}
                        {res.length > 0 && <div className="cr-tcard__res">{res.map((r) => <Resource key={r.id} r={r} cls={cls} />)}</div>}
                        {full && eq && <p className="cr-tcard__meta"><span><Art name="bag" className="cr-art cr-art--xs" /> {eq}</span></p>}
                        {(text.length > 90 || (eq && !full)) && <button type="button" className="cr-link cr-lcard__more" aria-expanded={full} onClick={() => toggleOpen(it.id)}>{full ? 'Show less ▴' : 'Show more ▾'}</button>}
                      </div>
                    )
                  })()}
                  {/* nem maradt rá idő → a következő órára (visszavonható) */}
                  {it.moved ? (
                    <p className="cr-lcard__moved">→ Moved to {lessonLabel(it.moved, undefined, doc)} <button className="cr-link" onClick={() => { if (sel) onSelect(null); update((d) => undoMove(d, key, it.id)) }}>Undo</button></p>
                  ) : null}
                  {/* munkaforma – óra közben is átállítható */}
                  {/* a táblaíróból mentett szöveg – egy kattintással újra kivetíthető */}
                  {!it.moved && it.board?.text && (
                    <button className="cr-btn cr-btn--sm cr-lcard__action cr-lcard__action--light cr-lcard__board" onClick={() => onRunBoard?.({ text: it.board.text, secs: it.board.secs || 0, key, itemId: it.id })} title={it.board.text}>
                      <Icon.board />Board{it.board.secs ? ` · ${Math.floor(it.board.secs / 60)}:${String(it.board.secs % 60).padStart(2, '0')}` : ''}
                    </button>
                  )}
                  {/* lépésenkénti utasítások (Directions / Think–Pair–Share) vetítése */}
                  {!it.moved && hasSteps(it) && (
                    <button className="cr-btn cr-btn--sm cr-lcard__action cr-lcard__action--light" onClick={() => onRunSteps?.({ item: it, title, key })}>
                      <Icon.play />Instructions · {it.steps.filter((x) => (x.text || '').trim()).length} steps
                    </button>
                  )}
                  {!it.moved && it.role !== 'attendance' && it.role !== 'reflection' && it.role !== 'extra' && (
                    <div className="cr-lcard__org" role="radiogroup" aria-label="Organisation form">
                      {ORG_FORMS.map((o) => (
                        <button key={o.id} role="radio" aria-checked={it.org === o.id} title={o.label}
                          className={it.org === o.id ? 'is-on' : ''} onClick={() => setOrg(it.id, o.id)}>
                          <OrgIcon id={o.id} />{it.org === o.id && <span>{o.label}</span>}
                        </button>
                      ))}
                    </div>
                  )}
                  {!it.moved && (it.org === 'pairs' || it.org === 'groups') && it.role !== 'attendance' && (
                    <button className="cr-btn cr-btn--sm cr-lcard__action cr-lcard__action--light" onClick={() => {
                      onSelect({ key, itemId: it.id, title, role: it.role || null })
                      onMakeGroups(it.org === 'pairs' ? 2 : null, splitKey(key).date)
                    }}>
                      ✦ {it.org === 'pairs' ? 'Make pairs' : 'Make groups'}
                    </button>
                  )}
                  {/* pontadás ehhez a lépéshez */}
                  {!trackMode && !it.moved && stepSkills(doc, it).length > 0 && (
                    <button className="cr-btn cr-btn--primary cr-btn--sm cr-lcard__action" onClick={() => {
                      const step = { key, itemId: it.id, title, role: it.role || null }
                      onSelect(step)
                      onGivePoints(step)
                    }}>✓ Give points</button>
                  )}
                  {/* Overall evaluation: az óra dobogósai (a nap pontjai alapján) */}
                  {!trackMode && !it.moved && it.role === 'reflection' && onPodium && (
                    <button className="cr-btn cr-btn--sm cr-lcard__action cr-lcard__action--light" disabled={!doc.students.length}
                      title="Who collected the most points in this lesson?" onClick={() => onPodium(splitKey(key).date)}>
                      <TrophyIcon className="cr-lcard__trophy" />Podium
                    </button>
                  )}
                  {/* a jelenlét és a házi-ellenőrzés gombja magán a kártyán */}
                  {(it.role === 'attendance' || it.role === 'hwreview') && (
                    <button className="cr-btn cr-btn--primary cr-btn--sm cr-lcard__action" onClick={() => {
                      onSelect({ key, itemId: it.id, title, role: it.role })
                      if (it.role === 'attendance') onTakeAttendance(splitKey(key).date, key, it.id)
                      else onCheckHomework()
                    }}>
                      ✓ {it.role === 'attendance' ? 'Take attendance' : 'Check homework'}
                    </button>
                  )}
                  {/* Quizlet-felelős: pont az új szókészletért (egyben a szókészlet dátuma a diákoldalon) */}
                  {it.role === 'attendance' && quizletOn(doc) && ruleHas(doc, 'attendance', 'quizlet') && (() => {
                    const helpers = helpersOn(doc, splitKey(key).date)
                    const qs = [...(doc.skills?.positive || [])].find((k) => k.key === 'quizlet')
                    if (!helpers.length) return <button className="cr-link cr-lcard__qpick" onClick={() => onOpenQuizlet?.()}><Art name="quizlet" className="cr-art cr-art--xs" />Pick the Quizlet Master</button>
                    const given = qs && doc.events.some((e) => e.l === key && e.k === qs.id)
                    const names = helpers.map((id) => doc.students.find((s) => s.id === id)).filter(Boolean).map((s) => s.nick?.trim() || s.first).join(', ')
                    return (
                      <button className={`cr-btn cr-btn--sm cr-lcard__action cr-lcard__action--light cr-lcard__quizlet ${given ? 'is-given' : ''}`} disabled={!qs}
                        title={given ? 'Already given for this lesson – click to give again' : 'New word set uploaded – give the Quizlet Master point'}
                        onClick={() => onQuizlet?.({ ids: helpers, skill: qs, step: { key, itemId: it.id, title } })}>
                        <Art name="quizlet" className="cr-art cr-art--xs" />{given ? '✓ ' : ''}Quizlet · {names}
                      </button>
                    )
                  })()}
                  {/* a sorrend a kártya tetején lévő fogantyúval húzható; a sorszámok és az idők követik */}
                  <div className="cr-lcard__tools">
                    {!it.moved && (!it.role || it.role === 'warmer') && <>
                      {nextKeyAfter(doc, key) && <button type="button" className="cr-iconbtn cr-iconbtn--sm" aria-label="Move to the next lesson" title="No time left? Move it to the next lesson" onClick={() => { if (sel) onSelect(null); update((d) => moveToNext(d, key, it.id)); showUndo({ key, itemId: it.id, title, to: nextKeyAfter(doc, key) }) }}><Icon.next /></button>}
                      <button type="button" className="cr-iconbtn cr-iconbtn--sm" aria-label="Park in the task bank" title="Not now – park it in the task bank" onClick={() => { if (sel) onSelect(null); update((d) => parkItem(d, key, it.id)); showUndo({ key, itemId: it.id, title, bank: true }) }}><BankIcon className="cr-bankicon" /></button>
                    </>}
                    <span className="cr-spacer" />
                    <button type="button" className="cr-btn cr-btn--sm" onClick={() => { onSelect(null); setStepEdit(it.id) }} title="Edit this step"><Icon.pencil />Edit</button>
                  </div>
                </BoardCard>
              )
            })}
            <QuickAdd key="__add" onAdd={quickAdd} onFiles={fileTasks} />
            {/* jegyzet az órához: opcionális, a timeline jobb szélén – csak a tanárnak */}
            <LessonNotes key="__notes" doc={doc} update={update} lessonKey={key} label={lessonLabel(key, undefined, doc)} />
          </Reorder.Group>
          </div>
        </>
      ) : (
        <>
          {key ? (
            <div className="cr-trackwrap">
              <ol className="cr-timeline__track cr-lboard__track is-empty">
                <QuickAdd onAdd={quickAdd} onFiles={fileTasks} />
                <LessonNotes doc={doc} update={update} lessonKey={key} label={lessonLabel(key, undefined, doc)} />
              </ol>
            </div>
          ) : <p className="cr-hint cr-hint--center">Add your timetable in Class settings, then plan your first lesson.</p>}
        </>
      )}
    </section>
  )
}

// ── Szorgalmi feladatok: dedikált hely a tanári nézetben, a diákok (avatarok) alatt ──
// Az összes kiírt szorgalmi feladat: a még nyitottak elöl, a lezártak (határidő után) összecsukva.
const todayIso = () => dayKey()
// Órán bemutatta / papíron hozta: a tanár itt rendeli hozzá a diákokat → lépés az útlevélbe (mint a fotós elfogadás).
// Ugyanaz a „paper” beadás, mint a javító nézet „On paper ✓” gombja; újra kattintva visszavonható.
function ExtraAssign({ doc, t, work, post }) {
  const only = Array.isArray(t.it.to) && t.it.to.length ? t.it.to : null // egyénileg kiosztott: csak a címzettek
  const [busy, setBusy] = useState(null)
  const [err, setErr] = useState('')
  const subOf = (sid) => work?.[sid]?.subs?.[t.id]
  // digitálisan beadta (fotó / válaszok) → azt a javító nézetben kezeled, itt csak jelezzük
  const digital = (sub) => sub && !sub.draft && !sub.paper
  const given = (sub) => sub && sub.paper && sub.subOk !== false
  const flip = async (s) => {
    const sub = subOf(s.id)
    if (digital(sub)) return
    setBusy(s.id); setErr('')
    try { await post({ action: given(sub) ? 'reject' : 'paper', sid: s.id, task: t.id }) } catch { setErr('Could not save – try again.') } finally { setBusy(null) }
  }
  return (
    <div className="cr-xtassign">
      <p className="cr-xtassign__q">In class?</p>
      {err && <p className="cr-codeform__err" role="alert">{err}</p>}
      <div className="cr-xtassign__grid" role="group" aria-label="Students who did this extra task">
        {sortStudents(doc.students).filter((s) => !only || only.includes(s.id)).map((s) => {
          const sub = subOf(s.id)
          const on = given(sub), dig = digital(sub)
          return (
            <button key={s.id} type="button" className={`cr-qpick ${on || (dig && sub.subOk !== false) ? 'is-on' : ''} ${dig ? 'is-digital' : ''}`} aria-pressed={on} disabled={busy === s.id || dig}
              title={dig ? (sub.checked ? 'Handed in online – see the inbox' : 'Handed in online – check it in the inbox') : on ? 'Ticked – click to undo' : 'Did it – gives the steps'}
              onClick={() => flip(s)}>
              <Avatar a={s.avatar} /><span>{nameOf(s)}</span>{dig ? <small>online</small> : on ? <small>✓</small> : null}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function ExtraTasksPanel({ doc, cls, work = null, post = null, update, onEdit, onReviewExtra, onNewExtra, onEditExtra, onRunSteps, onExtraPoints }) {
  const [showOld, setShowOld] = useState(false)
  const [assigning, setAssigning] = useState(null) // melyik szorgalminál nyitott a diák-hozzárendelés
  const has = (it) => Boolean((it.aim || '').trim() || (it.activity || '').trim() || it.resources?.length || it.xt?.items?.length)
  // az óratervek szorgalmijai + az önálló (szekcióból kiírt) szorgalmik; a legújabb elöl
  const fromPlans = plannedKeys(doc).flatMap((key) => {
    const it = withSkeleton(getPlan(doc, key)).items.find((x) => x.role === 'extra' && has(x) && !x.moved)
    return it ? [{ key, it, id: taskIdOf(key, it.id), due: it.xt?.due || '', sort: key }] : []
  })
  const standalone = (doc.extras || []).map((e) => ({ key: 'x', it: e, id: taskIdOf('x', e.id), due: e.xt?.due || '', sort: dayKey(new Date(e.at || 0)) }))
  const tasks = [...fromPlans, ...standalone].sort((a, b) => (a.sort < b.sort ? 1 : -1))
  const closed = (t) => !isCurrent(t.it.xt) // nem aktuális → Extra work archive
  const active = tasks.filter((t) => !closed(t))
  const old = tasks.filter(closed)
  // aktuális ↔ archív (a feladat saját beállítása; az óraterv szorgalmija is)
  const setCurrent = (t, current) => update((d) => {
    const patch = (it) => ({ ...it, xt: { ...(it.xt || {}), current } })
    if (t.key === 'x') return { ...d, extras: (d.extras || []).map((e) => (e.id === t.it.id ? patch(e) : e)) }
    const p = withSkeleton(getPlan(d, t.key))
    return { ...d, plans: { ...(d.plans || {}), [t.key]: { ...p, items: p.items.map((x) => (x.id === t.it.id ? patch(x) : x)) } } }
  })
  const card = (t) => {
    const subs = Object.values(work || {}).map((w) => w.subs?.[t.id]).filter(Boolean)
    const open = subs.filter((x) => !x.checked).length
    return (
      <li key={t.id} className={`cr-xtpanel__task ${closed(t) ? 'is-closed' : ''}`}>
        <div className="cr-xtpanel__head">
          <b>{t.it.aim || 'Extra task'}</b>
          <small>{t.key === 'x' ? `Set on ${new Date(t.it.at || 0).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}` : `Lesson ${lessonLabel(t.key, { weekday: 'short', day: 'numeric', month: 'short' }, doc)}`}</small>
          <CurrentTag current={!closed(t)} />
        </div>
        {Array.isArray(t.it.to) && t.it.to.length > 0 && (
          <p className="cr-xtdone cr-xtfor"><span>Just for:</span>
            {sortStudents(doc.students).filter((s) => t.it.to.includes(s.id)).map((s) => <span key={s.id} className="cr-qpick is-on"><Avatar a={s.avatar} /><span>{nameOf(s)}</span></span>)}
          </p>
        )}
        {t.it.activity && <RichText text={t.it.activity} className="cr-xtpanel__text" />}
        {t.it.resources?.length > 0 && <div className="cr-tcard__res">{t.it.resources.map((r) => <Resource key={r.id} r={r} cls={cls} />)}</div>}
        {assigning === t.id && post && work && <ExtraAssign doc={doc} t={t} work={work} post={post} />}
        {/* lezárt hozzárendelés: akik órán / papíron megcsinálták, a kártyán is látszanak */}
        {assigning !== t.id && (() => {
          const done = sortStudents(doc.students).filter((s) => { const sb = work?.[s.id]?.subs?.[t.id]; return sb && sb.paper && sb.subOk !== false })
          return done.length > 0 && (
            <p className="cr-xtdone"><span>In class:</span>
              {done.map((s) => <span key={s.id} className="cr-qpick is-on"><Avatar a={s.avatar} /><span>{nameOf(s)}</span></span>)}
            </p>
          )
        })()}
        <div className="cr-xtpanel__actions">
          <small>{t.it.xt?.items?.length ? `${t.it.xt.items.length} answers in the key` : 'No answer key yet'}</small>
          <span className="cr-spacer" />
          {post && work && (
            <button type="button" className={`cr-btn cr-btn--sm ${assigning === t.id ? 'is-on' : ''}`} aria-expanded={assigning === t.id} onClick={() => setAssigning(assigning === t.id ? null : t.id)}
              title="Done in class or on paper – tick the students, they get the steps">
              <Icon.check />{assigning === t.id ? 'Done' : 'Students'}
            </button>
          )}
          {hasSteps(t.it) && <button type="button" className="cr-iconbtn" onClick={() => onRunSteps?.({ item: t.it, title: t.it.aim || 'Extra task' })} aria-label="Instructions" title="Instructions"><Icon.play /></button>}
          {update && (
            <button type="button" className="cr-iconbtn" onClick={() => setCurrent(t, closed(t))}
              aria-label={closed(t) ? 'Make current' : 'Move to archive'} title={closed(t) ? 'Make current – back on the students’ main page' : 'Move to the Extra work archive (still open any time)'}>
              {closed(t) ? <Icon.sun /> : <SleepIcon className="cr-sleepicon" />}
            </button>
          )}
          <button type="button" className="cr-iconbtn" onClick={() => (t.key === 'x' ? onEditExtra?.(t.it) : onEdit(t.key))} aria-label="Edit" title="Edit"><Icon.pencil /></button>
          <button type="button" className={`cr-iconbtn cr-inboxbtn ${open ? 'is-todo' : ''}`} onClick={() => onReviewExtra?.(t.id)}
            aria-label={`Handed in: ${subs.length}${open ? `, ${open} to check` : ''}`} title={`Handed in: ${subs.length}${open ? ` · ${open} to check` : ''}`}>
            <TrayIcon className="cr-trayicon" />
            {subs.length > 0 && <i className={`cr-inboxbtn__n ${open ? '' : 'is-quiet'}`}>{subs.length}</i>}
          </button>
        </div>
      </li>
    )
  }
  return (
    <section className="cr-xtpanel" aria-label="Extra tasks">
      <div className="cr-xtpanel__top">
        <h3><Art name="extra_hw" className="cr-art cr-art--lg" />Extra tasks</h3>
        <span className="cr-spacer" />
        {onExtraPoints && <button className="cr-btn cr-xtpanel__new" onClick={onExtraPoints} title="Points for extra work – not tied to a lesson or a task"><Art name="extra_hw" className="cr-art cr-art--xs" />Extra points</button>}
        {onNewExtra && <button className="cr-btn cr-btn--primary cr-xtpanel__new" onClick={onNewExtra}><Icon.plus />New extra task</button>}
      </div>
      {!tasks.length ? (
        <p className="cr-muted">No extra tasks yet – create one here, or add it to a lesson plan (Edit plan → Extra task). Several can be open at the same time.</p>
      ) : (
        <>
          {active.length ? <ul className="cr-xtpanel__list">{active.map(card)}</ul> : <p className="cr-muted">No current extra task right now.</p>}
          {old.length > 0 && (
            <>
              <button className="cr-link cr-xtpanel__more" onClick={() => setShowOld(!showOld)} aria-expanded={showOld}><ArchiveIcon className="cr-bankicon cr-bankicon--sm" /> Extra work archive ({old.length}) {showOld ? '▴' : '▾'}</button>
              {showOld && <ul className="cr-xtpanel__list">{old.map(card)}</ul>}
            </>
          )}
        </>
      )}
    </section>
  )
}
