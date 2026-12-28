import { useCallback, useEffect, useRef, useState } from 'react'
import { Sheet, Icon } from './ui.jsx'
import { Art } from './art.jsx'
import { Resource, uploadFile } from './plan.jsx'
import { Footprint } from './passport.jsx'
import { RichText } from './richtext.jsx'
import { uid, tagOf, TASK_TAGS } from './model.js'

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

// A diák nézete egy szorgalmiról: mit kell csinálni, csatolmányok. A beadás Teamsen történik;
// a lépéseket a tanár adja meg („Who did it”).
export function ExtraTaskView({ cls, item, done, onClose }) {
  return (
    <Sheet title={item.aim || 'Extra task'} onClose={onClose} className="cr-xtview">
      <XtChips task={item.task} />
      {item.activity && <RichText text={item.activity} className="cr-tcard__note" />}
      {item.resources?.length > 0 && <div className="cr-tcard__res">{item.resources.map((r) => <Resource key={r.id} r={r} cls={cls} />)}</div>}
      <p className="cr-muted cr-xtview__how">{done ? '✓ Done – your steps are on your journey.' : 'Hand it in on Teams. When your teacher ticks it, you get the steps on your journey.'}</p>
    </Sheet>
  )
}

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






