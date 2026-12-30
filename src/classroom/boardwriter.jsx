import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { FullScreen, Icon, play } from './ui.jsx'
import { useCountdown } from './tools.jsx'
import { getPlan, newItem, lessonLabel, ROLE_LABELS, withSkeleton } from './model.js'
import { PenLayer } from './pen.jsx'

/*
  Táblaíró: azonnal teljes képernyő, ahová közvetlenül írni lehet. A betűméret gépelés közben
  akkorára nő / zsugorodik, amekkora még kifér. Opcionális visszaszámláló az eszközsávból.
*/

export const BOARD_COLOR = '#2B3A55'
const PRESETS = [1, 2, 3, 5, 10, 15]
const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

// a szöveget akkorára méretezi, amekkora még kifér a dobozba (bináris kereséssel)
function useFit() {
  const box = useRef(null)
  const inner = useRef(null)
  const fit = useCallback(() => {
    const b = box.current, el = inner.current
    if (!b || !el) return
    let lo = 16, hi = 360
    for (let i = 0; i < 16; i++) {
      const mid = (lo + hi) / 2
      el.style.fontSize = `${mid}px`
      if (el.scrollWidth <= b.clientWidth && el.scrollHeight <= b.clientHeight) lo = mid
      else hi = mid
    }
    el.style.fontSize = `${Math.floor(lo)}px`
  }, [])
  useEffect(() => {
    const ro = new ResizeObserver(fit)
    if (box.current) ro.observe(box.current)
    document.fonts?.ready?.then(fit)
    return () => ro.disconnect()
  }, [fit])
  return { box, inner, fit }
}

function Timer({ seconds, onRemove }) {
  const [over, setOver] = useState(false)
  const timer = useCountdown(seconds, () => { setOver(true); play('alarm') })
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('[contenteditable], input, textarea')) return
      if (e.code === 'Space') { e.preventDefault(); timer.toggle() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [timer])
  const pct = Math.max(0, timer.left / seconds)
  const low = timer.left <= 10 && timer.left > 0
  return (
    <div className={`cr-bw__timer ${low ? 'is-low' : ''} ${over ? 'is-over' : ''}`}>
      <div className="cr-bw__bar"><i style={{ transform: `scaleX(${pct})` }} /></div>
      <div className="cr-bw__trow">
        <b className="cr-bw__clock" aria-live="polite">{over ? 'Time’s up!' : fmt(timer.left)}</b>
        <span className="cr-bw__tbtns">
          {!over && <button type="button" className="cr-bw__tbtn" onClick={timer.toggle} aria-label={timer.running ? 'Pause' : 'Start'} title={timer.running ? 'Pause' : 'Start'}>{timer.running ? <Icon.pause /> : <Icon.play />}</button>}
          <button type="button" className="cr-bw__tbtn" onClick={() => { setOver(false); timer.add(60) }} title="One more minute">+1 min</button>
          <button type="button" className="cr-bw__tbtn" onClick={() => { setOver(false); timer.restart(seconds) }} aria-label="Start again" title="Start again"><Icon.reset /></button>
          <button type="button" className="cr-bw__tbtn" onClick={onRemove} aria-label="Remove the timer" title="Remove the timer"><Icon.close /></button>
        </span>
      </div>
    </div>
  )
}

const titleOf = (it, i) => (it.aim || '').trim() || ROLE_LABELS[it.role] || `Task ${i + 1}`
const firstLine = (t) => t.split('\n').map((x) => x.trim()).find(Boolean)?.slice(0, 60) || 'Board'

// a felírt szöveg (és az időzítő) mentése az óratervbe: egy feladathoz kapcsolva, vagy önálló lépésként
function SaveMenu({ doc, lessonKey, itemId, onSave }) {
  // ugyanazok a lépések, mint az idővonalon (a fix vázzal együtt), a házi-visszakérdezés / szorgalmi nélkül
  const items = withSkeleton(getPlan(doc, lessonKey)).items.filter((it) => !it.moved && it.role !== 'extra' && it.role !== 'hwreview')
  return (
    <div className="cr-bw__menu cr-bw__save" role="menu">
      <b className="cr-bw__mh">Save to {lessonLabel(lessonKey, undefined, doc)}</b>
      {itemId && items.some((it) => it.id === itemId) && (
        <button type="button" role="menuitem" className="cr-bw__opt is-main" onClick={() => onSave({ to: itemId })}>
          <Icon.check />Update “{titleOf(items.find((it) => it.id === itemId), items.findIndex((it) => it.id === itemId))}”
        </button>
      )}
      <button type="button" role="menuitem" className="cr-bw__opt" onClick={() => onSave({ own: true })}><Icon.plus />As its own step</button>
      {items.length > 0 && <small className="cr-bw__msub">or attach to a task:</small>}
      <div className="cr-bw__opts">
        {items.map((it, i) => it.id !== itemId && (
          <button key={it.id} type="button" role="menuitem" className="cr-bw__opt" onClick={() => onSave({ to: it.id })}>
            <span className="cr-bw__no">{i + 1}</span><span className="cr-bw__ot">{titleOf(it, i)}</span>{it.board?.text && <em title="Already has board text – it will be replaced">replaces</em>}
          </button>
        ))}
      </div>
    </div>
  )
}

export function BoardWriter({ onClose, doc = null, update = null, lessonKey = null, init = null, itemId = null }) {
  const { box, inner, fit } = useFit()
  const [empty, setEmpty] = useState(true)
  const [timer, setTimer] = useState(init?.secs ? { secs: init.secs, n: Date.now() } : null) // { secs, n }
  const [menu, setMenu] = useState(false) // false | 'timer' | 'save'
  const [saved, setSaved] = useState('')
  const canSave = Boolean(doc && update && lessonKey)
  const [custom, setCustom] = useState(4)

  useEffect(() => {
    try { document.documentElement.requestFullscreen?.().catch(() => {}) } catch { /* nem támogatott */ }
    if (init?.text && inner.current) { inner.current.innerText = init.text; setEmpty(false); fit() }
    inner.current?.focus()
    return () => { try { if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}) } catch { /* nem támogatott */ } }
  }, [inner])
  // az időzítő megjelenése / eltűnése után újraméretezés
  useLayoutEffect(fit, [timer, fit])

  const onInput = () => { setEmpty(!(inner.current?.innerText || '').trim()); fit() }
  // beillesztés csak sima szövegként
  const onPaste = (e) => {
    e.preventDefault()
    document.execCommand('insertText', false, e.clipboardData.getData('text/plain'))
  }
  const start = (mins) => { setTimer({ secs: Math.max(5, Math.round(mins * 60)), n: Date.now() }); setMenu(false); inner.current?.blur() }
  const save = ({ to = null, own = false }) => {
    const text = (inner.current?.innerText || '').replace(/\n{3,}/g, '\n\n').trim()
    if (!text) return
    const board = { text: text.slice(0, 2000), ...(timer ? { secs: timer.secs } : {}) }
    let name = ''
    update((d) => {
      const cur = getPlan(d, lessonKey)
      let items
      if (own) {
        name = firstLine(text)
        items = [...cur.items, { ...newItem(), aim: name, minutes: timer ? Math.max(1, Math.ceil(timer.secs / 60)) : 3, board }]
      } else {
        // a fix váz lépései (pl. Warmer) csak így kerülnek tényleg a tervbe
        items = withSkeleton(cur).items.map((it, i) => { if (it.id !== to) return it; name = titleOf(it, i); return { ...it, board } })
      }
      return { ...d, plans: { ...(d.plans || {}), [lessonKey]: { ...cur, items } } }
    })
    setMenu(false)
    setSaved(own ? 'Saved as a new step in the lesson plan' : `Saved to “${name || 'the task'}”`)
    setTimeout(() => setSaved(''), 2600)
  }
  const clear = () => { if (inner.current) inner.current.innerText = ''; setEmpty(true); fit(); inner.current?.focus() }

  return (
    <FullScreen color={BOARD_COLOR} onClose={onClose} className="cr-bw">
      <div className="cr-bw__stage">
        <div className="cr-bw__box" ref={box} onClick={() => inner.current?.focus()}>
          <div ref={inner} className={`cr-bw__text ${empty ? 'is-empty' : ''}`} contentEditable="plaintext-only" suppressContentEditableWarning
            role="textbox" aria-multiline="true" aria-label="Board text" spellCheck={false} data-placeholder="Type here…"
            onInput={onInput} onPaste={onPaste} onClick={(e) => e.stopPropagation()} />
        </div>
        {timer && <Timer key={timer.n} seconds={timer.secs} onRemove={() => setTimer(null)} />}
      </div>
      <PenLayer />

      <div className="cr-bw__tools">
        <span className="cr-bw__menuwrap">
          <button type="button" className={`cr-bw__tool ${menu === 'timer' ? 'is-open' : ''}`} onClick={() => setMenu((m) => (m === 'timer' ? false : 'timer'))} aria-expanded={menu === 'timer'}><Icon.timer />{timer ? 'New timer' : 'Timer'}</button>
          {menu === 'timer' && (
            <div className="cr-bw__menu" role="menu">
              {PRESETS.map((m) => <button key={m} type="button" role="menuitem" className="cr-bw__chip" onClick={() => start(m)}>{m} min</button>)}
              <form className="cr-bw__custom" onSubmit={(e) => { e.preventDefault(); start(custom) }}>
                <input type="number" min="0.5" max="90" step="0.5" value={custom} onChange={(e) => setCustom(Math.max(0.5, Math.min(90, Number(e.target.value) || 1)))} aria-label="Minutes" />
                <span>min</span>
                <button type="submit" className="cr-bw__chip is-go">Start</button>
              </form>
            </div>
          )}
        </span>
        <button type="button" className="cr-bw__tool" onClick={clear} disabled={empty}><Icon.trash />Clear</button>
        {canSave && (
          <span className="cr-bw__menuwrap">
            <button type="button" className={`cr-bw__tool ${menu === 'save' ? 'is-open' : ''}`} disabled={empty} onClick={() => setMenu((m) => (m === 'save' ? false : 'save'))} aria-expanded={menu === 'save'}
              title="Save this text (and the timer) to the lesson plan"><Icon.download />Save to lesson plan</button>
            {menu === 'save' && <SaveMenu doc={doc} lessonKey={lessonKey} itemId={itemId} onSave={save} />}
          </span>
        )}
        {saved && <span className="cr-bw__saved" role="status"><Icon.check />{saved}</span>}
      </div>
    </FullScreen>
  )
}
