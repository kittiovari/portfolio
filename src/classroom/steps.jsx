import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FullScreen, Sheet, Icon, play } from './ui.jsx'
import { fmtTime, isAbsent, pickName, shuffle, uid } from './model.js'
import { useCountdown } from './tools.jsx'
import { MUSIC_CHANNELS } from './session.jsx'
import { RichText } from './richtext.jsx'

/*
  Lépésenkénti utasítások egy óraterv-feladathoz (a Directions és a Think–Pair–Share eszköz egyesítve):
    item.steps = [{ id, text, min, mode }]    – tetszőleges számú lépés; min > 0 → időzítő,
                                                 mode: 'pairs' | 'groups' → a lépésnél megjelennek
                                                 a párok / a csoportok (a régi pairs: true = 'pairs')
    item.stepMusic = null | 'relax' | 'active' – opcionális háttérzene (a Timer & music lejátszója)
  Az órai idővonalon a kártya „Directions” gombja teljes képernyőn vetíti.
*/

const COLOR = '#2F6F73'
export const TPS_STEPS = () => [
  { id: uid(), text: 'Think it over – alone, in silence', min: 1, mode: '' },
  { id: uid(), text: 'Discuss with your partner', min: 2, mode: 'pairs' },
  { id: uid(), text: 'Share with the class', min: 2, mode: '' },
]
const modeOf = (s) => s.mode || (s.pairs ? 'pairs' : '')
export const hasSteps = (it) => (it?.steps || []).some((s) => (s.text || '').trim())

export function StepsEditor({ item, onChange }) {
  const steps = item.steps || []
  const set = (fn) => onChange((it) => ({ steps: fn(it.steps || []) }))
  const setStep = (id, patch) => set((l) => l.map((s) => (s.id === id ? { ...s, ...patch } : s)))
  const move = (i, dir) => set((l) => { const a = [...l]; [a[i + dir], a[i]] = [a[i], a[i + dir]]; return a })
  return (
    <div className="cr-steps">
      <div className="cr-steps__head">
        <b>Directions</b>
        <small>step by step on the board – optional timer for each step</small>
      </div>
      {steps.length > 0 && (
        <ol className="cr-steps__list">
          {steps.map((s, i) => (
            <li key={s.id}>
              <span className="cr-steps__no">{i + 1}</span>
              <input className="cr-steps__text" value={s.text} placeholder="What do students do?" maxLength={200}
                onChange={(e) => setStep(s.id, { text: e.target.value })} aria-label={`Step ${i + 1}`} />
              <label className="cr-steps__min" title="Timer for this step (0 = no timer)">
                <input type="number" min="0" max="60" step="0.5" value={s.min || 0}
                  onChange={(e) => setStep(s.id, { min: Math.max(0, Math.min(60, Number(e.target.value) || 0)) })} aria-label={`Minutes for step ${i + 1}`} />
                <small>min</small>
              </label>
              <span className="cr-steps__mode" role="group" aria-label={`Work form for step ${i + 1}`}>
                {[['pairs', 'Pairs', 'Show pairs on this step'], ['groups', 'Groups', 'Show groups on this step']].map(([m, label, tip]) => (
                  <button key={m} type="button" className={`cr-steps__pairs ${modeOf(s) === m ? 'is-on' : ''}`} aria-pressed={modeOf(s) === m} title={tip}
                    onClick={() => setStep(s.id, { mode: modeOf(s) === m ? '' : m, pairs: undefined })}>{label}</button>
                ))}
              </span>
              <span className="cr-steps__moves">
                <button type="button" className="cr-iconbtn cr-iconbtn--sm" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move step up">↑</button>
                <button type="button" className="cr-iconbtn cr-iconbtn--sm" disabled={i === steps.length - 1} onClick={() => move(i, 1)} aria-label="Move step down">↓</button>
              </span>
              <button type="button" className="cr-iconbtn cr-iconbtn--sm" onClick={() => set((l) => l.filter((x) => x.id !== s.id))} aria-label={`Delete step ${i + 1}`}><Icon.close /></button>
            </li>
          ))}
        </ol>
      )}
      <div className="cr-steps__bar">
        <button type="button" className="cr-btn cr-btn--sm" onClick={() => set((l) => [...l, { id: uid(), text: '', min: 0, mode: '' }])} disabled={steps.length >= 30}><Icon.plus />Add step</button>
        <button type="button" className="cr-btn cr-btn--sm" onClick={() => set((l) => [...l, ...TPS_STEPS()])} disabled={steps.length >= 27} title="Adds Think – Pair – Share as three timed steps (switch step 2 to Groups for group work)"><Icon.bubbles />Think – Pair – Share</button>
        {steps.length > 0 && (
          <label className="cr-steps__music">
            <Icon.music />
            <select value={item.stepMusic || ''} onChange={(e) => onChange({ stepMusic: e.target.value || null })} aria-label="Background music">
              <option value="">No music</option>
              {MUSIC_CHANNELS.map((c) => <option key={c.id} value={c.id}>{c.label} music</option>)}
            </select>
          </label>
        )}
      </div>
    </div>
  )
}

// ── Vetítés: teljes képernyő, aktuális lépés kiemelve, időzítő, párok ──
export function StepsRun({ doc, item, title, onClose, onMusic }) {
  const steps = (item.steps || []).filter((s) => (s.text || '').trim())
  const [i, setI] = useState(0)
  const cur = steps[i]
  const present = useMemo(() => shuffle(doc.students.filter((s) => !isAbsent(doc, s.id))), [doc])
  const pairs = useMemo(() => {
    const out = []
    for (let k = 0; k < present.length; k += 2) out.push(present.slice(k, k + 2))
    if (out.length > 1 && out[out.length - 1].length === 1) out[out.length - 2].push(out.pop()[0])
    return out
  }, [present])
  // csoportok: az osztály aktuális csoportjai (Group maker), a hiányzók nélkül; ha nincsenek, véletlen 4 fős csoportok
  const groups = useMemo(() => {
    const here = new Set(present.map((s) => s.id))
    const byId = Object.fromEntries(present.map((s) => [s.id, s]))
    const saved = (doc.groups || []).map((g) => ({ name: g.name, members: (g.ids || []).filter((id) => here.has(id)).map((id) => byId[id]) })).filter((g) => g.members.length)
    if (saved.length > 1) return saved
    const out = []
    const size = present.length <= 6 ? 3 : 4
    for (let k = 0; k < present.length; k += size) out.push({ name: `Group ${out.length + 1}`, members: present.slice(k, k + size) })
    if (out.length > 1 && out[out.length - 1].members.length === 1) out[out.length - 2].members.push(out.pop().members[0])
    return out
  }, [present, doc.groups])
  const secs = Math.round((cur?.min || 0) * 60)
  const go = (n) => { if (n >= 0 && n < steps.length) { setI(n); play('phase') } }
  const c = useCountdown(secs, () => { if (i < steps.length - 1) go(i + 1); else play('alarm') })
  useEffect(() => { if (secs > 0) c.restart(secs); else c.reset(0) }, [i]) // eslint-disable-line react-hooks/exhaustive-deps
  // háttérzene a Timer & music lejátszójával (kompakt sáv), a vetítés indításakor
  useEffect(() => { if (item.stepMusic) onMusic?.(item.stepMusic) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  if (!cur) return null
  return (
    <FullScreen color={COLOR} onClose={onClose} className="cr-stepsrun">
      {title && <p className="cr-stepsrun__title">{title}</p>}
      <ol className="cr-directions cr-stepsrun__list">
        {steps.map((s, k) => (
          <li key={s.id} className={k === i ? 'is-current' : k < i ? 'is-done' : ''} onClick={() => go(k)}>
            <span>{k < i ? '✓' : k + 1}</span>
            <RichText text={s.text} className="cr-stepsrun__text" />
            {s.min > 0 && <small className="cr-stepsrun__min">{s.min} min</small>}
          </li>
        ))}
      </ol>
      {secs > 0 && (
        <AnimatePresence mode="wait">
          <motion.div key={cur.id} className="cr-bigtime cr-bigtime--md cr-stepsrun__time" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>{fmtTime(c.left)}</motion.div>
        </AnimatePresence>
      )}
      {modeOf(cur) === 'pairs' && pairs.length > 0 && (
        <div className="cr-tps-pairs">
          {pairs.map((p, k) => <span key={k}>{p.map((s) => pickName(s, doc.students)).join(' + ')}</span>)}
        </div>
      )}
      {modeOf(cur) === 'groups' && groups.length > 0 && (
        <div className="cr-tps-pairs cr-stepsrun__groups">
          {groups.map((g, k) => <span key={k}><b>{g.name || `Group ${k + 1}`}</b>{g.members.map((s) => pickName(s, doc.students)).join(', ')}</span>)}
        </div>
      )}
      <div className="cr-controls">
        <button className="cr-ctrl" onClick={() => go(i - 1)} disabled={i === 0} aria-label="Previous step"><Icon.back /></button>
        {secs > 0 && <button className="cr-ctrl cr-ctrl--main" onClick={c.toggle} aria-label={c.running ? 'Pause' : 'Resume'}>{c.running ? <Icon.pause /> : <Icon.play />}</button>}
        <button className={`cr-ctrl ${secs > 0 ? '' : 'cr-ctrl--main'}`} onClick={() => go(i + 1)} disabled={i === steps.length - 1} aria-label="Next step"><Icon.next /></button>
      </div>
    </FullScreen>
  )
}

// ── Toolkit: a kombinált Directions (+ Think–Pair–Share / Think–Group–Share) eszköz ──
// Óratervtől független, az osztályhoz mentett lépéssor (doc.toolSteps). Első megnyitáskor a régi
// Directions-lista (doc.directions) lépései kerülnek bele.
export function DirectionsTool({ doc, update, onClose, onBack, onMusic }) {
  const [run, setRun] = useState(false)
  const item = doc.toolSteps || { steps: (doc.directions || []).map((text) => ({ id: uid(), text, min: 0, mode: '' })), stepMusic: null }
  const onChange = (patch) => update((d) => {
    const cur = d.toolSteps || item
    return { ...d, toolSteps: { ...cur, ...(typeof patch === 'function' ? patch(cur) : patch) } }
  })
  if (run && hasSteps(item)) return <StepsRun doc={doc} item={item} title="" onClose={() => setRun(false)} onMusic={onMusic} />
  return (
    <Sheet title="Directions · Think – Pair – Share" color={COLOR} icon={<Icon.list />} onClose={onClose} onBack={onBack} className="cr-dirtool">
      <StepsEditor item={item} onChange={onChange} />
      <div className="cr-form__actions">
        <span className="cr-spacer" />
        <button className="cr-btn cr-btn--primary" disabled={!hasSteps(item)} onClick={() => setRun(true)}><Icon.play />Present</button>
      </div>
    </Sheet>
  )
}
