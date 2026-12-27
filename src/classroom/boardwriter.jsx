import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { FullScreen, Icon, play } from './ui.jsx'
import { useCountdown } from './tools.jsx'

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

export function BoardWriter({ onClose }) {
  const { box, inner, fit } = useFit()
  const [empty, setEmpty] = useState(true)
  const [timer, setTimer] = useState(null) // { secs, n }
  const [menu, setMenu] = useState(false)
  const [custom, setCustom] = useState(4)

  useEffect(() => {
    try { document.documentElement.requestFullscreen?.().catch(() => {}) } catch { /* nem támogatott */ }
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

      <div className="cr-bw__tools">
        <span className="cr-bw__menuwrap">
          <button type="button" className={`cr-bw__tool ${menu ? 'is-open' : ''}`} onClick={() => setMenu((m) => !m)} aria-expanded={menu}><Icon.timer />{timer ? 'New timer' : 'Timer'}</button>
          {menu && (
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
      </div>
    </FullScreen>
  )
}
