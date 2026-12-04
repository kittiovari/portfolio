import { useEffect, useState } from 'react'
import { Icon } from './ui.jsx'
import { LessonPicker } from './plan.jsx'
import { useClassList } from './upkeep.jsx'
import { packBody } from './useClassroom.js'
import { dayKey, emptyClass, lessonLabel, lessonTimeline, nextLessonKey, splitKey } from './model.js'

/*
  Óraterv másolása egy másik osztály egyik órájára.
  - A célosztály dokumentumát frissen betöltjük, csak a kiválasztott óra tervét írjuk át,
    és a tárolt verzióval (rev) mentjük – ha közben máshol módosult, újra kell próbálni.
  - A feltöltött fájlokat a szerver átmásolja a célosztályhoz (különben a diákok ott nem érnék el).
  - Az áttolt (moved) lépések kimaradnak, a „kész” jelölések törlődnek, a szorgalmi határideje
    annyi nappal tolódik, amennyivel a céldátum eltér.
*/

async function loadTarget(cls) {
  const [res, school] = await Promise.all([
    fetch(`/api/classroom/${cls}`, { credentials: 'same-origin', cache: 'no-store' }),
    fetch('/api/school', { credentials: 'same-origin', cache: 'no-store' }).then((r) => (r.ok ? r.json() : {})).then((x) => x.school).catch(() => null),
  ])
  if (!res.ok) throw new Error('load')
  const data = await res.json()
  const raw = data.doc || null
  const base = raw ? { ...emptyClass(), ...raw } : emptyClass()
  // a lecketervhez (órarend) a közös iskolai naptár kell
  const view = school ? { ...base, calendar: school.calendar || base.calendar, shortDays: school.shortDays || base.shortDays } : base
  return { raw, view }
}

const shiftDate = (d, days) => { const x = new Date(`${d}T12:00`); x.setDate(x.getDate() + days); return dayKey(x) }
const daysBetween = (a, b) => Math.round((new Date(`${b}T12:00`) - new Date(`${a}T12:00`)) / 864e5)

export function copiedPlan(plan, fromKey, toKey) {
  const delta = daysBetween(splitKey(fromKey).date, splitKey(toKey).date)
  const items = (plan.items || [])
    .filter((it) => !it.moved)
    .map((it) => {
      const { done, ...rest } = it // eslint-disable-line no-unused-vars
      const out = { ...rest, done: false }
      if (it.xt?.due) out.xt = { ...it.xt, due: shiftDate(it.xt.due, delta) }
      return out
    })
  return { title: plan.title || '', items }
}

export function PlanCopy({ cls, plan, fromKey, doc = null, update = null, onClose }) {
  const { list } = useClassList()
  // ugyanabba az osztályba is másolhatunk, de csak másik időpontra (az élő dokumentumba írunk, nincs szerverkör)
  const targets = list.filter((c) => !c.archived || c.id === cls)
  const same = to_ => to_ === cls
  const [to, setTo] = useState(null)
  const [target, setTarget] = useState(null) // { raw, view } | 'loading' | 'error'
  const [toKey, setToKey] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState(null) // { ok, text }

  useEffect(() => {
    if (!to) return undefined
    let live = true
    if (same(to) && doc) {
      const tl = lessonTimeline(doc)
      const nk = nextLessonKey(doc)
      const first = tl.find((k) => (!nk || k >= nk) && k !== fromKey) || tl.find((k) => k !== fromKey) || ''
      setTarget({ raw: doc, view: doc }); setToKey(first); setMsg(null)
      return undefined
    }
    setTarget('loading'); setToKey(''); setMsg(null)
    loadTarget(to).then((t) => {
      if (!live) return
      setTarget(t)
      setToKey(nextLessonKey(t.view) || dayKey())
    }).catch(() => live && setTarget('error'))
    return () => { live = false }
  }, [to])

  const tgt = target && typeof target === 'object' ? target : null
  const timeline = tgt ? lessonTimeline(tgt.view) : []
  const hasSchedule = Boolean(tgt?.view.schedule?.length)
  const nextKey = tgt ? nextLessonKey(tgt.view) : null
  // a tanév bármelyik órája választható – korábbi (már megtartott) óra is, pl. pótláshoz vagy utólagos rögzítéshez
  const upcoming = timeline.filter((k) => !(same(to) && k === fromKey))
  const existing = tgt && toKey ? tgt.view.plans?.[toKey] : null
  const hasContent = (p) => Boolean(p?.title?.trim() || (p?.items || []).some((it) => (it.aim || '').trim() || (it.activity || '').trim() || it.resources?.length))
  const label = (c) => (c?.label || c?.id)
  const toLabel = label(targets.find((c) => c.id === to))

  const copy = async () => {
    if (!tgt || !toKey || busy) return
    if (same(to) && toKey === fromKey) return
    if (hasContent(existing) && !window.confirm(`${toLabel} already has a plan for ${lessonLabel(toKey)}. Replace it?${toKey < (nextKey || '') ? ' (Points already given in that lesson stay in the reports.)' : ''}`)) return
    setBusy(true); setMsg(null)
    try {
      if (same(to) && update) {
        // ugyanaz az osztály: a fájlok már megvannak, a másolat az élő dokumentumba kerül
        update((d) => ({ ...d, plans: { ...(d.plans || {}), [toKey]: copiedPlan(plan, fromKey, toKey) } }))
        setMsg({ ok: true, text: `Copied to ${lessonLabel(toKey, { weekday: 'long', day: 'numeric', month: 'long' }, doc)}.` })
        return
      }
      const fileIds = [...new Set((plan.items || []).flatMap((it) => (it.moved ? [] : it.resources || [])).filter((r) => r.type === 'file' && r.fileId).map((r) => r.fileId))]
      let missing = 0
      if (fileIds.length) {
        const r = await fetch(`/api/classfile/${to}`, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ copyFrom: cls, ids: fileIds }) })
        if (!r.ok) throw new Error('files')
        missing = ((await r.json()).missing || []).length
      }
      // friss példány (közben változhatott), csak ennek az órának a terve cserélődik
      const fresh = await loadTarget(to)
      const doc = fresh.raw || { ...emptyClass(), rev: 0 }
      const next = { ...doc, plans: { ...(doc.plans || {}), [toKey]: copiedPlan(plan, fromKey, toKey) } }
      const res = await fetch(`/api/classroom/${to}`, { method: 'PUT', credentials: 'same-origin', ...(await packBody(JSON.stringify({ doc: next }))) })
      if (res.status === 409) throw new Error('conflict')
      if (!res.ok) throw new Error('save')
      setTarget({ ...fresh, view: { ...fresh.view, plans: next.plans } })
      setMsg({ ok: true, text: `Copied to ${toLabel} · ${lessonLabel(toKey, { weekday: 'long', day: 'numeric', month: 'long' }, fresh.view)}.${missing ? ` ${missing} file${missing === 1 ? '' : 's'} could not be copied.` : ''}` })
    } catch (e) {
      setMsg({ ok: false, text: e.message === 'conflict' ? `${toLabel} was just changed elsewhere – try again.` : 'Could not copy – try again.' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="cr-plancopy" role="group" aria-label="Copy this plan">
      <div className="cr-plancopy__head">
        <b>Copy this plan</b>
        <button type="button" className="cr-iconbtn cr-iconbtn--sm" onClick={onClose} aria-label="Close"><Icon.close /></button>
      </div>
      {targets.length === 0 ? (
        <p className="cr-muted">There is no other class yet.</p>
      ) : (
        <>
          <div className="cr-plancopy__classes" role="radiogroup" aria-label="Class">
            {targets.map((c) => (
              <button type="button" key={c.id} role="radio" aria-checked={to === c.id} className={`cr-plancopy__class ${to === c.id ? 'is-active' : ''}`} onClick={() => setTo(c.id)}>{label(c)}{c.id === cls ? <small> · another time</small> : null}</button>
            ))}
          </div>
          {target === 'loading' && <p className="cr-muted">Loading {toLabel}…</p>}
          {target === 'error' && <p className="cr-codeform__err" role="alert">Could not load {toLabel}.</p>}
          {tgt && (
            <div className="cr-plancopy__row">
              {hasSchedule ? (
                <LessonPicker doc={tgt.view} value={toKey} nextKey={nextKey}
                  options={upcoming.includes(toKey) ? upcoming : [toKey, ...upcoming]}
                  planned={(k) => hasContent(tgt.view.plans?.[k])} onChange={setToKey} />
              ) : (
                <input type="date" value={splitKey(toKey).date} onChange={(e) => e.target.value && setToKey(e.target.value)} aria-label="Date" />
              )}
              <button type="button" className="cr-btn cr-btn--sm cr-btn--primary" onClick={copy} disabled={busy || !toKey}>{busy ? 'Copying…' : 'Copy plan'}</button>
            </div>
          )}
          {tgt && hasContent(existing) && !msg && <p className="cr-plancopy__warn">This lesson already has a plan – copying replaces it.</p>}
          {msg && <p className={msg.ok ? 'cr-plancopy__ok' : 'cr-codeform__err'} role={msg.ok ? 'status' : 'alert'}>{msg.text}</p>}
          <p className="cr-plancopy__note">Files are copied too. Ticked-off steps start fresh; an extra task’s deadline moves with the date.</p>
        </>
      )}
    </div>
  )
}
