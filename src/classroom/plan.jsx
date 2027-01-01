import { useBackClose } from '../backstack.js'
import { OrgIcon } from './orgicon.jsx'
import { currentUnit } from './teamscore.jsx'
import { useEffect, useRef, useState } from 'react'
import LessonCalendar from './lessoncal.jsx'
import { createPortal } from 'react-dom'
import { Reorder, useDragControls } from 'framer-motion'
import { Sheet, Icon } from './ui.jsx'
import { lockBody, unlockBody } from '../lib/bodylock.js'
import { Art, fileArt, stepArt } from './art.jsx'
import { TeacherFiles } from './dossier.jsx'
import { KretaSheet } from './kreta.jsx'
import { YearPanel, FilesPanel, AccessPanel, DeleteClassPanel } from './upkeep.jsx'
import { ExtraTaskSetup, taskIdOf } from './extratask.jsx'
import { PlanCopy } from './plancopy.jsx'
import { PlanPaste, PasteIcon } from './planpasteui.jsx'
import { takeHandoff } from './planpaste.js'
import { BankPicker, BankSheet, BankIcon } from './bank.jsx'
import { TimetableGrid, useOtherSchedules, toggleSlot, toggleHistSlot } from './timetable.jsx'
import { RichText, FormatBar, EnglishCheck, fmtKeys } from './richtext.jsx'
import { StepsEditor, hasSteps } from './steps.jsx'
import { QuizletSettings, TestsSettings } from './quizletui.jsx'
import { helpersOn, quizletOn, testsOnLesson, testKindLabel, unitOn, unitEnd, unitsSorted } from './quizlet.js'
import { UnitBar, useUnitInfo } from './unitbar.jsx'
import { InlineText, InlineNote, InlineMinutes, TagPicker, AddRes } from './inlinecard.jsx'
import { SyllabusPlanner } from './syllabus.jsx'
import { PrepSheet, lessonCodes } from './prep.jsx'
import { IdiomPrep } from './idiom.jsx'
import { QuizBuilder } from './quizbuilder.jsx'
import { gameArt } from './games.jsx'
import { InsightSettings } from './insight.jsx'
import { GameSave } from './gamesave.jsx'
import { useGameData } from './teamgame.jsx'
import { MethodBank, itemFromMethod, readyGame } from './methodbank.jsx'
import { AnswersSheet, hasAnswers } from './answers.jsx'
import { ORG_FORMS, sortedHist, WEEKDAYS, addMinutes, dayKey, getPlan, lessonLabel, lessonTimeline, newItem, nextLessonKey, splitKey, tagOf, uid, previousHomework, withSkeleton, ROLE_LABELS, isHomeworkItem, newHomeworkItem, homeworkNumbers, TASK_TAGS, plannedKeys, BELLS, isShortDay, lessonStart, lessonLength, breakOn, moveToNext, undoMove, nextKeyAfter, parkItem, unparkLast, ruleHas, projName } from './model.js'
import { LessonNotes } from './notes.jsx'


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
export function Lightbox({ url, mime = '', name, onClose, yt = null, file = true }) {
  useBackClose(onClose)
  useEffect(() => {
    const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } }
    document.addEventListener('keydown', esc, true)
    lockBody()
    return () => { document.removeEventListener('keydown', esc, true); unlockBody() }
  }, [onClose])
  let media
  if (yt) media = <iframe className="cr-lightbox__yt" src={`https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0`} title={name || 'YouTube video'} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
  else if (mime.startsWith('image/')) media = <img src={url} alt={name || ''} />
  else if (mime.startsWith('audio/')) media = <div className="cr-lightbox__audio"><Art name="headphones" className="cr-art" /><b>{name}</b><audio controls autoPlay src={url} /></div>
  else if (mime.startsWith('video/')) media = <video className="cr-lightbox__video" controls autoPlay src={url} />
  else media = <iframe src={url} title={name || 'PDF'} />
  return createPortal(
    <div className="cr-lightbox" role="dialog" aria-label={name || 'Preview'} onClick={onClose}>
      <div className="cr-lightbox__bar" onClick={(e) => e.stopPropagation()}>
        <b>{name}</b>
        <span className="cr-spacer" />
        {file ? <a className="cr-btn cr-btn--sm" href={url} download={name || true}><Icon.download />Download</a> : <a className="cr-btn cr-btn--sm" href={url} target="_blank" rel="noopener noreferrer">Open on YouTube</a>}
        <button type="button" className="cr-iconbtn cr-iconbtn--sm" onClick={onClose} aria-label="Close"><Icon.close /></button>
      </div>
      <div className={`cr-lightbox__body${yt || mime.startsWith('video/') ? ' is-video' : ''}`} onClick={(e) => e.stopPropagation()}>{media}</div>
    </div>,
    document.body,
  )
}

// Cetli-előnézet a tábla cetlijein: legfeljebb 3 kis bélyeg (videó, kép, hang, PDF, link); koppintásra nagyban nyílik
export function NoteMedia({ resources, cls }) {
  const [open, setOpen] = useState(null)
  const list = (resources || []).slice(0, 3)
  if (!list.length) return null
  const more = (resources || []).length - list.length
  const stop = (e) => e.stopPropagation()
  return (
    <span className="cr-nmedia" onPointerDown={stop} onClick={stop}>
      {list.map((r) => {
        const url = r.type === 'file' ? fileUrl(r.cls || cls, r.fileId) : r.url
        const mime = r.mime || ''
        const yt = r.type !== 'file' ? ytId(url) : null
        const viewable = yt || (r.type === 'file' && /^(image|audio|video)\/|^application\/pdf$/.test(mime))
        let inner
        if (yt) inner = <><img src={`https://i.ytimg.com/vi/${yt}/mqdefault.jpg`} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.visibility = "hidden" }} /><i className="cr-nmedia__play" aria-hidden><Icon.play /></i></>
        else if (r.type === 'file' && mime.startsWith('image/')) inner = <img src={url} alt="" loading="lazy" />
        else if (r.type === 'file' && mime.startsWith('video/')) inner = <><Art name="video" className="cr-art" /><i className="cr-nmedia__play" aria-hidden><Icon.play /></i></>
        else if (r.type === 'file' && mime.startsWith('audio/')) inner = <Art name="headphones" className="cr-art" />
        else if (r.type === 'file') inner = <Art name={fileArt(mime)} className="cr-art" />
        else inner = <Art name="link" className="cr-art" />
        const label = `${viewable ? 'Show' : 'Open'} ${r.name || (yt ? 'YouTube video' : 'attachment')}`
        return viewable
          ? <button key={r.id} type="button" className={`cr-nmedia__t${yt || mime.startsWith('image/') ? ' is-pic' : ''}`} aria-label={label} title={r.name} onClick={() => setOpen({ url, mime, name: r.name || (yt ? 'YouTube video' : ''), yt, file: r.type === 'file' })}>{inner}</button>
          : <a key={r.id} className="cr-nmedia__t" href={url} target="_blank" rel="noopener noreferrer" aria-label={label} title={r.name || hostOf(url)}>{inner}</a>
      })}
      {more > 0 && <span className="cr-nmedia__more">+{more}</span>}
      {open && <Lightbox {...open} onClose={() => setOpen(null)} />}
    </span>
  )
}

// ── Forrás megjelenítése (tanár és diák is ezt látja): képek és PDF-ek kis előnézettel, kattintásra nagyítható ──
export function Resource({ r, cls, onRemove }) {
  const [view, setView] = useState(false)
  const url = r.type === 'file' ? fileUrl(r.cls || cls, r.fileId) : r.url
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
// ── Idiom of the day: külön eszköz a lebegő gombsorból – a következő óra (vagy bármelyik kiválasztott) kártyája ──
export function IdiomSheet({ doc, update, onClose }) {
  const timeline = lessonTimeline(doc)
  const nextKey = nextLessonKey(doc)
  const [key, setKey] = useState(nextKey || timeline[timeline.length - 1] || null)
  const codes = key ? lessonCodes(doc, key) : []
  const unit = codes[0] ? Number(codes[0].split('.')[0]) : Number(String(unitOn(doc, String(key || '').slice(0, 10))?.name || '').match(/(\d{1,2})/)?.[1]) || null
  return (
    <Sheet title="Idiom of the day" icon={<span className="cr-herotile"><Art name="speaking" className="cr-art" /></span>} color="#6F9BD8" wide onClose={onClose} className="cr-idsheet">
      {key && timeline.length > 0 && (
        <div className="cr-idsheet__pick">
          <LessonPicker doc={doc} value={key} nextKey={nextKey} options={timeline} planned={(k) => Boolean(doc.plans?.[k])} onChange={setKey} />
        </div>
      )}
      {key ? <IdiomPrep key={key} doc={doc} update={update} lessonKey={key} unit={unit} /> : <p className="cr-muted">Set up the timetable first – the idiom is planned for a lesson.</p>}
    </Sheet>
  )
}

export function LessonPicker({ value, options: given, nextKey, planned, onChange, doc = null }) {
  // időrendben (a kijelölt óra is a helyére kerül, nem a lista elejére), így a hónapok nem keverednek
  const options = [...new Set(given)].sort()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useBackClose(() => setOpen(false), open)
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
            <input type="number" min={stepsMin} max={maxMinutes} value={item.minutes ?? ''} placeholder="–"
              onChange={(e) => onChange({ minutes: e.target.value === '' && !stepsMin ? '' : Math.max(stepsMin, Math.min(maxMinutes, Math.round(Number(e.target.value) || 0))) })}
              title={stepsMin ? `Min. ${stepsMin} min (the instructions' timers) · max. ${maxMinutes} min (lesson length)` : `Max. ${maxMinutes} min (lesson length)`} aria-label="Minutes" />
            <small>min</small>
          </span>
          {!simple && start && Number(item.minutes) > 0 && <small className="cr-prow__clock" title={`Ends at ${start}`}>→{start}</small>}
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
export { OrgIcon }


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
  { id: 'calendar', label: 'Calendar', art: 'calendar', hint: 'Timetable, school year, breaks' },
  { id: 'syllabus', label: 'Syllabus', art: 'reading', hint: 'Units across the year' },
  { id: 'units', label: 'Units & tests', art: 'quiz', hint: 'Unit dates, Quizlet, tests' },
  { id: 'access', label: 'Access & data', art: 'lock', hint: 'Name, address, password, backup' },
  { id: 'files', label: 'Teacher files', art: 'pack', hint: 'Dossiers, story bank' },
]
export function ClassSettings({ doc, update, onClose, className = '', cls, onReload, meta, onClassesChanged, initialTab = 'calendar' }) {
  const [tab, setTab] = useState(initialTab)
  const sched = doc.schedule || []
  const others = useOtherSchedules(cls, tab === 'calendar')
  const cal = doc.calendar || {}
  const setUnits = (fn) => update((d) => ({ ...d, units: fn(d.units || []) }))
  const setCal = (patch) => update((d) => ({ ...d, calendar: { ...(d.calendar || {}), ...(typeof patch === 'function' ? patch(d.calendar || {}) : patch) } }))
  const shortDays = [...(doc.shortDays || [])].sort()
  const [newShort, setNewShort] = useState('')
  const [histUntil, setHistUntil] = useState('')
  const count = sched.length

  return (
    <Sheet title={`${className ? `${className} – ` : ''}Class settings`} onClose={onClose} wide className="cr-settings">
      <div className="cr-set">
      <nav className="cr-set__nav" role="tablist" aria-label="Settings">
        {SETTINGS_TABS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={`cr-set__tab${tab === t.id ? ' is-active' : ''}`} onClick={() => setTab(t.id)}>
            <span className="cr-set__tile"><Art name={t.art} className="cr-art" /></span>
            <span className="cr-set__tl"><b>{t.label}</b><small>{t.hint}</small></span>
          </button>
        ))}
      </nav>
      <div className="cr-set__main" role="tabpanel">
      {tab === 'syllabus' && <section className="cr-set__card c-plain"><SyllabusPlanner doc={doc} update={update} cls={cls} /></section>}
      {tab === 'files' && <section className="cr-set__card c-plain"><TeacherFiles /></section>}
      {tab === 'calendar' && (<>
      <section className="cr-set__card c-sun">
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

      </section>
      <section className="cr-set__card c-sky">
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

      </section>
      <section className="cr-set__card c-rose">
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

      </section>
      <section className="cr-set__card c-mint">
      <h3 className="cr-settings__h">School year <span className="cr-muted">· shared by all classes</span></h3>
      <div className="cr-year">
        <label className="cr-year__f"><span>First day</span><input type="date" value={cal.start || ''} onChange={(e) => setCal({ start: e.target.value })} /></label>
        <label className="cr-year__f"><span>Last day</span><input type="date" value={cal.end || ''} onChange={(e) => setCal({ end: e.target.value })} /></label>
      </div>
      <ul className="cr-breaks">
        {(cal.breaks || []).map((b) => (
          <li key={b.id}>
            <input value={b.name} placeholder="Break, e.g. Winter break" onChange={(e) => setCal((c) => ({ breaks: c.breaks.map((x) => (x.id === b.id ? { ...x, name: e.target.value } : x)) }))} aria-label="Break name" />
            <input type="date" value={b.from || ''} onChange={(e) => setCal((c) => ({ breaks: c.breaks.map((x) => (x.id === b.id ? { ...x, from: e.target.value, to: x.to && x.to >= e.target.value ? x.to : '' } : x)) }))} aria-label="From" />
            <span className="cr-muted">–</span>
            <input type="date" value={b.to || ''} min={b.from || undefined} onChange={(e) => setCal((c) => ({ breaks: c.breaks.map((x) => (x.id === b.id ? { ...x, to: e.target.value } : x)) }))} aria-label="To" />
            <button className="cr-iconbtn cr-iconbtn--sm" aria-label="Remove break" onClick={() => setCal((c) => ({ breaks: c.breaks.filter((x) => x.id !== b.id) }))}><Icon.close /></button>
          </li>
        ))}
      </ul>
      <button className="cr-btn cr-btn--sm" onClick={() => setCal((c) => ({ breaks: [...(c.breaks || []), { id: uid(), name: '', from: '', to: '' }] }))}>
        <Icon.plus />Add break / day off
      </button>

      </section>
      </>)}
      {tab === 'units' && (<>
      <section className="cr-set__card c-lilac">
      <h3 className="cr-settings__h">Units <small className="cr-muted">· the end date is optional: a unit runs until the next one starts</small></h3>
      <ul className="cr-breaks">
        {[...(doc.units || [])].sort((a, b) => ((a.from || '9') < (b.from || '9') ? -1 : 1)).map((u) => (
          <li key={u.id}>
            <input value={u.name} placeholder="Unit name, e.g. Unit 3 – Food" onChange={(e) => setUnits((l) => l.map((x) => (x.id === u.id ? { ...x, name: e.target.value } : x)))} aria-label="Unit name" />
            <input type="date" value={u.from || ''} onChange={(e) => setUnits((l) => l.map((x) => (x.id === u.id ? { ...x, from: e.target.value, to: x.to && x.to >= e.target.value ? x.to : '' } : x)))} aria-label="Start" />
            <span className="cr-muted">–</span>
            <input type="date" value={u.to || ''} min={u.from || undefined} onChange={(e) => setUnits((l) => l.map((x) => (x.id === u.id ? { ...x, to: e.target.value } : x)))} aria-label="End (optional)" title="Optional – without an end date the unit runs until the next one starts" />
            <button className="cr-iconbtn cr-iconbtn--sm" aria-label="Remove unit" onClick={() => setUnits((l) => l.filter((x) => x.id !== u.id))}><Icon.close /></button>
          </li>
        ))}
      </ul>
      <button className="cr-btn cr-btn--sm" onClick={() => setUnits((l) => [...l, { id: uid(), name: '', from: '', to: '' }])}>
        <Icon.plus />Add unit
      </button>

      </section>
      <section className="cr-set__card c-sky"><QuizletSettings doc={doc} update={update} /></section>
      <section className="cr-set__card c-sun"><TestsSettings doc={doc} update={update} /></section>
      <section className="cr-set__card c-lilac"><InsightSettings doc={doc} update={update} /></section>
      </>)}
      {tab === 'access' && (<>
      <section className="cr-set__card c-sky"><AccessPanel cls={cls} meta={meta} onChanged={onClassesChanged} /></section>
      <section className="cr-set__card c-mint"><YearPanel doc={doc} cls={cls} onReload={() => { onClose(); onReload?.() }} /></section>
      <section className="cr-set__card c-sun"><FilesPanel doc={doc} cls={cls} /></section>
      <DeleteClassPanel cls={cls} meta={meta} onDeleted={async () => { onClose(); await onClassesChanged?.() }} />
      </>)}
      </div>
      </div>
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
  const text = state === 'live' ? `${elapsed} min elapsed · ${length - elapsed} min left`
    : state === 'done' ? 'Lesson finished'
      : date === today ? `Starts in ${toMin(start) - nowMin} min` : `${length} min lesson`
  return (
    <div className={`cr-lprog is-${state}`} role="progressbar" aria-valuemin={0} aria-valuemax={length} aria-valuenow={Math.max(0, Math.min(length, elapsed))} aria-label="Lesson progress">
      <div className="cr-lprog__row">
        <b>{start}</b>
        <span className="cr-lprog__text">{text}</span>
        <b>{end}</b>
      </div>
      <div className="cr-lprog__bar">
        <div className="cr-lprog__segs" aria-hidden="true">
          <span className="cr-lprog__free" style={{ flexGrow: 1 }} />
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
function QuickAdd({ onAdd, onFiles, dropped = [], onRestore }) {
  const [text, setText] = useState('')
  const [org, setOrg] = useState('')
  const ref = useRef(null)
  const fileRef = useRef(null)
  const add = () => {
    const t = text.trim()
    if (!t) { ref.current?.focus(); return }
    const it = { ...newItem(), minutes: '', org }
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
        {dropped.length > 0 && (
          <span className="cr-quickadd__back">
            <small>Put back</small>
            {dropped.map((r) => <button key={r} type="button" className="cr-plan__restorebtn" onClick={() => onRestore(r)}><Icon.plus />{ROLE_LABELS[r]}</button>)}
          </span>
        )}
      </form>
    </li>
  )
}

export function LessonBoard({ doc, update, cls, onEdit, onCheckHomework, onTakeAttendance, onMakeGroups, work = null, onReviewExtra, onRunSteps, onQuizlet, onOpenQuizlet, onOrgChange, onLessonChange = null, onRunBoard = null, onRunGame = null }) {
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
  const [pasteOpen, setPasteOpen] = useState(false) // óraterv importálása (Claude-ból bemásolt szöveg)
  const [pasteInit, setPasteInit] = useState('')
  // a dosszié „Copy to lesson planner” gombja: bezárja a Prep lapot, és kitöltve nyitja a „Paste from Claude” mezőt
  useEffect(() => {
    const f = () => { const t = takeHandoff(); if (t == null) return; setPrepOpen(false); setPasteInit(t); setPasteOpen(true) }
    window.addEventListener('cr-plan-handoff', f)
    return () => window.removeEventListener('cr-plan-handoff', f)
  }, [])
  const [copyOpen, setCopyOpen] = useState(false) // az óraterv másolása másik órára / csoportba
  const setBoardPlan = (fn) => update((d) => ({ ...d, plans: { ...(d.plans || {}), [key]: withSkeleton(fn(withSkeleton(getPlan(d, key)))) } }))
  const [undo, setUndo] = useState(null) // { key, itemId, title, to | bank } – az imént áttolt / gyűjteménybe tett feladat
  const [bankOpen, setBankOpen] = useState(false)
  const [answers, setAnswers] = useState(null) // a rögzített játék tartalma a megoldásokkal
  const [quizOpen, setQuizOpen] = useState(false) // Quiz builder (true, vagy a tervből: { saved, itemId }): szódolgozat / nyelvtani röpdolgozat
  const [prepOpen, setPrepOpen] = useState(false) // felkészülés: a lecke szavai, tipikus hibák, kereső
  const [mbOpen, setMbOpen] = useState(null) // módszertár: { mode: 'fill', id } a warmer kártyáról, { mode: 'add' } az eszköztárról
  // a kártyák alapból kompaktak; a részletek a kártyán belüli „Show more” gombbal nyílnak
  const [opened, setOpened] = useState(() => new Set())
  const toggleOpen = (id) => setOpened((s0) => { const n = new Set(s0); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const undoTimer = useRef(null)
  const showUndo = (u) => { clearTimeout(undoTimer.current); setUndo(u); undoTimer.current = setTimeout(() => setUndo(null), 10000) }
  const track = useRef(null)

  const plan = key ? withSkeleton(getPlan(doc, key)) : { title: '', items: [] }
  const isPlanned = key && planned.includes(key)
  const prevHw = key ? previousHomework(doc, key) : null
  // a szorgalmi nem az óra része (több órán át beadható): az avatarok alatti Extra tasks panelen kezeljük
  const items = plan.items.filter((it) => !(it.role === 'hwreview' && !prevHw && !it.forced) && it.role !== 'extra')
  const boardHwNo = homeworkNumbers(items)
  const nav = useTrackNav(track)

  const changeLesson = (k) => setKey(k)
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
  // fájl(ok) egy meglévő kártyához
  const attachFiles = async (id, files) => {
    setUpErr('')
    for (const f of files) {
      setUploading((n) => n + 1)
      try { const r = await uploadFile(cls, f); patchItem(id, (x) => ({ resources: [...(x.resources || []), r] })) } catch (e) { setUpErr(e.message || 'Upload failed') } finally { setUploading((n) => n - 1) }
    }
  }
  const fileTasks = async (files, opts = {}) => {
    setUpErr('')
    const one = files.length === 1 || opts.title
    const made = one ? [{ ...newItem(), minutes: '', org: opts.org || '', aim: opts.title || files[0].name.replace(/\.[^.]+$/, '') }] : files.map((f) => ({ ...newItem(), minutes: '', aim: f.name.replace(/\.[^.]+$/, '') }))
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

  return (
    <section className={`cr-lboard ${dropOn ? 'is-drop' : ''}`} aria-label="Lesson timeline" {...dropProps}>
      {dropOn && <div className="cr-lboard__drop" aria-hidden="true"><span><Art name="clip" className="cr-art cr-art--sm" />Drop to add as a new task</span></div>}
      {(uploading > 0 || upErr) && <p className={`cr-hint ${upErr ? 'is-neg' : ''} cr-lboard__up`} role="status">{upErr || `Uploading… (${uploading})`}</p>}
      {key && <LessonUnit doc={doc} lessonKey={key} />}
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
          {key && <button type="button" className="cr-iconbtn" onClick={() => setPasteOpen(true)} aria-label="Import a lesson plan" title="Import – paste a lesson plan, a warmer or a homework text (e.g. from Claude)"><PasteIcon className="cr-planpaste__icon" /></button>}
          {key && <button type="button" className="cr-iconbtn" onClick={() => setPrepOpen(true)} aria-label="Prep" title="Prep – the lesson’s words with meaning and pronunciation, typical mistakes, and a search in the whole book"><Art name="prep" className="cr-art cr-art--xs" /></button>}
          {key && <button type="button" className="cr-iconbtn" onClick={() => setQuizOpen(true)} aria-label="Quiz builder" title="Quiz builder – a vocabulary or grammar quiz in versions A and B, with answer key and scores"><Art name="writing" className="cr-art cr-art--xs" /></button>}
          {key && <button type="button" className="cr-iconbtn" onClick={() => setMbOpen({ mode: 'add' })} aria-label="Method bank" title="Method bank – warmers, fillers, review games and coolers for this lesson"><Art name="brain" className="cr-art cr-art--xs" /></button>}
          {isPlanned && <button type="button" className="cr-iconbtn" onClick={() => setCopyOpen(true)} aria-label="Copy plan" title="Copy this plan to another lesson or class"><Art name="copy" className="cr-art cr-art--xs" /></button>}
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
      {bankOpen && <BankSheet doc={doc} update={update} lessonKey={key} onClose={() => setBankOpen(false)} />}
      {answers && <AnswersSheet item={answers} onClose={() => setAnswers(null)} />}
      {quizOpen && (
        <GameSave key={`quiz-${quizOpen.itemId || ''}`} doc={doc} update={update} lessonKey={key} itemId={quizOpen.itemId || null} saved={quizOpen.saved || null} tool="quiz" label={(m, st) => st.quiz?.name || `${st.kind || 'Vocabulary'} quiz`}>
          <QuizBuilder doc={doc} update={update} lessonKey={key} unitNow={currentUnit(doc, String(key || '').slice(0, 10), key)} onClose={() => setQuizOpen(false)} />
        </GameSave>
      )}
      {prepOpen && key && <PrepSheet doc={doc} update={update} lessonKey={key} onClose={() => setPrepOpen(false)} />}
      {mbOpen && key && (
        <MethodBank doc={doc} lessonKey={key} mode={mbOpen.mode} initialType={mbOpen.mode === 'fill' ? 'warmer' : null} onClose={() => setMbOpen(null)}
          onPick={(m) => {
            if (mbOpen.mode === 'fill') patchItem(mbOpen.id, () => itemFromMethod(m, 'warmer'))
            else quickAdd({ ...newItem(), ...itemFromMethod(m) })
            setMbOpen(null)
          }} />
      )}
      {pasteOpen && key && (
        <Sheet title={`Import a lesson plan · ${lessonLabel(key, undefined, doc)}`} onClose={() => { setPasteOpen(false); setPasteInit('') }} wide>
          <PlanPaste key={`${key}-${pasteInit.length}`} initial={pasteInit} plan={withSkeleton(getPlan(doc, key))} length={lessonLength(doc, key)} onApply={(fn) => { setBoardPlan(fn); setPasteOpen(false); setPasteInit('') }} onClose={() => { setPasteOpen(false); setPasteInit('') }} />
        </Sheet>
      )}
      {copyOpen && key && (
        <Sheet title={`Copy plan · ${lessonLabel(key, undefined, doc)}`} onClose={() => setCopyOpen(false)} wide>
          <PlanCopy key={key} cls={cls} plan={withSkeleton(getPlan(doc, key))} fromKey={key} doc={doc} update={update} onClose={() => setCopyOpen(false)} />
        </Sheet>
      )}
      {kreta && key && <KretaSheet doc={doc} cls={cls} lessonKey={key} onClose={() => setKreta(false)} />}
      {undo && (
        <div className="cr-undo" role="status">
          <span>{undo.deleted ? 'Deleted' : undo.bank ? 'Moved to the task bank' : `Moved to ${lessonLabel(undo.to, undefined, doc)}`}: <b>{undo.title}</b></span>
          <button className="cr-btn cr-btn--sm cr-btn--primary" onClick={() => {
            update((d) => {
              if (undo.deleted) { const plans = { ...(d.plans || {}) }; if (undo.prev) plans[undo.key] = undo.prev; else delete plans[undo.key]; return { ...d, plans } }
              return undo.bank ? unparkLast(d, undo.itemId, undo.key) : undoMove(d, undo.key, undo.itemId)
            })
            setUndo(null)
          }}>Undo</button>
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
              const title = it.role === 'hwreview'
                ? (prevHw ? `Homework review: ${prevHw.items.map((h) => h.aim).filter(Boolean).join(' · ') || 'homework'}` : `Homework review${(it.aim || '').trim() ? `: ${it.aim.trim()}` : ''}`)
                : it.aim || (boardHwNo[it.id] ? `Next homework ${boardHwNo[it.id]}` : ROLE_LABEL[it.role]) || `Task ${i + 1}`
              const tags = (it.role ? [tagOf(it.role === 'reflection' ? 'reflection' : it.role)] : (it.tags || []).map(tagOf)).filter(Boolean)
                .map((t) => (t.id === 'homework' && boardHwNo[it.id] ? { ...t, label: `${t.label} ${boardHwNo[it.id]}` } : t))
              // a kártyán szerkeszthető (cím, szöveg, percek, címkék, fájlok); a jelenlét és a házi-ellenőrzés kártyája nem
              const editable = !it.moved && it.role !== 'attendance' && it.role !== 'hwreview'
              return (
                <BoardCard key={it.id} id={it.id} className={`cr-tcard cr-lcard ${it.moved ? 'is-moved' : ''}`} style={{ '--tg': tags[0]?.color || '#C9B8C6' }}>
                  <div className="cr-lcard__btn">
                    <span className="cr-tcard__badge"><Art name={stepArt(it)} className="cr-art" /></span>
                    {/* nagy sorszám a kártya bal felső sarkában, félig kilógva */}
                    <span className="cr-lcard__no" aria-hidden="true">{i + 1}</span>
                    <span className="sr-only">Step {i + 1}</span>
                    {tags.length > 0 && (it.role || !editable) && <span className="cr-tcard__skills">{tags.map((t) => <span key={t.id} className="cr-tag" style={{ '--tg': t.color }}>{t.label}</span>)}</span>}
                    {!editable && <b className="cr-tcard__title">{title}</b>}
                    {it.from && <small className="cr-lcard__from">↪ from {lessonLabel(it.from, undefined, doc)}</small>}
                    {it.role === 'attendance' && <span className="cr-lcard__pts has">{attSummary(doc, splitKey(key).date)}</span>}
                  </div>
                  {editable && !it.role && <TagPicker tags={it.tags || []} onChange={(t) => patchItem(it.id, () => ({ tags: t }))} />}
                  {editable && <InlineText className="cr-tcard__title" value={it.aim || ''} placeholder={title} label="Title" onSave={(t) => patchItem(it.id, () => ({ aim: t }))} />}
                  {/* részletek: leírás és feltöltött tartalmak – a szöveg rákattintva szerkeszthető */}
                  {(() => {
                    const src = it.role === 'hwreview' && prevHw ? prevHw.items : [it]
                    const text = src.map((x) => x.activity).filter(Boolean).join('\n')
                    const res = src.flatMap((x) => x.resources || [])
                    const eq = src.map((x) => x.equipment).filter(Boolean).join(', ')
                    if (!editable && !text && !res.length && !eq) return null
                    const full = opened.has(it.id)
                    return (
                      <div className={`cr-lcard__detail ${full ? '' : 'is-compact'}`}>
                        {editable ? <InlineNote value={it.activity || ''} onSave={(t) => patchItem(it.id, () => ({ activity: t }))} /> : text && <RichText text={text} className="cr-tcard__note" />}
                        {res.length > 0 && <div className="cr-tcard__res">{res.map((r) => (editable
                          ? <span key={r.id} className="cr-resdel"><Resource r={r} cls={cls} /><button type="button" aria-label={`Remove ${r.name || 'attachment'}`} title="Remove" onClick={() => patchItem(it.id, (x) => ({ resources: (x.resources || []).filter((y) => y.id !== r.id) }))}>×</button></span>
                          : <Resource key={r.id} r={r} cls={cls} />))}</div>}
                        {full && eq && <p className="cr-tcard__meta"><span><Art name="bag" className="cr-art cr-art--xs" /> {eq}</span></p>}
                        {(text.length > 90 || (eq && !full)) && <button type="button" className="cr-link cr-lcard__more" aria-expanded={full} onClick={() => toggleOpen(it.id)}>{full ? 'Show less ▴' : 'Show more ▾'}</button>}
                      </div>
                    )
                  })()}
                  {/* nem maradt rá idő → a következő órára (visszavonható) */}
                  {it.moved ? (
                    <p className="cr-lcard__moved">→ Moved to {lessonLabel(it.moved, undefined, doc)} <button className="cr-link" onClick={() => { update((d) => undoMove(d, key, it.id)) }}>Undo</button></p>
                  ) : null}
                  {/* munkaforma – óra közben is átállítható */}
                  {/* a táblaíróból mentett szöveg – egy kattintással újra kivetíthető */}
                  {!it.moved && it.board?.text && (
                    <button className="cr-btn cr-btn--sm cr-lcard__action cr-lcard__action--light cr-lcard__board" onClick={() => onRunBoard?.({ text: it.board.text, secs: it.board.secs || 0, key, itemId: it.id })} title={it.board.text}>
                      <Icon.board />Board{it.board.secs ? ` · ${Math.floor(it.board.secs / 60)}:${String(it.board.secs % 60).padStart(2, '0')}` : ''}
                    </button>
                  )}
                  {/* a játékokból mentett állapot – ugyanúgy nyílik meg újra */}
                  {!it.moved && it.game && (
                    <button className="cr-btn cr-btn--sm cr-lcard__action cr-lcard__action--light cr-lcard__board" onClick={() => (it.game.tool === 'quiz' ? setQuizOpen({ saved: it.game.state, itemId: it.id }) : onRunGame?.({ game: it.game, key, itemId: it.id }))} title={`Open ${it.game.label} as saved`}>
                      <Art name={gameArt(it.game.tool, it.game.mode)} className="cr-art cr-art--xs" />{it.game.label}
                    </button>
                  )}
                  {/* a módszertárból felvett, azonnal játszható ötlet: ▶ Play – az első megnyitáskor rögzül a tartalma */}
                  {!it.moved && !it.game && readyGame({ id: it.mb }) && (
                    <button className="cr-btn cr-btn--sm cr-btn--primary cr-lcard__action cr-lcard__play" onClick={() => { const g = readyGame({ id: it.mb }); onRunGame?.({ game: { tool: g.tool, mode: g.mode || null, label: g.label, state: null }, key, itemId: it.id }) }} title="Opens the game; its words / questions are fixed on this card the first time">
                      ▶ Play · {readyGame({ id: it.mb }).label}
                    </button>
                  )}
                  {!it.moved && it.game?.state && hasAnswers(it.game) && (
                    <button className="cr-btn cr-btn--sm cr-lcard__action cr-lcard__action--light" onClick={() => setAnswers(it)} title="The fixed content of this game with the answers">
                      <Art name="search" className="cr-art cr-art--xs" />Answers
                    </button>
                  )}
                  {!it.moved && it.game?.wings?.length > 0 && (
                    <span className="cr-lcard__wings" title="Wings used on this quiz (+1 point each)"><Art name="wing" className="cr-art cr-art--xs" /> Wings: {it.game.wings.map((id) => doc.students.find((x) => x.id === id)).filter(Boolean).map((x) => projName(x, doc.students)).join(', ')}</span>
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
                      onMakeGroups(it.org === 'pairs' ? 2 : null, splitKey(key).date, key)
                    }}>
                      ✦ {it.org === 'pairs' ? 'Make pairs' : 'Make groups'}
                    </button>
                  )}
                  {/* módszertár: ötletek a warmerhez a lecke kódja szerint */}
                  {!it.moved && it.role === 'warmer' && (
                    <button type="button" className="cr-btn cr-btn--sm cr-lcard__action cr-lcard__action--light" onClick={() => setMbOpen({ mode: 'fill', id: it.id })}>
                      <Art name="brain" className="cr-art cr-art--xs" />{it.aim ? 'Other ideas' : 'Ideas'}
                    </button>
                  )}
                  {/* a jelenlét és a házi-ellenőrzés gombja magán a kártyán */}
                  {(it.role === 'attendance' || it.role === 'hwreview') && (
                    <button className="cr-btn cr-btn--primary cr-btn--sm cr-lcard__action" onClick={() => {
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
                      {nextKeyAfter(doc, key) && <button type="button" className="cr-iconbtn cr-iconbtn--sm" aria-label="Move to the next lesson" title="No time left? Move it to the next lesson" onClick={() => { update((d) => moveToNext(d, key, it.id)); showUndo({ key, itemId: it.id, title, to: nextKeyAfter(doc, key) }) }}><Icon.next /></button>}
                      <button type="button" className="cr-iconbtn cr-iconbtn--sm" aria-label="Park in the task bank" title="Not now – park it in the task bank" onClick={() => { update((d) => parkItem(d, key, it.id)); showUndo({ key, itemId: it.id, title, bank: true }) }}><BankIcon className="cr-bankicon" /></button>
                    </>}
                    {/* bármelyik kártya törölhető (a kötelezők is – a New task kártyán visszatehetők) */}
                    {!it.moved && it.role !== 'extra' && (
                      <button type="button" className="cr-iconbtn cr-iconbtn--sm cr-lcard__del" aria-label="Delete this card" title="Delete – you can undo it for a few seconds" onClick={() => {
                        const prev = doc.plans?.[key]
                        update((d) => {
                          const cur = withSkeleton(getPlan(d, key))
                          return { ...d, plans: { ...(d.plans || {}), [key]: { ...cur, items: cur.items.filter((x) => x.id !== it.id), ...(it.role ? { drop: [...new Set([...(cur.drop || []), it.role])] } : {}) } } }
                        })
                        showUndo({ key, itemId: it.id, title, deleted: true, prev })
                      }}><Icon.trash /></button>
                    )}
                    {editable && <AddRes onFile={(f) => attachFiles(it.id, f)} onLink={(r) => patchItem(it.id, (x) => ({ resources: [...(x.resources || []), r] }))} />}
                    <span className="cr-spacer" />
                    {!it.moved && it.role !== 'attendance' && <InlineMinutes value={it.minutes} onSave={(m) => patchItem(it.id, () => ({ minutes: m }))} />}
                  </div>
                </BoardCard>
              )
            })}
            <QuickAdd key="__add" onAdd={quickAdd} onFiles={fileTasks} dropped={(plan.drop || []).filter((r) => ROLE_LABELS[r] && r !== 'extra')} onRestore={(r) => update((d) => { const cur = withSkeleton(getPlan(d, key)); return { ...d, plans: { ...(d.plans || {}), [key]: withSkeleton({ ...cur, drop: (cur.drop || []).filter((x) => x !== r) }) } } })} />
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

// Szorgalmi-bank: unitonként, készségterületenként kiírt feladatok (a unit elején). A pontozás független
// (Extra points). A régi, unit nélküli feladatok az első unitnál / „No unit” alatt maradnak.
export const XT_AREAS = ['grammar', 'vocabulary', 'reading', 'listening', 'writing', 'speaking', 'pronunciation']
const xtArea = (it) => (it.xt?.skills || []).find((k) => XT_AREAS.includes(k)) || 'other'
const fmtGain = (g) => (g === 0.5 ? '+½' : g === 1 ? '+1' : '')
export function ExtraTasksPanel({ doc, cls, update }) {
  const units = unitsSorted(doc)
  const nowUnit = unitOn(doc, dayKey())
  const [unitId, setUnitId] = useState(nowUnit?.id || units[units.length - 1]?.id || '')
  const [bankOpen, setBankOpen] = useState(null) // melyik készség feladatbankja van nyitva
  const unitN = Number(String(units.find((u) => u.id === unitId)?.name || '').match(/(\d{1,2})/)?.[1]) || null
  const [bookData] = useGameData(unitN >= 1 && unitN <= 8 ? unitN : null)
  const bank = bookData?.extraBank || []
  const [fresh, setFresh] = useState(null) // az épp létrehozott kártya: a címe rögtön szerkeszthető
  const [undo, setUndo] = useState(null)
  const [upErr, setUpErr] = useState('')
  const [uploading, setUploading] = useState(0)
  const has = (it) => Boolean((it.aim || '').trim() || (it.activity || '').trim() || it.resources?.length) || it.id === fresh
  // melyik unité egy feladat: a saját jelölése, különben a kiírás napja szerinti unit
  const unitOfTask = (it, day) => (it.unit && units.some((u) => u.id === it.unit) ? it.unit : unitOn(doc, day)?.id || '')
  const fromPlans = plannedKeys(doc).flatMap((key) => {
    const it = withSkeleton(getPlan(doc, key)).items.find((x) => x.role === 'extra' && has(x) && !x.moved)
    return it ? [{ key, it, id: taskIdOf(key, it.id), unit: unitOfTask(it, key.slice(0, 10)) }] : []
  })
  const standalone = (doc.extras || []).filter(has).map((e) => ({ key: 'x', it: e, id: taskIdOf('x', e.id), unit: unitOfTask(e, dayKey(new Date(e.at || 0))) }))
  const all = [...fromPlans, ...standalone]
  const shown = all.filter((t) => t.unit === unitId)
  const count = (id) => all.filter((t) => t.unit === id).length
  const hasNoUnit = all.some((t) => !t.unit)
  const patch = (t, fn) => update((d) => {
    const ch = (it) => ({ ...it, ...fn(it) })
    if (t.key === 'x') return { ...d, extras: (d.extras || []).map((e) => (e.id === t.it.id ? ch(e) : e)) }
    const p = withSkeleton(getPlan(d, t.key))
    return { ...d, plans: { ...(d.plans || {}), [t.key]: { ...p, items: p.items.map((x) => (x.id === t.it.id ? ch(x) : x)) } } }
  })
  const addNew = (area) => {
    const it = { id: uid(), aim: '', activity: '', resources: [], unit: unitId || undefined, xt: { skills: area === 'other' ? [] : [area], current: true }, at: Date.now() }
    update((d) => ({ ...d, extras: [...(d.extras || []), it] }))
    setFresh(it.id)
  }
  // a feladatbankból: cím, leírás, beadandó (Teamsen) és a javasolt joker kerül át – utána szerkeszthető
  const addFromBank = (b) => {
    const it = { id: uid(), aim: b.title, activity: b.task, resources: [], unit: unitId || undefined, xt: { skills: [b.skill], current: true, gain: b.gain, hand: b.hand, bank: `${b.unit}|${b.title}` }, at: Date.now() }
    update((d) => ({ ...d, extras: [...(d.extras || []), it] }))
  }
  const fromBank = new Set(all.map((t) => t.it.xt?.bank).filter(Boolean))
  const remove = (t) => {
    const prev = { extras: doc.extras, plan: t.key === 'x' ? null : doc.plans?.[t.key] }
    update((d) => {
      if (t.key === 'x') return { ...d, extras: (d.extras || []).filter((e) => e.id !== t.it.id) }
      const p = withSkeleton(getPlan(d, t.key))
      return { ...d, plans: { ...(d.plans || {}), [t.key]: { ...p, items: p.items.map((x) => (x.id === t.it.id ? { ...x, aim: '', activity: '', resources: [] } : x)) } } }
    })
    clearTimeout(undo?.timer)
    setUndo({ t, prev, timer: setTimeout(() => setUndo(null), 8000) })
  }
  const restore = () => {
    const { t, prev } = undo
    update((d) => (t.key === 'x' ? { ...d, extras: prev.extras || [] } : { ...d, plans: { ...(d.plans || {}), [t.key]: prev.plan } }))
    clearTimeout(undo.timer); setUndo(null)
  }
  const attach = async (t, files) => {
    setUpErr('')
    for (const f of files) {
      setUploading((n) => n + 1)
      try { const r = await uploadFile(cls, f); patch(t, (x) => ({ resources: [...(x.resources || []), r] })) } catch (e) { setUpErr(e.message || 'Upload failed') } finally { setUploading((n) => n - 1) }
    }
  }
  const card = (t, n) => (
    <li key={t.id} className="cr-xtnote" style={{ '--tilt': `${[-0.8, 0.6, -0.4, 0.9][n % 4]}deg` }}>
      <InlineText className="cr-xtnote__title" value={t.it.aim || ''} placeholder="Title of the extra task" label="Title" autoEdit={fresh === t.it.id}
        onSave={(v) => { patch(t, () => ({ aim: v })); if (fresh === t.it.id) setFresh(null) }} />
      <InlineNote value={t.it.activity || ''} onSave={(v) => patch(t, () => ({ activity: v }))} />
      {t.it.resources?.length > 0 && (
        <div className="cr-tcard__res">{t.it.resources.map((r) => (
          <span key={r.id} className="cr-resdel"><Resource r={r} cls={cls} /><button type="button" aria-label={`Remove ${r.name || 'attachment'}`} title="Remove" onClick={() => patch(t, (x) => ({ resources: (x.resources || []).filter((y) => y.id !== r.id) }))}>×</button></span>
        ))}</div>
      )}
      <div className="cr-xtnote__meta">
        <button type="button" className={`cr-xtgain${t.it.xt?.gain ? '' : ' is-none'}`} title="Suggested joker for this task – click to change"
          onClick={() => patch(t, (x) => ({ xt: { ...(x.xt || {}), gain: x.xt?.gain === 0.5 ? 1 : x.xt?.gain === 1 ? null : 0.5 } }))}>{fmtGain(t.it.xt?.gain) || '+ joker'}</button>
        <InlineText className="cr-xthand" value={t.it.xt?.hand || ''} placeholder="Hand in on Teams: what?" label="What to hand in on Teams"
          onSave={(v) => patch(t, (x) => ({ xt: { ...(x.xt || {}), hand: v.slice(0, 80) } }))} />
      </div>
      <div className="cr-xtnote__tools">
        <AddRes onFile={(f) => attach(t, f)} onLink={(r) => patch(t, (x) => ({ resources: [...(x.resources || []), r] }))} />
        <span className="cr-spacer" />
        {t.key !== 'x' && <small className="cr-muted">{lessonLabel(t.key, { day: 'numeric', month: 'short' }, doc)}</small>}
        <button type="button" className="cr-iconbtn cr-iconbtn--sm" aria-label="Delete this extra task" title="Delete – you can undo it for a few seconds" onClick={() => remove(t)}><Icon.trash /></button>
      </div>
    </li>
  )
  const areas = [...XT_AREAS, ...(shown.some((t) => xtArea(t.it) === 'other') ? ['other'] : [])]
  const unitName = (u) => u.name || 'Unit'
  return (
    <section className="cr-xtpanel" aria-label="Extra tasks">
      <div className="cr-xtpanel__top">
        <h3><Art name="extra_hw" className="cr-art cr-art--lg" />Extra tasks</h3>
        <span className="cr-spacer" />
        {uploading > 0 && <small className="cr-muted">Uploading…</small>}
      </div>
      {(units.length > 0 || hasNoUnit) && (
        <div className="cr-xtunits" role="tablist" aria-label="Unit">
          {units.map((u) => (
            <button key={u.id} type="button" role="tab" aria-selected={unitId === u.id} className={unitId === u.id ? 'is-on' : ''} onClick={() => setUnitId(u.id)}>
              {unitName(u)}{nowUnit?.id === u.id && <i>now</i>}{count(u.id) > 0 && <small>{count(u.id)}</small>}
            </button>
          ))}
          {hasNoUnit && <button type="button" role="tab" aria-selected={unitId === ''} className={unitId === '' ? 'is-on' : ''} onClick={() => setUnitId('')}>No unit<small>{count('')}</small></button>}
        </div>
      )}
      {!units.length && <p className="cr-muted">Add your units in Class settings → Units & tests, then post the extra tasks for each unit here.</p>}
      {upErr && <p className="cr-codeform__err" role="alert">{upErr}</p>}
      {undo && <div className="cr-undo" role="status"><span>Extra task deleted.</span><button className="cr-link" onClick={restore}>Undo</button></div>}
      <div className="cr-xtbank">
        {areas.map((a) => {
          const list = shown.filter((t) => xtArea(t.it) === a)
          const tg = tagOf(a)
          const label = tg ? tg.label.replace(/ practice$/, '') : 'Other'
          return (
            <div key={a} className={`cr-xtshelf ${list.length ? '' : 'is-empty'}`} style={{ '--tg': tg?.color || '#8A6BBE' }}>
              <div className="cr-xtshelf__head">
                <span className="cr-xtshelf__art"><Art name={tg ? a : 'extra_hw'} className="cr-art" /></span>
                <b>{label}</b>
                {list.length > 0 && <small>{list.length}</small>}
              </div>
              {list.length > 0 && <ul className="cr-xtshelf__notes">{list.map(card)}</ul>}
              {a !== 'other' && (
                <div className="cr-xtshelf__adds">
                  <button type="button" className="cr-xtshelf__add" onClick={() => addNew(a)} aria-label={`New ${label} task`}><Icon.plus />{list.length ? 'Another one' : 'Add a task'}</button>
                  {bank.some((b) => b.skill === a) && (
                    <button type="button" className={`cr-xtshelf__bankbtn${bankOpen === a ? ' is-on' : ''}`} onClick={() => setBankOpen(bankOpen === a ? null : a)} aria-expanded={bankOpen === a}>
                      <BankIcon className="cr-xtshelf__bankic" />From the bank <small>{bank.filter((b) => b.skill === a && !fromBank.has(`${b.unit}|${b.title}`)).length}</small>
                    </button>
                  )}
                </div>
              )}
              {bankOpen === a && (
                <ul className="cr-xtpick">
                  {bank.filter((b) => b.skill === a).map((b) => {
                    const used = fromBank.has(`${b.unit}|${b.title}`)
                    return (
                      <li key={b.title} className={used ? 'is-used' : ''}>
                        <div>
                          <b>{b.title}</b>
                          <p>{b.task}</p>
                          <span className="cr-xtpick__chips">
                            <span className={`cr-xtpick__type is-${b.type}`}>{b.type === 'fun' ? 'Fun' : 'Practical'}</span>
                            <span title="Size">{b.size === 'S' ? 'Short' : b.size === 'M' ? 'Medium' : 'Long'}</span>
                            <span title="Hand in on Teams"><Art name="clip" className="cr-art cr-art--xs" /> {b.hand}</span>
                          </span>
                        </div>
                        <span className="cr-xtgain is-static">{fmtGain(b.gain)}</span>
                        {used ? <span className="cr-xtpick__done">✓ Added</span> : <button type="button" className="cr-btn cr-btn--sm cr-btn--primary" onClick={() => addFromBank(b)}>Add</button>}
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}

// a kiválasztott óra unitja kiemelve, a tananyaggal (a Units beállításból; a lecke kódja az óra címéből, pl. „4.5”)
function LessonUnit({ doc, lessonKey }) {
  const u = unitOn(doc, lessonKey.slice(0, 10))
  const info = useUnitInfo(u?.name || '')
  if (!u) return null
  const end = unitEnd(doc, u)
  const code = (t) => String(t || '').match(/\b(\d{1,2}\.\d{1,2})\b/)?.[1] || ''
  const cur = code(getPlan(doc, lessonKey)?.title) || doc.syllabus?.[lessonKey]?.secs?.[0] || code(doc.syllabus?.[lessonKey]?.t)
  return <UnitBar unit={{ name: u.name || 'Unit', from: u.from, ...(end < '9999' ? { to: end } : {}) }} info={info} current={cur} teacher />
}
