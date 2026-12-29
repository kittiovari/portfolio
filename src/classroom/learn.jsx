import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Sheet } from './ui.jsx'
import { Art } from './art.jsx'
import { SelfTest, Hu, isResearch } from './selftest.jsx'
import { BujoView } from './bujo.jsx'
import { ReadingView } from './reading.jsx'
import { SlideDeck } from './slides.jsx'
import './learn.css'

// Diáknak kiadható anyagok: unit diák, önismereti tesztek, BuJo, videófeladatok, olvasmányok.
// A diák SEMMIT nem lát magától – a tanár adja ki: doc.share.items[key] = { at }. Kulcsok: slides:3 · test:mini_ipip · bujo · bujo:3 · video:V301 · read:R3A-B1

// ── tanári adatok (teljes lista, tanári jegyzetekkel) ──
let cache = null
export function useLearnData() {
  const [d, setD] = useState(cache)
  useEffect(() => {
    if (cache) return
    let off = false
    fetch('/api/curriculum?learn=1', { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j) { cache = j; if (!off) setD(j) } }).catch(() => {})
    return () => { off = true }
  }, [])
  return d
}

export const isShared = (doc, k) => !!doc?.share?.items?.[k]
export const toggleShare = (update, k) => update((d) => {
  const items = { ...(d.share?.items || {}) }
  if (items[k]) delete items[k]; else items[k] = { at: new Date().toISOString() }
  return { ...d, share: { ...(d.share || {}), items } }
})

const inLesson = (list, code) => (list || []).some((l) => l === code || l.replace(/\s/g, '') === code)
// a unit kiadható elemei (kulcs, cím, fajta)
export function unitItems(data, unit) {
  if (!data) return []
  const u = Number(unit)
  const out = []
  if (data.slides.some((s) => s.unit === u)) out.push({ k: `slides:${u}`, kind: 'slides', title: `Unit ${u} slides`, sub: `${data.slides.filter((s) => s.unit === u).length} slides`, lessons: [] })
  const bp = data.bujo.find((b) => b.sec === 'unit prompt' && b.unit === u)
  if (bp) out.push({ k: `bujo:${u}`, kind: 'bujo', title: `BuJo: ${bp.title}`, sub: bp.text, lessons: [bp.lesson] })
  for (const t of data.tests.filter((x) => x.unit === u)) out.push({ k: `test:${t.id}`, kind: 'test', title: t.title, sub: isResearch(t) ? 'Research-based' : 'For fun', lessons: [t.lesson] })
  for (const v of data.videos.filter((x) => x.unit === u)) out.push({ k: `video:${v.id}`, kind: 'video', title: v.title, sub: `${v.by} · ${v.length}`, lessons: v.lessons })
  for (const r of data.reading.filter((x) => x.unit === u)) out.push({ k: `read:${r.id}`, kind: 'read', title: r.title, sub: `${r.level} · ${r.words} words${r.level !== 'B1' ? ' · can be a reading test' : ''}`, lessons: r.lessons })
  return out
}
const KIND = { slides: ['slides', 'Slides'], bujo: ['reflection', 'BuJo'], test: ['question', 'About me'], video: ['listening', 'Video'], read: ['reading', 'Reading'] }

// a kiadott / tanári elem megnyitása (diák: a /api/learn kiadja, tanár: a teljes listából)
export function LearnOpen({ k, keys = null, data, cls, teacher = false, onClose }) {
  const [item, setItem] = useState(null)
  const [err, setErr] = useState('')
  const [kind, id] = k.split(':')
  useEffect(() => {
    if (teacher && data) {
      const n = Number(id)
      const pick = {
        slides: () => ({ slides: data.slides.filter((s) => s.unit === n) }),
        test: () => ({ test: data.tests.find((t) => t.id === id) }),
        bujo: () => ({ bujo: id ? data.bujo.filter((b) => b.sec === 'unit prompt' && b.unit === n) : data.bujo.filter((b) => b.sec !== 'unit prompt') }),
        video: () => ({ video: data.videos.find((v) => v.id === id) }),
        read: () => ({ reading: data.reading.find((r) => r.id === id) }),
      }[kind]
      setItem(pick ? pick() : null); return
    }
    let off = false
    Promise.all((keys || [k]).map((x) => fetch(`/api/learn/${cls}?key=${encodeURIComponent(x)}`, { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))))
      .then((js) => {
        if (off) return
        // több kiadott elem egyben: az olvasmány két szintje, a BuJo alapjai + a unitok feladatai
        if (kind === 'read') setItem({ reading: js[0].reading, versions: js.map((j) => j.reading) })
        else if (kind === 'bujo') setItem({ bujo: js.flatMap((j) => j.bujo) })
        else setItem(js[0])
      }).catch(() => { if (!off) setErr('This is not available now.') })
    return () => { off = true }
  }, [k, keys, cls, teacher, data, kind, id])
  if (kind === 'slides' && item?.slides) return <SlideDeck slides={[...item.slides].sort((a, b) => a.order - b.order)} title={`Unit ${id}`} onClose={onClose} />
  const [art, label] = KIND[kind] || ['file', '']
  return (
    <Sheet title={label} color="#7FB8A4" icon={<span className="cr-herotile"><Art name={art} className="cr-art" /></span>} wide onClose={onClose}>
      {err && <p className="cr-muted">{err}</p>}
      {!item && !err && <p className="cr-muted">Loading…</p>}
      {item?.test && <SelfTest test={item.test} keep={!teacher} />}
      {item?.bujo && <BujoView items={item.bujo} teacher={teacher} />}
      {item?.video && <VideoTask v={item.video} teacher={teacher} />}
      {item?.reading && <ReadingView versions={teacher && data ? data.reading.filter((r) => r.base === item.reading.base) : (item.versions || [item.reading]).sort((a, b) => a.level.length - b.level.length)} start={item.reading.id} teacher={teacher} />}
    </Sheet>
  )
}

// ── videófeladat: link + Before / While / After, szavak kártyaként ──
function WordCard({ w }) {
  const [flip, setFlip] = useState(false)
  return <button type="button" className={`cr-vd__card${flip ? ' is-flip' : ''}`} onClick={() => setFlip((x) => !x)}><span>{flip ? w.hu : w.w}</span><small>{flip ? 'Hungarian' : 'tap to flip'}</small></button>
}
export function VideoTask({ v, teacher = false }) {
  const [step, setStep] = useState(0)
  const steps = [['Before watching', v.before], ['While watching', v.while], ['After watching', v.after]]
  return (
    <div className="cr-vd">
      <div className="cr-vd__head">
        <span className="cr-vd__play"><Art name="listening" className="cr-art" /></span>
        <div>
          <h3>{v.title}</h3>
          <p className="cr-muted">{v.by} · {v.length} · {v.level}</p>
        </div>
        <a className="cr-vd__watch" href={v.link} target="_blank" rel="noreferrer">▶ Watch ↗</a>
      </div>
      <div className="cr-vd__steps">
        {steps.map(([t, x], i) => (
          <button key={t} type="button" className={`cr-vd__step${step === i ? ' is-on' : ''}${step > i ? ' is-done' : ''}`} onClick={() => setStep(i)}>
            <i>{i + 1}</i><b>{t}</b>{step === i && <span>{x}</span>}
          </button>
        ))}
      </div>
      {v.words?.length > 0 && <><h4 className="cr-vd__h">Key words</h4><div className="cr-vd__cards">{v.words.map((w, i) => <WordCard key={i} w={w} />)}</div></>}
      {v.extra && <div className="cr-vd__extra"><b>Extra task (home)</b><p>{v.extra}</p><small>Hand it in on Teams.</small></div>}
      {teacher && v.note && <p className="cr-tnote">{v.note}</p>}
    </div>
  )
}

// ── tanári kiadó gomb ──
export function ShareChip({ doc, update, k }) {
  const on = isShared(doc, k)
  return <button type="button" className={`cr-share${on ? ' is-on' : ''}`} onClick={() => toggleShare(update, k)} title={on ? 'Students see this now – tap to hide it' : 'Students can’t see this yet'}>{on ? '✓ Shared' : 'Share with class'}</button>
}

function ItemRow({ it, doc, update, onOpen }) {
  const [art] = KIND[it.kind]
  return (
    <li className={`cr-lrow${isShared(doc, it.k) ? ' is-on' : ''}`}>
      <span className="cr-lrow__tile"><Art name={art} className="cr-art" /></span>
      <button type="button" className="cr-lrow__main" onClick={() => onOpen(it.k)}><b>{it.title}</b><small>{it.sub}{it.lessons.filter(Boolean).length ? ` · ${it.lessons.join(', ')}` : ''}</small></button>
      {update && <ShareChip doc={doc} update={update} k={it.k} />}
    </li>
  )
}

// Prep lap, lecke: „For this lesson” – a leckéhez kapcsolódó kiadható anyagok
export function LessonLearn({ doc, update, codes }) {
  const data = useLearnData()
  const [open, setOpen] = useState(null)
  const units = [...new Set(codes.map((c) => Number(String(c).split('.')[0])).filter(Boolean))]
  const items = useMemo(() => units.flatMap((u) => unitItems(data, u)).filter((it) => it.lessons.some((l) => codes.some((c) => inLesson([l], c)))), [data, units.join(), codes.join()])  // eslint-disable-line react-hooks/exhaustive-deps
  if (!items.length) return null
  return (
    <section className="cr-llearn">
      <h4>For students <small>share what they should see</small></h4>
      <ul>{items.map((it) => <ItemRow key={it.k} it={it} doc={doc} update={update} onOpen={setOpen} />)}</ul>
      <AnimatePresence>{open && <LearnOpen k={open} data={data} teacher onClose={() => setOpen(null)} />}</AnimatePresence>
    </section>
  )
}

// Prep lap, unit fejléc: a unit összes kiadható anyaga + a BuJo alapok
export function SharePanelButton({ doc, update, unit }) {
  const data = useLearnData()
  const [show, setShow] = useState(false)
  const [open, setOpen] = useState(null)
  const items = unitItems(data, unit)
  const n = items.filter((it) => isShared(doc, it.k)).length + (isShared(doc, 'bujo') ? 1 : 0)
  if (!data) return null
  const groups = [['slides', 'Slides'], ['bujo', 'Bullet journal'], ['test', 'About me – quizzes'], ['video', 'Videos'], ['read', 'Readings']]
  return (
    <>
      <button type="button" className="cr-slbtn cr-sharebtn" onClick={() => setShow(true)}><Art name="link" className="cr-art" />For students<small>{n}</small></button>
      <AnimatePresence>
        {show && (
          <Sheet title={`For students · Unit ${unit}`} color="#7FB8A4" icon={<span className="cr-herotile"><Art name="link" className="cr-art" /></span>} wide onClose={() => setShow(false)}>
            <p className="cr-muted">Students see nothing until you share it. Shared items appear on their page under “Learn”. Readings: share the B1 and the B1–B2 version separately – keep B1–B2 back if you want it as a test.</p>
            {groups.map(([kind, label]) => {
              const list = kind === 'bujo' ? [{ k: 'bujo', kind: 'bujo', title: 'BuJo basics', sub: 'key, set-up, collections, Friday check, printable pages', lessons: [] }, ...items.filter((x) => x.kind === 'bujo')] : items.filter((x) => x.kind === kind)
              if (!list.length) return null
              return <div key={kind}><h4 className="cr-lgroup">{label}</h4><ul className="cr-llist">{list.map((it) => <ItemRow key={it.k} it={it} doc={doc} update={update} onOpen={setOpen} />)}</ul></div>
            })}
          </Sheet>
        )}
      </AnimatePresence>
      <AnimatePresence>{open && <LearnOpen k={open} data={data} teacher onClose={() => setOpen(null)} />}</AnimatePresence>
    </>
  )
}

// ── diák: „Learn” sor a kezdőlapon (csak a kiadott elemek) ──
export function LearnRow({ items = [], cls }) {
  const [open, setOpen] = useState(null)
  if (!items.length) return null
  // egy kártya: az olvasmány két szintje együtt, a BuJo (alapok + unitfeladatok) együtt
  const cards = []
  for (const x of [...items].sort((a, b) => String(b.at || '').localeCompare(String(a.at || '')))) {
    const g = x.kind === 'read' ? `read:${x.id.replace(/-B\d$/, '')}` : x.kind === 'bujo' ? 'bujo' : x.key
    const c = cards.find((y) => y.g === g)
    if (c) { c.keys.push(x.key); if (x.level) c.level = 'B1 / B1–B2'; if (x.kind === 'bujo' && !x.id) Object.assign(c, { title: x.title, unit: null }) } else cards.push({ ...x, g, keys: [x.key], ...(x.kind === 'bujo' && x.id ? { title: 'My English bullet journal', unit: null } : {}) })
  }
  const sorted = cards.sort((a, b) => (b.unit || 99) - (a.unit || 99))
  return (
    <section className="cr-learn">
      <h3 className="cr-sh__h">Learn</h3>
      <div className="cr-learn__grid">
        {sorted.map((x) => {
          const [art, label] = KIND[x.kind] || ['file', '']
          return (
            <button key={x.g} type="button" className={`cr-learn__card is-${x.kind}`} onClick={() => setOpen(x)}>
              <span className="cr-learn__tile"><Art name={art} className="cr-art" /></span>
              <small>{label}{x.unit ? ` · Unit ${x.unit}` : ''}{x.level ? ` · ${x.level}` : ''}</small>
              <b>{x.title}</b>
              {x.kind === 'test' && <em>{x.fun ? 'For fun' : 'Research-based'}</em>}
            </button>
          )
        })}
      </div>
      <AnimatePresence>{open && <LearnOpen k={open.keys[0]} keys={open.keys} cls={cls} onClose={() => setOpen(null)} />}</AnimatePresence>
    </section>
  )
}

export { Hu }
