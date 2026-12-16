import { useCallback, useEffect, useRef, useState } from 'react'
import Avatar from './Avatar.jsx'
import { Sheet, Icon } from './ui.jsx'
import { Art } from './art.jsx'
import { Resource, uploadFile } from './plan.jsx'
import { Footprint } from './passport.jsx'
import { RichText } from './richtext.jsx'
import { uid, sortStudents, fullName, lessonLabel, getPlan, withSkeleton, splitKey, nameOf, tagOf, TASK_TAGS } from './model.js'

/*
  Szorgalmi feladat (Extra task): tanári kulcs + diák beadás + tanári javítás.
  - A megoldókulcs a lépésen van (item.xt), a diákok böngészőjébe sosem kerül ki.
  - A zárt kérdéseket a szerver javítja (kis-/nagybetű, szóköz, írásjel nem számít,
    '/' = elfogadott változatok). MI-alapú javítás nincs.
  - Pont: „Extra task submitted” +X (beadáskor) és „Flawless” +Y – csak az adott diák látja.
*/

export const taskIdOf = (key, itemId) => `${key}~${itemId}`
export const XT_DEFAULT = { items: [], px: 0, py: 0, steps: 1, skills: [], topic: '', current: true }
// Mit ér és miről szól a szorgalmi: lépések az útlevél-utazásban, fejlesztett készségek, témakör –
// ebből dönti el a diák, melyiket válassza (a diák- és a tanári nézetben is ez a jelölés)
export function XtChips({ task, className = '' }) {
  const steps = Math.max(1, Number(task?.steps) || 1)
  const skills = (task?.skills || []).map(tagOf).filter(Boolean)
  return (
    <span className={`cr-xtchips ${className}`}>
      <span className="cr-chip cr-chip--steps" title={`${steps} step${steps === 1 ? '' : 's'} on your passport journey`}>
        <span className="cr-feet" aria-hidden="true">{Array.from({ length: steps }, (_, k) => <Footprint key={k} on right={k % 2 === 1} />)}</span>
        <span className="sr-only">{steps} step{steps === 1 ? '' : 's'}</span>
      </span>
      {skills.map((t) => <span key={t.id} className="cr-tag" style={{ '--tg': t.color }} title="Skill you practise">{t.label.replace(/ practice$/, '')}</span>)}
      {task?.topic && <span className="cr-tag cr-tag--topic" title="Topic">{task.topic}</span>}
    </span>
  )
}
// egyénileg kiosztott (önálló) szorgalmi: it.to = [diák-azonosítók]; üres → az egész osztályé
export const assignedTo = (it) => (Array.isArray(it?.to) ? it.to : [])
export const isPersonal = (it) => assignedTo(it).length > 0
export const xtOf = (it) => ({ ...XT_DEFAULT, ...(it?.xt || {}), items: it?.xt?.items || [] })
const todayIso = () => { const d = new Date(); const z = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}` }
export const isPastDue = (due) => Boolean(due) && todayIso() > due
// Aktualitás: szinkronban van-e a feladat az aktuális tananyaggal (nincs határidő). A nem aktuális feladatok az
// „Extra work archive”-ba kerülnek. Régi, határidős feladatnál a határidő lejártáig aktuális.
export const isCurrent = (xt) => (typeof xt?.current === 'boolean' ? xt.current : !xt?.due || !isPastDue(xt.due))
// a feladat „aktuális / archív” jelölése
export function CurrentTag({ current, className = '' }) {
  return <span className={`cr-curtag ${current ? 'is-current' : 'is-archive'} ${className}`} title={current ? 'Actual – in sync with what we are learning now' : 'Extra work archive – still open any time'}>{current ? 'Actual' : 'Archive'}</span>
}

// ── Tanár: a megoldás, a pontok és az aktualitás a lépés szerkesztőjében ──
export function ExtraTaskSetup({ item, onChange, cls = '' }) {
  const xt = xtOf(item)
  const [bulk, setBulk] = useState(null)
  const showKey = xt.items.length > 0 // csak a régi, begépelt kulcsos feladatoknál
  const [busy, setBusy] = useState(0)
  const [err, setErr] = useState('')
  const solFile = useRef(null)
  const addSolFiles = async (files) => {
    setErr('')
    for (const f of files) {
      setBusy((n) => n + 1)
      try { const r = await uploadFile(cls, f); set((x) => ({ sres: [...(x.sres || []), r].slice(0, 6) })) } catch (e) { setErr(e.message) } finally { setBusy((n) => n - 1) }
    }
  }
  // képernyőkép beillesztése (Ctrl+V) a megoldás mezőbe: a vágólap képei fájlként töltődnek fel
  const pasteSol = (e) => {
    if (!cls) return
    const imgs = [...(e.clipboardData?.files || [])].filter((f) => f.type.startsWith('image/'))
    if (!imgs.length) return
    e.preventDefault()
    const z = (n) => String(n).padStart(2, '0'), d = new Date()
    const stamp = `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}.${z(d.getMinutes())}.${z(d.getSeconds())}`
    addSolFiles(imgs.slice(0, 6 - (xt.sres || []).length).map((f, i) => new File([f], `Screenshot ${stamp}${imgs.length > 1 ? ` (${i + 1})` : ''}.${(f.type.split('/')[1] || 'png').replace('jpeg', 'jpg')}`, { type: f.type })))
  }
  const set = (patch) => onChange((it) => {
    const cur = xtOf(it)
    const next = { ...cur, ...(typeof patch === 'function' ? patch(cur) : patch) }
    return { xt: next }
  })
  const setItem = (id, patch) => set((x) => ({ items: x.items.map((q) => (q.id === id ? { ...q, ...patch } : q)) }))
  const addBulk = () => {
    const lines = bulk.split(/\r?\n/).map((l) => l.replace(/^\s*\(?\d+[.)]?\s*/, '').trim()).filter(Boolean)
    if (lines.length) set((x) => ({ items: [...x.items, ...lines.slice(0, 60 - x.items.length).map((a) => ({ id: uid(), a: /^\?+$|^open$/i.test(a) ? '' : a, open: /^\?+$|^open$/i.test(a) }))] }))
    setBulk(null)
  }
  // a beillesztés / behúzás itt NEM buborékol fel a feladat dobozáig (különben a leíráshoz is feltöltődne)
  const dropSol = (e) => {
    e.stopPropagation()
    if (showKey || !cls || !e.dataTransfer?.files?.length) return
    e.preventDefault()
    addSolFiles([...e.dataTransfer.files].filter((f) => f.type.startsWith('image/') || f.type === 'application/pdf').slice(0, 6 - (xt.sres || []).length))
  }
  return (
    <div className="cr-xtset"
      onPaste={(e) => { e.stopPropagation(); if (!showKey) pasteSol(e) }}
      onDragOver={(e) => { e.stopPropagation(); if (!showKey && cls && e.dataTransfer?.types?.includes('Files')) e.preventDefault() }}
      onDrop={dropSol}>
      {!showKey && (
        <>
          <h4><Art name="perfect_hw" className="cr-art cr-art--xs" /> Solution <small>students see it after they hand in</small></h4>
          <textarea rows={3} value={xt.solution || ''} onChange={(e) => set({ solution: e.target.value })} maxLength={4000} placeholder="Type the solution here, paste a screenshot (Ctrl+V) – or attach a PDF / photo below" aria-label="Solution" />
          <div className="cr-xteditor__files">
            {(xt.sres || []).map((r) => <Resource key={r.id} r={r} cls={cls} onRemove={() => set((x) => ({ sres: (x.sres || []).filter((y) => y.id !== r.id) }))} />)}
            {cls && <button type="button" className="cr-btn cr-btn--sm" onClick={() => solFile.current?.click()} disabled={busy > 0 || (xt.sres || []).length >= 6}><Art name="clip" className="cr-art cr-art--xs" />{busy ? 'Uploading…' : 'Add files'}</button>}
            <input ref={solFile} type="file" multiple hidden accept=".pdf,image/*" onChange={(e) => { const f = [...e.target.files]; e.target.value = ''; if (f.length) addSolFiles(f) }} />
          </div>
          {err && <p className="cr-codeform__err" role="alert">{err}</p>}
        </>
      )}
      {showKey && <>
      <h4><Art name="perfect_hw" className="cr-art cr-art--xs" /> Answer key <small>students never see it</small></h4>
      {xt.items.length > 0 && (
        <ol className="cr-xtset__list">
          {xt.items.map((q, i) => (
            <li key={q.id}>
              <b>{i + 1}.</b>
              {q.open
                ? <span className="cr-xtset__open">Open answer – you mark it</span>
                : <input value={q.a} onChange={(e) => setItem(q.id, { a: e.target.value })} placeholder="answer / other accepted answer" aria-label={`Answer ${i + 1}`} maxLength={300} />}
              <span className="cr-seg cr-seg--xs" role="radiogroup" aria-label={`Item ${i + 1} type`}>
                <button type="button" role="radio" aria-checked={!q.open} className={!q.open ? 'is-active' : ''} onClick={() => setItem(q.id, { open: false })} title="Checked automatically">Closed</button>
                <button type="button" role="radio" aria-checked={q.open} className={q.open ? 'is-active' : ''} onClick={() => setItem(q.id, { open: true })} title="Free text – you mark it">Open</button>
              </span>
              <button type="button" className="cr-iconbtn cr-iconbtn--sm" onClick={() => set((x) => ({ items: x.items.filter((y) => y.id !== q.id) }))} aria-label={`Delete item ${i + 1}`}><Icon.close /></button>
            </li>
          ))}
        </ol>
      )}
      {bulk !== null ? (
        <div className="cr-xtset__bulk">
          <textarea rows={5} value={bulk} onChange={(e) => setBulk(e.target.value)} autoFocus
            placeholder={'One answer per line, e.g.\n1. went\n2. has been / \'s been\n3. ?   ← a question mark = open answer'} aria-label="Answers, one per line" />
          <div className="cr-form__actions">
            <button type="button" className="cr-btn cr-btn--sm" onClick={() => setBulk(null)}>Cancel</button>
            <button type="button" className="cr-btn cr-btn--sm cr-btn--primary" onClick={addBulk} disabled={!bulk.trim()}>Add answers</button>
          </div>
        </div>
      ) : (
        <div className="cr-xtset__bar">
          <button type="button" className="cr-btn cr-btn--sm" onClick={() => set((x) => ({ items: [...x.items, { id: uid(), a: '', open: false }] }))} disabled={xt.items.length >= 60}><Icon.plus />Add item</button>
          <button type="button" className="cr-btn cr-btn--sm" onClick={() => setBulk('')} disabled={xt.items.length >= 60}><Icon.list />Paste a list</button>
        </div>
      )}
      <p className="cr-muted cr-xtset__note">Closed answers are checked automatically: capitals, spaces and punctuation don’t count; separate accepted alternatives with “/”. Attach the worksheet (PDF) with <b>File</b> above.</p>
      </>}
      <div className="cr-xtset__row">
        {showKey && <label className="cr-field cr-field--num"><span>Handed in</span><span className="cr-xtset__pts">+<input type="number" min="0" max="20" value={xt.px} onChange={(e) => set({ px: Math.max(0, Math.min(20, Math.round(Number(e.target.value) || 0))) })} aria-label="Points for handing in" /></span></label>}
        {showKey && <label className="cr-field cr-field--num"><span>Flawless</span><span className="cr-xtset__pts">+<input type="number" min="0" max="20" value={xt.py} onChange={(e) => set({ py: Math.max(0, Math.min(20, Math.round(Number(e.target.value) || 0))) })} aria-label="Points for flawless" /></span></label>}
        <div className="cr-field cr-field--steps">
          <span>Worth</span>
          <span className="cr-xtsteps" role="radiogroup" aria-label="Steps on the passport journey">
            {[1, 2, 3, 4, 5].map((k) => {
              const steps = xt.steps || 1
              return (
                <button key={k} type="button" role="radio" aria-checked={steps === k} className={`cr-xtsteps__f ${k <= steps ? 'is-on' : ''}`} onClick={() => set({ steps: k })}
                  aria-label={`${k} step${k === 1 ? '' : 's'}`} title={`${k} step${k === 1 ? '' : 's'}`}>
                  <Footprint on={k <= steps} right={k % 2 === 0} />
                </button>
              )
            })}
          </span>
        </div>
      </div>
      <div className="cr-xtset__topic">
        <h4>Helps students choose <small>shown on the task card</small></h4>
        <div className="cr-pcard__skills" role="group" aria-label="Skills this task develops">
          {TASK_TAGS.map((t) => {
            const on = (xt.skills || []).includes(t.id)
            return <button key={t.id} type="button" className={`cr-sk ${on ? 'is-on' : ''}`} style={{ '--sk': t.color }} aria-pressed={on}
              onClick={() => set((x) => ({ skills: on ? (x.skills || []).filter((k) => k !== t.id) : [...(x.skills || []), t.id].slice(-4) }))}>{t.label.replace(/ practice$/, '')}</button>
          })}
        </div>
        <label className="cr-field"><span>Topic</span>
          <input value={xt.topic || ''} maxLength={24} onChange={(e) => set({ topic: e.target.value })} placeholder="a few words, e.g. Past simple" />
        </label>
      </div>
    </div>
  )
}

// ── Fotó: tömörítés a böngészőben – bármilyen telefon képe beküldhető ──
// Lépcső: először a minőséget, aztán a méretet csökkenti, amíg a kép ~1 MB alá kerül (a szerver felé mindig befér);
// a kézírás olvasható marad (2000 px-ről indul). Egyenként dolgozunk, és a memóriát minden kép után felszabadítjuk.
const SIDES = [2000, 1600, 1200]
const QUALITIES = [0.85, 0.75, 0.65, 0.55]
const TARGET_BYTES = 1000 * 1024
const HARD_BYTES = 2200 * 1024
async function decode(file) {
  if (window.createImageBitmap) {
    try { return await createImageBitmap(file, { imageOrientation: 'from-image' }) } catch { /* tovább */ }
  }
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    return img
  } catch { throw new Error('decode') } finally { setTimeout(() => URL.revokeObjectURL(url), 1000) }
}
export async function photoToJpeg(file) {
  if (!file || file.size > 60 * 1024 * 1024) throw new Error('too-big')
  const src = await decode(file)
  const c = document.createElement('canvas')
  try {
    let best = null
    for (const side of SIDES) {
      const scale = Math.min(1, side / Math.max(src.width, src.height))
      c.width = Math.max(1, Math.round(src.width * scale)); c.height = Math.max(1, Math.round(src.height * scale))
      const g = c.getContext('2d')
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height)
      g.drawImage(src, 0, 0, c.width, c.height)
      for (const q of QUALITIES) {
        const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', q))
        if (!blob) continue
        if (!best || blob.size < best.size) best = blob
        if (blob.size <= TARGET_BYTES) { best = blob; break }
      }
      if (best && best.size <= TARGET_BYTES) break
    }
    if (!best) throw new Error('encode')
    if (best.size > HARD_BYTES) throw new Error('too-big')
    const data = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1]); fr.onerror = rej; fr.readAsDataURL(best) })
    return { data, url: URL.createObjectURL(best), bytes: best.size }
  } finally {
    src.close?.()
    c.width = 1; c.height = 1
  }
}

async function workPost(cls, body) {
  const res = await fetch(`/api/studentwork/${cls}`, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  if (!res.ok) {
    const b = await res.json().catch(() => ({}))
    throw Object.assign(new Error(b.error || res.status), { status: res.status, body: b })
  }
  return res.headers.get('content-type')?.includes('image/') ? res.blob() : res.json()
}
const ERR = {
  closed: 'The deadline has passed – you can’t change this any more.',
  checked: 'Your teacher has already checked this.',
  'slow-down': 'Too many saves in a short time – wait a few minutes.',
  'max-photos': 'You can add up to 10 photos.',
  'photo-size': 'This photo is too large – try taking it again.',
  'photo-total': 'These photos are too large together – remove one or retake it.',
  'photo-required': 'Add a photo of your work first.',
  'photo-type': 'This photo format isn’t supported – try a JPEG or a screenshot.',
  decode: 'Your browser can’t open this photo. On iPhone: Settings → Camera → Formats → Most Compatible – or share the photo as JPEG.',
  'too-big': 'This photo is too big to send – take it again at a lower quality.',
  wrong: 'Your code didn’t work – open your report again.',
}
const errText = (e) => ERR[e?.body?.error] || ERR[e?.message] || 'Something went wrong – please try again.'

function Mark({ ok }) {
  if (ok == null) return <span className="cr-mark is-wait" title="Your teacher will mark it">?</span>
  return <span className={`cr-mark ${ok ? 'is-ok' : 'is-bad'}`} title={ok ? 'Correct' : 'Not quite'}>{ok ? <Icon.check /> : <Icon.close />}</span>
}

// ── Diák: kitöltés és beadás (a saját kódjával) ──
export function ExtraTaskSheet({ cls, code, me, item, taskId, sub: initial, onSaved, onClose }) {
  const t = item.task || { kinds: [], px: 1, py: 1 }
  const [sub, setSub] = useState(initial || null)
  const [answers, setAnswers] = useState(() => t.kinds.map((_, i) => initial?.a?.[i] || ''))
  const [openText, setOpenText] = useState(initial?.open || '')
  const [queue, setQueue] = useState([]) // még nem feltöltött fotók: { data, url }
  const [shots, setShots] = useState({}) // feltöltött fotók előnézete: id → url
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const fileRef = useRef(null)
  const locked = Boolean(sub?.checked) // nincs határidő: csak a tanári elfogadás zár
  const hasOpen = t.kinds.includes('o')
  const photoMode = t.kinds.length === 0 // fotós beadás: nincs begépelt kulcs, a fotó a bizonyíték
  const MAX_PH = 10
  const photoCount = (sub?.photos?.length || 0) + queue.length
  const handedIn = Boolean(sub) && !sub.draft
  const [prep, setPrep] = useState('') // „Fotó előkészítése…”
  const [solution, setSolution] = useState(null) // { solution, files } – a leadás után
  const base = { code, id: me.id, task: taskId }

  // a megoldás a leadás után tölthető le
  useEffect(() => {
    if (!photoMode || !handedIn || solution) return
    let alive = true
    workPost(cls, { ...base, action: 'getsolution' }).then((r) => { if (alive) setSolution(r) }).catch(() => {})
    return () => { alive = false }
  }, [photoMode, handedIn]) // eslint-disable-line react-hooks/exhaustive-deps

  // a már feltöltött fotók előnézete (a saját kóddal kérve)
  useEffect(() => {
    let alive = true
    for (const p of sub?.photos || []) {
      if (shots[p]) continue
      workPost(cls, { ...base, action: 'getphoto', photo: p }).then((b) => { if (alive) setShots((s) => ({ ...s, [p]: URL.createObjectURL(b) })) }).catch(() => {})
    }
    return () => { alive = false }
  }, [sub?.photos?.join('|')]) // eslint-disable-line react-hooks/exhaustive-deps

  const upload = async (s0, list) => {
    let s = s0
    for (const q of list) {
      const r = await workPost(cls, { ...base, action: 'photo', data: q.data })
      const id = r.sub.photos[r.sub.photos.length - 1]
      setShots((m) => ({ ...m, [id]: q.url }))
      s = r.sub
      setSub(s)
    }
    return s
  }
  const pick = async (files) => {
    setMsg('')
    const room = (photoMode ? MAX_PH : 4) - photoCount
    const picked = [...files].slice(0, Math.max(0, room))
    if (files.length > room) setMsg(photoMode ? ERR['max-photos'] : 'You can add up to 4 photos.')
    setBusy(true)
    try {
      if (photoMode) {
        // egyenként: előkészítés (tömörítés) → feltöltés; a memória minden kép után felszabadul
        let s = sub
        for (let i = 0; i < picked.length; i++) {
          setPrep(`Preparing photo ${i + 1} of ${picked.length}…`)
          const ready = await photoToJpeg(picked[i])
          setPrep(`Uploading photo ${i + 1} of ${picked.length}…`)
          s = await upload(s, [ready])
          onSaved?.(s)
        }
      } else {
        const ready = []
        for (const f of picked) ready.push(await photoToJpeg(f))
        if (sub) { const s = await upload(sub, ready); onSaved?.(s) } else setQueue((q) => [...q, ...ready])
      }
    } catch (e) { setMsg(e?.status ? errText(e) : ERR[e?.message] || ERR['photo-type']) }
    finally { setBusy(false); setPrep('') }
  }
  const move = async (i, dir) => {
    const order = [...(sub?.photos || [])]
    const j = i + dir
    if (j < 0 || j >= order.length) return
    ;[order[i], order[j]] = [order[j], order[i]]
    setBusy(true); setMsg('')
    try { const r = await workPost(cls, { ...base, action: 'reorder', order }); setSub(r.sub); onSaved?.(r.sub) } catch (e) { setMsg(errText(e)) } finally { setBusy(false) }
  }
  const removePhoto = async (p) => {
    setBusy(true); setMsg('')
    try { const r = await workPost(cls, { ...base, action: 'delphoto', photo: p }); setSub(r.sub); onSaved?.(r.sub) } catch (e) { setMsg(errText(e)) } finally { setBusy(false) }
  }
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setMsg('')
    try {
      const r = await workPost(cls, { ...base, action: 'submit', answers, open: openText })
      let s = r.sub
      if (photoMode) setSolution(null)
      setSub(s)
      if (queue.length) { s = await upload(s, queue); setQueue([]) }
      onSaved?.(s, r.events)
      setMsg('saved')
    } catch (err) {
      if (err.body?.sub) setSub(err.body.sub)
      setMsg(errText(err))
    } finally { setBusy(false) }
  }
  const closedRes = (sub?.res || []).filter((r, i) => t.kinds[i] === 'c')
  const right = closedRes.filter(Boolean).length

  return (
    <Sheet title={item.aim || 'Extra task'} onClose={onClose} wide className="cr-xtsheet">
      <form className="cr-form" onSubmit={submit}>
        <div className="cr-xtsheet__meta">
          <XtChips task={t} />
          {t.px > 0 && <span className="cr-chip"><b>+{t.px}</b> for handing in</span>}
          {t.py > 0 && <span className="cr-chip"><b>+{t.py}</b> if flawless</span>}
          <CurrentTag current={t.current !== false} />
        </div>
        {item.activity && <RichText text={item.activity} className="cr-xtsheet__text" />}
        {item.resources?.length > 0 && <div className="cr-tcard__res">{item.resources.map((r) => <Resource key={r.id} r={r} cls={cls} />)}</div>}

        {sub && photoMode && (
          <div className={`cr-xtstatus ${sub.checked ? 'is-checked' : ''}`} role="status">
            <Art name="extra_hw" className="cr-art cr-art--md" />
            <span>
              <b>{sub.draft ? 'Not handed in yet' : sub.paper && sub.subOk !== false ? 'Done in class / on paper' : sub.checked ? (sub.subOk ? 'Accepted by your teacher' : 'Not accepted this time') : 'Handed in'}</b>
              <small>
                {sub.draft ? 'Add photos of your work, then press Hand in.'
                  : <>{sub.subOk !== false ? `+${t.steps || 1} step${(t.steps || 1) === 1 ? '' : 's'} in your passport` : 'no steps for this one'}{!sub.checked && !locked && ' · you can still add photos'}</>}
              </small>
            </span>
          </div>
        )}
        {sub && !photoMode && (
          <div className={`cr-xtstatus ${sub.checked ? 'is-checked' : ''}`} role="status">
            <Art name="extra_hw" className="cr-art cr-art--md" />
            <span>
              <b>{sub.checked ? 'Checked by your teacher' : 'Handed in'}</b>
              <small>
                {closedRes.length > 0 && `${right} / ${closedRes.length} correct · `}
                {sub.subOk ? `+${sub.px ?? t.px} points` : 'no points for this one'}
                {sub.flaw ? ` · Flawless +${sub.py ?? t.py}` : ''}
                {!sub.checked && !locked && ' · you can still change it'}
              </small>
            </span>
          </div>
        )}

        {t.kinds.length > 0 && (
          <ol className="cr-xtanswers">
            {t.kinds.map((k, i) => (
              <li key={i} className={sub?.res?.[i] === true ? 'is-ok' : sub?.res?.[i] === false ? 'is-bad' : ''}>
                <b>{i + 1}.</b>
                {k === 'c'
                  ? <input value={answers[i]} onChange={(e) => setAnswers((a) => a.map((x, j) => (j === i ? e.target.value : x)))} disabled={locked} maxLength={300} aria-label={`Answer ${i + 1}`} autoComplete="off" />
                  : <span className="cr-xtanswers__open">Open answer – write it in the box below</span>}
                {sub && <Mark ok={sub.res?.[i]} />}
              </li>
            ))}
          </ol>
        )}
        {!photoMode && (hasOpen || !t.kinds.length) && (
          <label className="cr-field">
            <span>{hasOpen ? 'Your answers to the open questions (write the number first)' : 'Your answer'}</span>
            <textarea rows={6} value={openText} onChange={(e) => setOpenText(e.target.value)} disabled={locked} maxLength={5000} />
          </label>
        )}

        <div className="cr-xtphotos">
          <span className="cr-xtphotos__label"><Art name="clip" className="cr-art cr-art--xs" /> Photos of your work <small>{photoMode ? 'required · up to 10 pages · one photo per page' : 'optional · max 4 pages'}</small></span>
          <div className="cr-xtphotos__row">
            {(sub?.photos || []).map((p, i) => (
              <figure key={p} className="cr-xtphoto">
                {shots[p] ? <img src={shots[p]} alt={`Page ${i + 1}`} /> : <span className="cr-xtphoto__ph">Page {i + 1}</span>}
                {!locked && <button type="button" className="cr-iconbtn cr-iconbtn--sm" onClick={() => removePhoto(p)} aria-label={`Remove page ${i + 1}`} disabled={busy}><Icon.close /></button>}
                {photoMode && !locked && (sub?.photos?.length || 0) > 1 && (
                  <span className="cr-xtphoto__move">
                    <button type="button" className="cr-iconbtn cr-iconbtn--sm" onClick={() => move(i, -1)} disabled={busy || i === 0} aria-label={`Move page ${i + 1} earlier`}><Icon.prev /></button>
                    <button type="button" className="cr-iconbtn cr-iconbtn--sm" onClick={() => move(i, 1)} disabled={busy || i === (sub.photos.length - 1)} aria-label={`Move page ${i + 1} later`}><Icon.next /></button>
                  </span>
                )}
              </figure>
            ))}
            {queue.map((q, i) => (
              <figure key={q.url} className="cr-xtphoto is-queued">
                <img src={q.url} alt={`New page ${i + 1}`} />
                <button type="button" className="cr-iconbtn cr-iconbtn--sm" onClick={() => setQueue((x) => x.filter((y) => y !== q))} aria-label="Remove"><Icon.close /></button>
              </figure>
            ))}
            {!locked && photoCount < (photoMode ? MAX_PH : 4) && (
              <button type="button" className="cr-xtphoto cr-xtphoto--add" onClick={() => fileRef.current?.click()} disabled={busy}><Icon.plus /><span>Add photo</span></button>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => { const f = [...e.target.files]; e.target.value = ''; if (f.length) pick(f) }} />
          {prep && <small className="cr-muted" role="status">{prep}</small>}
          {queue.length > 0 && <small className="cr-muted">These photos are sent when you hand in.</small>}
        </div>

        {photoMode && handedIn && solution && (solution.solution || solution.files?.length > 0) && (
          <div className="cr-xtsolution">
            <h4><Art name="perfect_hw" className="cr-art cr-art--xs" /> Solution <small>check your own work with it</small></h4>
            {solution.solution && <RichText text={solution.solution} className="cr-xtsheet__text" />}
            {solution.files?.length > 0 && <div className="cr-tcard__res">{solution.files.map((r) => <Resource key={r.id} r={r} cls={cls} />)}</div>}
          </div>
        )}
        {msg && msg !== 'saved' && <p className="cr-codeform__err" role="alert">{msg}</p>}
        {msg === 'saved' && <p className="cr-xtsaved" role="status"><Icon.check /> Saved – only you and your teacher can see it.</p>}
        <div className="cr-form__actions">
          {sub?.first && <span className="cr-muted">Flawless on the first try!</span>}
          {!sub?.first && sub && !sub.flaw && closedRes.length > 0 && !hasOpen && <span className="cr-muted">“Flawless” points only count on the first try.</span>}
          <span className="cr-spacer" />
          <button type="button" className="cr-btn" onClick={onClose}>Close</button>
          {!locked && photoMode && !handedIn && <button type="submit" className="cr-btn cr-btn--primary" disabled={busy || photoCount < 1} title={photoCount < 1 ? 'Add a photo of your work first' : undefined}>{busy ? 'Please wait…' : 'Hand in'}</button>}
          {!locked && !photoMode && <button type="submit" className="cr-btn cr-btn--primary" disabled={busy}>{busy ? 'Saving…' : sub ? 'Save changes' : 'Hand in'}</button>}
        </div>
      </form>
    </Sheet>
  )
}

// ── Tanár: a beadások betöltése (a tanári sütivel) ──
export function useStudentWork(cls, enabled = true) {
  const [work, setWork] = useState(null)
  const [events, setEvents] = useState(null) // a beadásokból / beváltásokból képzett pont-események
  const lastSig = useRef('')
  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/studentwork/${cls}`, { credentials: 'same-origin', cache: 'no-store' })
      if (!res.ok) throw new Error(res.status)
      const txt = await res.text()
      const d = JSON.parse(txt)
      // a háttérben időnként frissítünk (postafiók): ha nem változott semmi, nem renderelünk újra (a lejátszás ne akadozzon)
      if (txt !== lastSig.current) {
        lastSig.current = txt
        setWork(d.work || {})
        setEvents(d.events || [])
      }
      return d
    } catch { return null }
  }, [cls])
  useEffect(() => { setWork(null); if (enabled) load() }, [load, enabled])
  const post = useCallback(async (body) => {
    const res = await fetch(`/api/studentwork/${cls}`, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    if (!res.ok) throw new Error(res.status)
    const d = await res.json()
    setWork((w) => ({ ...(w || {}), [body.sid]: d.work }))
    setEvents((ev) => [...(ev || []).filter((e) => e.s !== body.sid), ...(d.events || [])])
    return d
  }, [cls])
  return { work, events, reload: load, post }
}
// a még nem javított beadások száma (a tanári jelvényhez)
export const pendingCount = (work) => Object.values(work || {}).reduce((n, w) => n + Object.values(w.subs || {}).filter((s) => !s.checked && !s.draft).length, 0)

// a feladat (óraterv lépése vagy önálló szorgalmi) az azonosítója alapján
export function itemOf(doc, id) {
  const [key, itemId] = String(id).split('~')
  if (key === 'x') return (doc.extras || []).find((e) => e.id === itemId)
  return withSkeleton(getPlan(doc, key)).items.find((x) => x.id === itemId)
}
// felirat: óra dátuma, önállónál a kiírás napja
export const taskWhen = (doc, key, item) => (key === 'x'
  ? (item?.at ? new Date(item.at).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) : 'Extra task')
  : lessonLabel(key, undefined, doc))

// a feladatok listája a beadásokból (óra + lépés), időrendben
function tasksOf(doc, work) {
  const ids = new Set()
  for (const w of Object.values(work || {})) for (const [k, sb] of Object.entries(w.subs || {})) if (!sb.draft) ids.add(k) // a még le nem adott (csak fotós) piszkozat nem számít beadásnak
  return [...ids].map((id) => {
    const [key] = id.split('~')
    const item = itemOf(doc, id)
    const subs = Object.entries(work).filter(([, w]) => w.subs?.[id] && !w.subs[id].draft).map(([sid, w]) => ({ sid, sub: w.subs[id] }))
    return { id, key, item, subs, title: item?.aim || subs[0]?.sub?.sn?.replace(/^Extra task:?\s*/, '') || 'Extra task' }
  }).sort((a, b) => (a.key < b.key ? 1 : -1))
}

// ── Tanár: javító nézet – egy feladat beadásai, a válaszok a kulcs mellett ──
export function ExtraReview({ doc, cls, work, post, initialTask = null, onClose }) {
  const tasks = tasksOf(doc, work)
  const [taskId, setTaskId] = useState(initialTask || tasks.find((t) => t.subs.some((s) => !s.sub.checked))?.id || tasks[0]?.id || null)
  const [busy, setBusy] = useState(null)
  const [err, setErr] = useState('')
  const [zoom, setZoom] = useState(null)
  const task = tasks.find((t) => t.id === taskId) || (initialTask ? { id: initialTask, key: initialTask.split('~')[0], item: itemOf(doc, initialTask), subs: [] } : null)
  const xt = xtOf(task?.item)
  const mark = async (sid, patch) => {
    setBusy(sid); setErr('')
    try { await post({ action: 'mark', sid, task: task.id, ...patch }) } catch { setErr('Could not save – try again.') } finally { setBusy(null) }
  }
  const photoMode = xt.items.length === 0 // fotós beadás: a tanár a fotókat nézi át, elfogad vagy elutasít
  const act = async (sid, action) => {
    setBusy(sid); setErr('')
    try { await post({ action, sid, task: task.id }) } catch { setErr('Could not save – try again.') } finally { setBusy(null) }
  }
  const byId = Object.fromEntries(doc.students.map((s) => [s.id, s]))
  const subs = (task?.subs || []).filter((x) => byId[x.sid]).sort((a, b) => (a.sub.checked - b.sub.checked) || (a.sub.at - b.sub.at))
  const missing = task ? sortStudents(doc.students).filter((s) => (!isPersonal(task.item) || assignedTo(task.item).includes(s.id)) && !subs.some((x) => x.sid === s.id)) : []

  return (
    <Sheet title="Extra tasks" onClose={onClose} wide className="cr-xtreview">
      {!tasks.length && !task ? (
        <div className="cr-empty"><span className="cr-empty__icon"><Art name="extra_hw" className="cr-art cr-art--xl" /></span><b>No extra tasks handed in yet.</b></div>
      ) : (
        <>
          {tasks.length > 0 && (
            <label className="cr-board__pick cr-xtreview__pick">
              <span className="sr-only">Extra task</span>
              <select value={taskId || ''} onChange={(e) => setTaskId(e.target.value)}>
                {!tasks.some((t) => t.id === taskId) && task && <option value={task.id}>{task.item?.aim || 'Extra task'} · {taskWhen(doc, task.key, task.item)}</option>}
                {tasks.map((t) => {
                  const open = t.subs.filter((s) => !s.sub.checked).length
                  return <option key={t.id} value={t.id}>{t.title} · {taskWhen(doc, t.key, t.item)} · {t.subs.length} handed in{open ? ` · ${open} to check` : ''}</option>
                })}
              </select>
            </label>
          )}
          {task && (
            <p className="cr-muted cr-xtreview__info">
              {photoMode ? 'Photo proof' : `${xt.items.length} item${xt.items.length === 1 ? '' : 's'} · +${xt.px} handed in · +${xt.py} flawless`} · {xt.steps || 1} step{(xt.steps || 1) === 1 ? '' : 's'}{xt.topic ? ` · ${xt.topic}` : ''}
            </p>
          )}
          {err && <p className="cr-codeform__err" role="alert">{err}</p>}
          {!subs.length && <p className="cr-hint">Nobody has handed this in yet.</p>}
          <div className="cr-xtsubs">
            {subs.map(({ sid, sub }) => {
              const s = byId[sid]
              const res = sub.res || []
              const closed = res.filter((r) => r !== null)
              return (
                <article key={sid} className={`cr-xtsub ${sub.checked ? 'is-checked' : ''}`} aria-busy={busy === sid}>
                  <header>
                    <Avatar a={s.avatar} />
                    <span className="cr-xtsub__who"><b>{fullName(s)}</b><small>{new Date(sub.upd || sub.at).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}{closed.length ? ` · ${closed.filter(Boolean).length}/${closed.length} auto-correct` : ''}</small></span>
                    {sub.checked ? <span className="cr-chip">{photoMode ? (sub.paper ? 'On paper' : sub.subOk === false ? 'Not accepted' : 'Accepted') : 'Checked'}</span> : <span className="cr-chip cr-chip--muted">To check</span>}
                  </header>
                  {xt.items.length > 0 && (
                    <table className="cr-xtsub__table">
                      <thead><tr><th>#</th><th>Answer</th><th>Key</th><th /></tr></thead>
                      <tbody>
                        {xt.items.map((q, i) => {
                          const r = res[i] ?? null
                          const m = sub.marks?.[i]
                          return (
                            <tr key={q.id || i} className={r === true || m === true ? 'is-ok' : r === false || m === false ? 'is-bad' : ''}>
                              <td>{i + 1}</td>
                              <td>{q.open ? <i className="cr-muted">open – see text</i> : (sub.a?.[i] || <i className="cr-muted">empty</i>)}</td>
                              <td>{q.open ? '—' : q.a}</td>
                              <td>
                                {q.open || r === null ? (
                                  <span className="cr-xtsub__marks">
                                    <button className={m === true ? 'is-on is-ok' : ''} onClick={() => mark(sid, { marks: { [i]: m === true ? null : true } })} aria-label="Correct" disabled={busy === sid}><Icon.check /></button>
                                    <button className={m === false ? 'is-on is-bad' : ''} onClick={() => mark(sid, { marks: { [i]: m === false ? null : false } })} aria-label="Wrong" disabled={busy === sid}><Icon.close /></button>
                                  </span>
                                ) : <Mark ok={r} />}
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  )}
                  {sub.open && <p className="cr-xtsub__open">{sub.open}</p>}
                  {sub.photos?.length > 0 && (
                    <div className="cr-xtphotos__row">
                      {sub.photos.map((p, i) => (
                        <button key={p} className="cr-xtphoto" onClick={() => setZoom(`/api/studentwork/${cls}?photo=${p}`)} aria-label={`Open page ${i + 1}`}>
                          <img src={`/api/studentwork/${cls}?photo=${p}`} alt={`Page ${i + 1}`} loading="lazy" />
                        </button>
                      ))}
                    </div>
                  )}
                  {photoMode && (
                    <div className="cr-xtsub__actions">
                      {!sub.checked ? (
                        <>
                          <button className="cr-btn cr-btn--sm cr-btn--primary" onClick={() => act(sid, 'accept')} disabled={busy === sid} title="Confirms the steps and deletes the photos"><Icon.check />Accept &amp; delete photos</button>
                          <button className="cr-btn cr-btn--sm" onClick={() => act(sid, 'reject')} disabled={busy === sid} title="No steps for this one; the photos are deleted">Not accepted</button>
                        </>
                      ) : (
                        <span className="cr-muted">{sub.paper ? 'Handed in on paper – steps given.' : sub.subOk === false ? 'Not accepted – no steps. Photos deleted.' : 'Accepted – steps given. Photos deleted.'}</span>
                      )}
                      <span className="cr-spacer" />
                      {sub.checked && <button className="cr-btn cr-btn--sm" onClick={() => mark(sid, { checked: false })} disabled={busy === sid}>Reopen</button>}
                    </div>
                  )}
                  {!photoMode && <div className="cr-xtsub__actions">
                    <button className={`cr-btn cr-btn--sm ${sub.subOk !== false ? 'is-on' : ''}`} onClick={() => mark(sid, { subOk: sub.subOk === false })} disabled={busy === sid} aria-pressed={sub.subOk !== false}>
                      <Art name="extra_hw" className="cr-art cr-art--xs" />Handed in +{sub.px ?? xt.px}
                    </button>
                    <button className={`cr-btn cr-btn--sm ${sub.flaw ? 'is-on' : ''}`} onClick={() => mark(sid, { flaw: !sub.flaw })} disabled={busy === sid} aria-pressed={Boolean(sub.flaw)}>
                      <Art name="perfect_hw" className="cr-art cr-art--xs" />Flawless +{sub.py ?? xt.py}
                    </button>
                    <span className="cr-spacer" />
                    <button className="cr-btn cr-btn--sm cr-btn--primary" onClick={() => mark(sid, { checked: !sub.checked })} disabled={busy === sid}>
                      {sub.checked ? 'Reopen for edits' : <><Icon.check />Mark as checked</>}
                    </button>
                  </div>}
                </article>
              )
            })}
          </div>
          {task && missing.length > 0 && !photoMode && <p className="cr-muted cr-xtreview__missing">Not handed in: {missing.map((s) => nameOf(s)).join(', ')}</p>}
          {task && missing.length > 0 && photoMode && (
            <div className="cr-xtmissing">
              <p className="cr-muted cr-xtreview__missing">Not handed in – brought it on paper? Tick it here:</p>
              <ul>
                {missing.map((s) => (
                  <li key={s.id}>
                    <Avatar a={s.avatar} />
                    <span>{nameOf(s)}</span>
                    <button className="cr-btn cr-btn--sm" onClick={() => act(s.id, 'paper')} disabled={busy === s.id} title="Handed in on paper – gives the steps">On paper ✓</button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
      {zoom && (
        <div className="cr-xtzoom" onClick={() => setZoom(null)} role="dialog" aria-label="Photo">
          <img src={zoom} alt="Handed-in page" />
        </div>
      )}
    </Sheet>
  )
}

// a lecke dátuma (a diák beadás-listájához)
export const taskLessonLabel = (taskId, doc) => lessonLabel(splitKey(taskId.split('~')[0]).date, { weekday: 'short', day: 'numeric', month: 'short' }, doc)

// ── Tanár: önálló szorgalmi (nem órához kötött) – a szorgalmi szekcióból hozható létre ──
export function ExtraTaskEditor({ cls, update, students = [], task = null, preselect = null, onClose }) {
  const [it, setIt] = useState(() => task || { id: uid(), aim: '', activity: '', resources: [], xt: { ...XT_DEFAULT }, at: Date.now(), ...(preselect?.length ? { to: preselect } : {}) })
  const personal = isPersonal(it)
  const toggleTo = (id) => change((c) => { const cur = assignedTo(c); return { to: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] } })
  const [busy, setBusy] = useState(0)
  const [err, setErr] = useState('')
  const fileRef = useRef(null)
  const change = (patch) => setIt((cur) => ({ ...cur, ...(typeof patch === 'function' ? patch(cur) : patch) }))
  const addFiles = async (files) => {
    setErr('')
    for (const f of files) {
      setBusy((n) => n + 1)
      try { const r = await uploadFile(cls, f); change((c) => ({ resources: [...(c.resources || []), r] })) } catch (e) { setErr(e.message) } finally { setBusy((n) => n - 1) }
    }
  }
  // „Chosen students” módban legalább egy diák kell (különben az egész osztályé lenne)
  const [pickMode, setPickMode] = useState(personal)
  const canSave = Boolean((it.aim || '').trim()) && (!pickMode || personal)
  const save = () => {
    if (!canSave) return
    update((d) => {
      const list = d.extras || []
      const clean = { ...it, to: pickMode ? assignedTo(it).filter((id) => d.students.some((s) => s.id === id)) : [] }
      return { ...d, extras: list.some((e) => e.id === it.id) ? list.map((e) => (e.id === it.id ? clean : e)) : [...list, clean] }
    })
    onClose()
  }
  const remove = () => {
    if (!window.confirm('Delete this extra task? Hand-ins and points stay.')) return
    update((d) => ({ ...d, extras: (d.extras || []).filter((e) => e.id !== it.id) }))
    onClose()
  }
  return (
    <Sheet title={task ? 'Edit extra task' : 'New extra task'} onClose={onClose} wide className="cr-xteditor">
      <div className="cr-form">
        <label className="cr-field"><span>Title</span><input value={it.aim} onChange={(e) => change({ aim: e.target.value })} placeholder="e.g. Past simple – irregular verbs" maxLength={120} autoFocus /></label>
        <label className="cr-field"><span>What to do</span><textarea rows={3} value={it.activity} onChange={(e) => change({ activity: e.target.value })} placeholder="Instructions, pages, links…" /></label>
        <div className="cr-xteditor__files">
          {(it.resources || []).map((r) => <Resource key={r.id} r={r} cls={cls} onRemove={() => change((c) => ({ resources: c.resources.filter((x) => x.id !== r.id) }))} />)}
          <button type="button" className="cr-btn cr-btn--sm" onClick={() => fileRef.current?.click()} disabled={busy > 0}><Art name="clip" className="cr-art cr-art--xs" />{busy ? 'Uploading…' : 'Attach worksheet (PDF)'}</button>
          <input ref={fileRef} type="file" multiple hidden accept=".pdf,image/*,audio/*,.doc,.docx" onChange={(e) => { const f = [...e.target.files]; e.target.value = ''; if (f.length) addFiles(f) }} />
        </div>
        {err && <p className="cr-codeform__err" role="alert">{err}</p>}
        <div className="cr-xtwho">
          <h4>Who is it for? <small>{pickMode ? 'only they see it – on their own page, after they type their code' : 'everyone sees it on the class page'}</small></h4>
          <span className="cr-seg cr-seg--xs" role="radiogroup" aria-label="Who is it for">
            <button type="button" role="radio" aria-checked={!pickMode} className={!pickMode ? 'is-active' : ''} onClick={() => { setPickMode(false); change({ to: [] }) }}>Whole class</button>
            <button type="button" role="radio" aria-checked={pickMode} className={pickMode ? 'is-active' : ''} onClick={() => setPickMode(true)}>Chosen students</button>
          </span>
          {pickMode && (
            <div className="cr-xtassign__grid" role="group" aria-label="Students who get this task">
              {sortStudents(students).map((s) => {
                const on = assignedTo(it).includes(s.id)
                return (
                  <button key={s.id} type="button" className={`cr-qpick ${on ? 'is-on' : ''}`} aria-pressed={on} onClick={() => toggleTo(s.id)}>
                    <Avatar a={s.avatar} /><span>{nameOf(s)}</span>{on && <small>✓</small>}
                  </button>
                )
              })}
            </div>
          )}
        </div>
        <ExtraTaskSetup item={it} cls={cls} onChange={(fn) => change(typeof fn === 'function' ? fn(it) : fn)} />
        <div className="cr-form__actions">
          {task && <button type="button" className="cr-btn cr-btn--danger" onClick={remove}><Icon.trash />Delete</button>}
          {!canSave && <span className="cr-muted">{!(it.aim || '').trim() ? 'Add a title.' : 'Choose at least one student.'}</span>}
          <span className="cr-spacer" />
          <button type="button" className="cr-btn" onClick={onClose}>Cancel</button>
          <button type="button" className="cr-btn cr-btn--primary" onClick={save} disabled={!canSave}>{task ? 'Save' : 'Publish'}</button>
        </div>
      </div>
    </Sheet>
  )
}

// ── Tanár: szorgalmi pont órától és feladattól függetlenül ──
// Pl. önként hozott poszter, otthon elolvasott könyv. Az esemény nem kötődik órához (nincs l), és
// a diák útlevelében is lépést ér (xw: 1, sp: lépések) – ugyanúgy, mint egy elfogadott szorgalmi.
export function ExtraPointsSheet({ doc, preselect = [], onSave, onClose }) {
  const sk = (doc.skills?.positive || []).find((k) => k.key === 'extra_hw')
  const [ids, setIds] = useState(() => new Set(preselect))
  const [note, setNote] = useState('')
  const [value, setValue] = useState(() => Math.max(1, Math.min(5, Number(sk?.value) || 1)))
  const [steps, setSteps] = useState(1)
  const flip = (id) => setIds((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n })
  const save = (e) => {
    e.preventDefault()
    if (!ids.size) return
    onSave([...ids], { skill: { id: sk?.id || 'extra-work', name: 'Extra work', icon: sk?.icon || 'art:extra_hw', value }, note: note.trim(), steps })
  }
  return (
    <Sheet title="Points for extra work" onClose={onClose} wide className="cr-xpoints">
      <form className="cr-form" onSubmit={save}>
        <p className="cr-muted">For extra work that isn’t a set task or tied to a lesson – a poster, a book read at home, a project. It counts like an accepted extra task: points and steps in the passport.</p>
        <label className="cr-field"><span>What for? <small className="cr-muted">optional – the student sees it</small></span>
          <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={80} placeholder="e.g. Poster about London" />
        </label>
        <div className="cr-xtset__row">
          <div className="cr-field cr-field--num">
            <span>Points</span>
            <span className="cr-seg cr-seg--xs" role="radiogroup" aria-label="Points">
              {[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" role="radio" aria-checked={value === n} className={value === n ? 'is-active' : ''} onClick={() => setValue(n)}>+{n}</button>)}
            </span>
          </div>
          <div className="cr-field cr-field--steps">
            <span>Worth</span>
            <span className="cr-xtsteps" role="radiogroup" aria-label="Steps on the passport journey">
              {[1, 2, 3, 4, 5].map((k) => (
                <button key={k} type="button" role="radio" aria-checked={steps === k} className={`cr-xtsteps__f ${k <= steps ? 'is-on' : ''}`} onClick={() => setSteps(k)}
                  aria-label={`${k} step${k === 1 ? '' : 's'}`} title={`${k} step${k === 1 ? '' : 's'}`}>
                  <Footprint on={k <= steps} right={k % 2 === 0} />
                </button>
              ))}
            </span>
          </div>
        </div>
        <div className="cr-xtwho">
          <h4>Who? <small>{ids.size} selected</small></h4>
          <div className="cr-xtassign__grid" role="group" aria-label="Students">
            {sortStudents(doc.students).map((s) => {
              const on = ids.has(s.id)
              return (
                <button key={s.id} type="button" className={`cr-qpick ${on ? 'is-on' : ''}`} aria-pressed={on} onClick={() => flip(s.id)}>
                  <Avatar a={s.avatar} /><span>{nameOf(s)}</span>{on && <small>✓</small>}
                </button>
              )
            })}
          </div>
        </div>
        <div className="cr-form__actions">
          <span className="cr-spacer" />
          <button type="button" className="cr-btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="cr-btn cr-btn--primary" disabled={!ids.size}><Art name="extra_hw" className="cr-art cr-art--xs" />Give +{value}{ids.size > 1 ? ` to ${ids.size}` : ''}</button>
        </div>
      </form>
    </Sheet>
  )
}
