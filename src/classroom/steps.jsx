import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FullScreen, Sheet, Icon, play } from './ui.jsx'
import { fmtTime, isAbsent, pickName, shuffle, uid } from './model.js'
import { useCountdown } from './tools.jsx'
import { MUSIC_CHANNELS, InlineMusic } from './session.jsx'
import { RichText } from './richtext.jsx'
import { OrgIcon, typeColor } from './plan.jsx'

/*
  Lépésenkénti utasítások egy óraterv-feladathoz (a Directions és a Think–Pair–Share eszköz egyesítve):
    item.steps = [{ id, text, min, mode }]    – tetszőleges számú lépés; min > 0 → időzítő,
                                                 mode: 'pairs' | 'groups' → a lépésnél megjelennek
                                                 a párok / a csoportok (a régi pairs: true = 'pairs')
    item.stepMusic = null | 'relax' | 'active' – opcionális háttérzene (a Timer & music lejátszója)
  Az órai idővonalon a kártya „Directions” gombja teljes képernyőn vetíti.
*/

const COLOR = '#2F6F73'
const BLANK = '__blank'
const modeOf = (s) => s.mode || (s.pairs ? 'pairs' : '')
export const hasSteps = (it) => (it?.steps || []).some((s) => (s.text || '').trim())

export function StepsEditor({ item, onChange, doc = null, defaultOpen, bare = false, onRemove = null }) {
  const steps = item.steps || []
  const [preview, setPreview] = useState(false)
  // összecsukható: ha már vannak lépések, alapból csukva (rövid összegzéssel), üresen nyitva
  const [open, setOpen] = useState(() => bare || (defaultOpen ?? !hasSteps(item)))
  const filled = steps.filter((x) => (x.text || '').trim())
  const totalMin = filled.reduce((a, x) => a + (Number(x.min) || 0), 0)
  const modes = [...new Set(filled.map(modeOf).filter(Boolean))]
  const summary = filled.length
    ? [`${filled.length} step${filled.length === 1 ? '' : 's'}`, totalMin > 0 ? `${totalMin} min` : null, ...modes.map((m) => (m === 'pairs' ? 'pairs' : 'groups')), item.stepMusic ? `${MUSIC_CHANNELS.find((c) => c.id === item.stepMusic)?.label || ''} music` : null].filter(Boolean).join(' · ')
    : 'none yet'
  // a feladat perce legalább az instrukciók összideje (a Toolkit eszközében nincs feladatperc)
  const set = (fn) => onChange((it) => {
    const next = fn(it.steps || [])
    const total = Math.ceil(next.filter((x) => (x.text || '').trim()).reduce((a, x) => a + (Number(x.min) || 0), 0))
    return { steps: next, ...(typeof it.minutes === 'number' && total > (Number(it.minutes) || 0) ? { minutes: total } : {}) }
  })
  // alapból egy üres instrukció látszik: amint beleírnak, valódi lépés lesz belőle
  const shown = steps.length ? steps : [{ id: BLANK, text: '', min: 0, mode: '' }]
  const setStep = (id, patch) => set((l) => (id === BLANK && !l.length
    ? [{ id: uid(), text: '', min: 0, mode: '', ...patch }]
    : l.map((s) => (s.id === id ? { ...s, ...patch } : s))))
  const move = (i, dir) => set((l) => { const a = [...l]; [a[i + dir], a[i]] = [a[i], a[i + dir]]; return a })
  return (
    // bare: a Toolkit saját eszközében – nincs külön doboz, cím és összecsukás (az ablak címe már Instructions)
    <div className={`cr-steps ${bare ? 'cr-steps--bare' : open ? 'is-open' : 'is-closed'}`}>
      {!bare && <div className="cr-steps__head">
        <button type="button" className="cr-steps__toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          <svg className="cr-steps__chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
          <b>Instructions</b>
          <small>{open ? 'step by step on the board – optional timer for each step' : summary}</small>
        </button>
        {/* azonnali előnézet: ugyanaz a teljes képernyős vetítés, zene nélkül */}
        {doc && (
          <button type="button" className="cr-step__ic cr-steps__preview" onClick={() => setPreview(true)} disabled={!hasSteps(item)}
            aria-label="Preview the instructions" title={hasSteps(item) ? 'Preview – how it looks on the board' : 'Write an instruction to preview it'}><Icon.eye /></button>
        )}
        {/* a blokk eltávolítása (ha mégsem kell instrukció ehhez a feladathoz) */}
        {onRemove && (
          <button type="button" className={`cr-step__ic cr-steps__remove ${doc ? '' : 'is-first'}`} onClick={onRemove} aria-label="Remove the instructions" title="Remove the instructions"><Icon.close /></button>
        )}
      </div>}
      {preview && doc && <StepsRun doc={doc} item={{ ...item, stepMusic: null }} title="Preview" onClose={() => setPreview(false)} withMusic={false} />}
      {open && shown.length > 0 && (
        <ol className="cr-steps__list">
          {shown.map((s, i) => (
            <li key={s.id} className="cr-step">
              <span className="cr-steps__no">{i + 1}</span>
              {/* egy kártya: felül a szöveg, alatta egy vékony sorban az időzítő, a munkaforma és a mozgatás */}
              <div className="cr-step__card">
                <input className="cr-step__text" value={s.text} placeholder="What do students do?" maxLength={200}
                  onChange={(e) => setStep(s.id, { text: e.target.value })} aria-label={`Step ${i + 1}`} />
                <div className="cr-step__meta">
                  <label className={`cr-step__timer ${s.min > 0 ? 'is-on' : ''}`} title="Timer for this step (0 = no timer)">
                    <Icon.clock />
                    <input type="number" min="0" max="60" step="0.5" value={s.min ? String(s.min) : ''} placeholder="0"
                      onChange={(e) => setStep(s.id, { min: Math.max(0, Math.min(60, Number(e.target.value) || 0)) })} aria-label={`Minutes for step ${i + 1}`} />
                    <span>min</span>
                  </label>
                  <span className="cr-step__seg" role="radiogroup" aria-label={`Work form for step ${i + 1}`}>
                    {/* ugyanazok az ikonok, mint a munkaforma-választóban */}
                    {[['', 'individual', 'Individual', 'Everyone on their own'], ['pairs', 'pairs', 'In pairs', 'Show pairs on this step'], ['groups', 'groups', 'In groups', 'Show groups on this step']].map(([m, icon, label, tip]) => (
                      <button key={m || 'solo'} type="button" role="radio" aria-checked={modeOf(s) === m} aria-label={label} className={modeOf(s) === m ? 'is-on' : ''} title={tip}
                        onClick={() => setStep(s.id, { mode: m, pairs: undefined })}><OrgIcon id={icon} />{modeOf(s) === m && <span>{label}</span>}</button>
                    ))}
                  </span>
                  <span className="cr-spacer" />
                  {shown.length > 1 && (
                    <>
                      <button type="button" className="cr-step__ic" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move step up" title="Move up">↑</button>
                      <button type="button" className="cr-step__ic" disabled={i === shown.length - 1} onClick={() => move(i, 1)} aria-label="Move step down" title="Move down">↓</button>
                    </>
                  )}
                  {s.id !== BLANK && <button type="button" className="cr-step__ic" onClick={() => set((l) => l.filter((x) => x.id !== s.id))} aria-label={`Delete step ${i + 1}`} title="Delete step"><Icon.close /></button>}
                </div>
                {/* a feladat munkaformája és a lépés nem egyezik (párok ↔ csoportok): csak jelzés, nem írjuk át */}
                {((modeOf(s) === 'pairs' && item.org === 'groups') || (modeOf(s) === 'groups' && item.org === 'pairs')) && (
                  <p className="cr-step__warn">This task is set to <b>{item.org === 'groups' ? 'In groups' : 'In pairs'}</b> (points are given per {item.org === 'groups' ? 'group' : 'pair'}) – this step shows <b>{modeOf(s) === 'pairs' ? 'pairs' : 'groups'}</b>.</p>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
      {open && <div className="cr-steps__bar">
        <button type="button" className="cr-btn cr-btn--sm" onClick={() => set((l) => [...(l.length ? l : [{ id: uid(), text: '', min: 0, mode: '' }]), { id: uid(), text: '', min: 0, mode: '' }])} disabled={steps.length >= 30}><Icon.plus />Add step</button>
        {steps.length > 0 && (
          <label className="cr-steps__music">
            <Icon.music />
            <select value={item.stepMusic || ''} onChange={(e) => onChange({ stepMusic: e.target.value || null })} aria-label="Background music">
              <option value="">No music</option>
              {MUSIC_CHANNELS.map((c) => <option key={c.id} value={c.id}>{c.label} music</option>)}
            </select>
          </label>
        )}
      </div>}
    </div>
  )
}

// ── Vetítés: teljes képernyő, aktuális lépés kiemelve, időzítő, párok ──
// a feladat színe a vetítés hátterének: addig sötétítjük, amíg a fehér szöveggel legalább 4.5:1 a kontraszt
const lum = (hex) => {
  const c = hex.replace('#', '').match(/.{2}/g).map((x) => parseInt(x, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
const mix = (a, b, t) => '#' + [0, 2, 4].map((i) => Math.round(parseInt(a.slice(1 + i, 3 + i), 16) * (1 - t) + parseInt(b.slice(1 + i, 3 + i), 16) * t).toString(16).padStart(2, '0')).join('')
export function stageColor(hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex || '')) return COLOR
  let c = hex
  for (let t = 0; t <= 1 && 1.05 / (lum(c) + 0.05) < 4.5; t += 0.05) c = mix(hex, '#241422', t)
  return c
}
const FOCUS_KEY = 'cr-steps-focus'
const focusPref = () => { try { return localStorage.getItem(FOCUS_KEY) !== '0' } catch { return true } }

export function StepsRun({ doc, item, title, onClose, withMusic = true, next = null }) {
  // a nem aktuális lépések elmosva (kikapcsolható, a böngésző megjegyzi)
  const [focus, setFocus] = useState(focusPref)
  // kompakt nézet: kis lebegő panel, közben az óraterv / idővonal látszik és használható
  const [compact, setCompact] = useState(false)
  const toggleFocus = () => setFocus((f) => { try { localStorage.setItem(FOCUS_KEY, f ? '0' : '1') } catch { /* */ } return !f })
  const bg = stageColor(item.role || item.tags?.length ? typeColor(item) : COLOR)
  const steps = (item.steps || []).filter((s) => (s.text || '').trim())
  const [i, setI] = useState(0)
  const cur = steps[i]
  const present = useMemo(() => shuffle(doc.students.filter((s) => !isAbsent(doc, s.id))), [doc])
  // párok: a „Make pairs”-szel készített (elmentett) párok (a hiányzók nélkül); ha nincsenek, véletlen párok
  const pairs = useMemo(() => {
    const here = new Set(present.map((s) => s.id))
    const byId = Object.fromEntries(present.map((s) => [s.id, s]))
    // a teljes (legalább kétfős) elmentett párok maradnak; aki egyedül maradt vagy nincs párban, véletlen párt kap
    const saved = (doc.groups || []).length && doc.groups.every((g) => /^pair/i.test(g.name || '') || (g.ids || []).length <= 2) ? doc.groups.map((g) => g.ids || []) : []
    const kept = saved.map((ids) => ids.filter((id) => here.has(id)).map((id) => byId[id])).filter((p) => p.length >= 2)
    const placed = new Set(kept.flat().map((s) => s.id))
    const rest = present.filter((s) => !placed.has(s.id))
    const out = [...kept]
    for (let k = 0; k < rest.length; k += 2) out.push(rest.slice(k, k + 2))
    // egyetlen kimaradó diák az utolsó párhoz csatlakozik (hármas)
    if (out.length > 1 && out[out.length - 1].length === 1) out[out.length - 2] = [...out[out.length - 2], out.pop()[0]]
    return out
  }, [present, doc.groups])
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
  // az 1. lépés ideje nem indul magától – a lejátszás gombra vár; a további lépéseké a váltáskor indul
  // (az előző lépés indexével: a fejlesztői kettős effektfuttatás sem indítja el)
  const prevStep = useRef(null)
  useEffect(() => {
    const first = prevStep.current === null || prevStep.current === i
    prevStep.current = i
    if (first) { c.reset(secs); return }
    if (secs > 0) c.restart(secs); else c.reset(0)
  }, [i]) // eslint-disable-line react-hooks/exhaustive-deps
  // háttérzene a Timer & music lejátszójával (kompakt sáv), a vetítés indításakor
  // zene a vetítésen belül: az előre beállított, vagy menet közben Relax / Active (újrakattintásra leáll)
  const [music, setMusic] = useState(item.stepMusic || null)
  const pickMusic = (ch) => setMusic((m) => (m === ch ? null : ch))
  const [showPlayer, setShowPlayer] = useState(false) // a Spotify-lejátszó alapból rejtve
  // az aktuális instrukció mindig látható: lépésváltáskor a lista odagörget (csak a listán belül)
  // ha a lépés így sem fér ki, a betűmérete addig csökken, amíg egészében látszik (ablakméret-váltáskor is)
  const listRef = useRef(null)
  const [vp, setVp] = useState(0)
  useEffect(() => {
    const on = () => setVp((n) => n + 1)
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  useLayoutEffect(() => {
    const list = listRef.current
    const cur = list?.querySelector('.is-current')
    if (!list || !cur) return
    list.querySelectorAll('li').forEach((li) => { li.style.fontSize = '' })
    let fs = parseFloat(getComputedStyle(cur).fontSize) || 24
    const room = list.clientHeight - 10
    while (room > 40 && cur.offsetHeight * 1.03 > room && fs > 12) { fs -= 1; cur.style.fontSize = `${fs}px` }
  }, [i, vp, compact])
  // görgetés az aktuális lépéshez – a kirajzolás után (a betűméret-igazítás már megtörtént)
  useEffect(() => {
    const t = setTimeout(() => {
      const list = listRef.current
      const cur = list?.querySelector('.is-current')
      if (!list || !cur) return
      const top = cur.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop - (list.clientHeight - cur.offsetHeight) / 2
      const target = Math.max(0, Math.min(top, list.scrollHeight - list.clientHeight))
      list.scrollTo({ top: target, behavior: 'smooth' })
      // ha a sima görgetés nem futott le (pl. a böngésző épp nem animál), azonnal a helyére
      t2 = setTimeout(() => { if (Math.abs(list.scrollTop - target) > 4) list.scrollTop = target }, 550)
    }, 60)
    let t2
    return () => { clearTimeout(t); clearTimeout(t2) }
  }, [i, vp])
  const topRef = useRef(null)
  // a lenyitott lejátszó kívülre kattintva becsukódik
  useEffect(() => {
    if (!showPlayer) return undefined
    const close = (e) => { if (!topRef.current?.contains(e.target)) setShowPlayer(false) }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [showPlayer])

  if (!cur) return null
  return (
    <FullScreen color={bg} onClose={onClose} compact={compact} className={`cr-stepsrun ${focus ? 'is-focus' : ''} ${compact ? 'is-compact' : ''}`}>
      <button type="button" className="cr-iconbtn cr-stepsrun__size" onClick={() => setCompact((c) => !c)}
        aria-label={compact ? 'Full screen' : 'Compact view – see the lesson plan'} title={compact ? 'Full screen' : 'Compact view – see the lesson plan'}>
        {compact ? <Icon.expand /> : <Icon.compact />}
      </button>
      {/* zene: a felső sávban, kicsiben – az instrukcióké a hely; mellette a fókusz-kapcsoló */}
      <div className="cr-stepsrun__top" ref={topRef}>
        <div className="cr-stepsrun__bar">
          <button type="button" className={`cr-stepsrun__focus ${focus ? 'is-on' : ''}`} aria-pressed={focus} onClick={toggleFocus}
            title={focus ? 'Show all steps sharply' : 'Blur the steps that are not current'}>
            <Icon.eye />{focus ? 'Focus' : 'All'}
          </button>
          {withMusic && <div className="cr-stepsrun__music" role="group" aria-label="Background music">
            <Icon.music />
            {MUSIC_CHANNELS.map((c) => (
              <button key={c.id} type="button" className={music === c.id ? 'is-on' : ''} aria-pressed={music === c.id} onClick={() => pickMusic(c.id)}
                title={music === c.id ? 'Stop the music' : `Play ${c.label} music`}>{c.label}</button>
            ))}
            {music && (
              <button type="button" className={`cr-stepsrun__more ${showPlayer ? 'is-open' : ''}`} aria-expanded={showPlayer} onClick={() => setShowPlayer((x) => !x)}
                title={showPlayer ? 'Hide the player' : 'Show the player (skip tracks, volume)'} aria-label={showPlayer ? 'Hide the player' : 'Show the player'}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5" /></svg>
              </button>
            )}
          </div>}
        </div>
        {withMusic && music && <InlineMusic key={music} channel={music} doc={doc} hidden={!showPlayer} />}
      </div>
      {title && <p className="cr-stepsrun__title">{title}</p>}
      <ol className="cr-directions cr-stepsrun__list" ref={listRef}>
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
          {groups.map((g, k) => <span key={k}><b>{g.name || `Group ${k + 1}`}</b> {g.members.map((s) => pickName(s, doc.students)).join(', ')}</span>)}
        </div>
      )}
      <div className="cr-controls">
        <button className="cr-ctrl" onClick={() => go(i - 1)} disabled={i === 0} aria-label="Previous step"><Icon.back /></button>
        {secs > 0 && <button className="cr-ctrl" onClick={() => c.restart(secs)} aria-label="Restart the timer" title="Restart the timer for this step"><Icon.reset /></button>}
        {secs > 0 && <button className="cr-ctrl cr-ctrl--main" onClick={c.toggle} aria-label={c.running ? 'Pause' : 'Resume'}>{c.running ? <Icon.pause /> : <Icon.play />}</button>}
        {/* időkorrigálás, mint a Timer & musicnál */}
        {secs > 0 && <button className="cr-ctrl cr-ctrl--text cr-stepsrun__add" onClick={() => c.add(60)} title="Add 1 minute">+1 min</button>}
        {secs > 0 && <button className="cr-ctrl cr-ctrl--text cr-stepsrun__add" onClick={() => c.add(300)} title="Add 5 minutes">+5 min</button>}
        <button className={`cr-ctrl ${secs > 0 ? '' : 'cr-ctrl--main'}`} onClick={() => go(i + 1)} disabled={i === steps.length - 1} aria-label="Next step"><Icon.next /></button>
      </div>
      {/* az utolsó lépésnél: tovább a lecke következő vetíthető feladatára */}
      {next && i === steps.length - 1 && (
        <button type="button" className="cr-stepsrun__next" onClick={next.onGo} title="Present the next task's instructions">
          <small>Next task</small><b>{next.title}</b><Icon.next />
        </button>
      )}
    </FullScreen>
  )
}

// ── Toolkit: a kombinált Directions (+ Think–Pair–Share / Think–Group–Share) eszköz ──
// Óratervtől független, az osztályhoz mentett lépéssor (doc.toolSteps). Első megnyitáskor a régi
// Directions-lista (doc.directions) lépései kerülnek bele.
export function DirectionsTool({ doc, update, onClose, onBack }) {
  const [run, setRun] = useState(false)
  const SAMPLE = ['Take out your notebook', 'Open your book at page 50', 'Work in pairs for 10 minutes']
  const old = (doc.directions || []).filter((t) => !SAMPLE.includes(t))
  const item = doc.toolSteps || { steps: old.map((text) => ({ id: uid(), text, min: 0, mode: '' })), stepMusic: null }
  const onChange = (patch) => update((d) => {
    const cur = d.toolSteps || item
    return { ...d, toolSteps: { ...cur, ...(typeof patch === 'function' ? patch(cur) : patch) } }
  })
  if (run && hasSteps(item)) return <StepsRun doc={doc} item={item} title="" onClose={() => setRun(false)} />
  return (
    <Sheet title="Instructions" color={COLOR} icon={<Icon.list />} onClose={onClose} onBack={onBack} className="cr-dirtool">
      <p className="cr-muted cr-dirtool__hint">Steps for any moment of the lesson – independent of the lesson plan. Optional timer and pairs / groups for each step.</p>
      <StepsEditor item={item} onChange={onChange} doc={doc} bare />
      <div className="cr-form__actions">
        <span className="cr-spacer" />
        <button className="cr-btn cr-btn--primary" disabled={!hasSteps(item)} onClick={() => setRun(true)}><Icon.play />Present</button>
      </div>
    </Sheet>
  )
}
