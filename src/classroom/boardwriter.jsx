import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Sheet, FullScreen, Icon, play } from './ui.jsx'
import { useCountdown } from './tools.jsx'

/*
  Táblaíró: bármilyen szöveg nagyban, teljes képernyőn kivetítve – opcionális visszaszámlálóval.
  A betűméret automatikusan akkorára nő, amekkora még kifér. Az utóbbi szövegek a dokumentumban maradnak (újrahasználhatók).
*/

export const BOARD_COLOR = '#2B3A55'
const RECENT_MAX = 8
const PRESETS = [1, 2, 3, 5, 10, 15]
const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

// a szöveget akkorára méretezi, amekkora még kifér a dobozba (bináris kereséssel)
function useFitText(text, deps = []) {
  const box = useRef(null)
  const inner = useRef(null)
  const [size, setSize] = useState(64)
  const fit = useCallback(() => {
    const b = box.current, el = inner.current
    if (!b || !el) return
    let lo = 16, hi = 420
    for (let i = 0; i < 16; i++) {
      const mid = (lo + hi) / 2
      el.style.fontSize = `${mid}px`
      if (el.scrollWidth <= b.clientWidth && el.scrollHeight <= b.clientHeight) lo = mid
      else hi = mid
    }
    el.style.fontSize = `${lo}px`
    setSize(lo)
  }, [])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(fit, [text, fit, ...deps])
  useEffect(() => {
    const ro = new ResizeObserver(fit)
    if (box.current) ro.observe(box.current)
    document.fonts?.ready?.then(fit)
    return () => ro.disconnect()
  }, [fit])
  return { box, inner, size }
}

function Projection({ text, seconds, onEdit, onClose }) {
  const [over, setOver] = useState(false)
  const timer = useCountdown(seconds || 0, () => { setOver(true); play('alarm') })
  const hasTimer = seconds > 0
  const { box, inner } = useFitText(text, [hasTimer, over])

  useEffect(() => {
    try { document.documentElement.requestFullscreen?.().catch(() => {}) } catch { /* nem támogatott */ }
    return () => { try { if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}) } catch { /* nem támogatott */ } }
  }, [])
  useEffect(() => {
    if (!hasTimer) return undefined
    const onKey = (e) => {
      if (e.target.closest?.('input, textarea')) return
      if (e.code === 'Space') { e.preventDefault(); timer.toggle() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [hasTimer, timer])

  const pct = hasTimer ? Math.max(0, timer.left / seconds) : 0
  const low = hasTimer && timer.left <= 10 && timer.left > 0
  return (
    <FullScreen color={BOARD_COLOR} onClose={onClose} className={`cr-bw ${over ? 'is-over' : ''}`}>
      <div className="cr-bw__stage">
        <div className="cr-bw__box" ref={box}>
          <div className="cr-bw__text" ref={inner}>{text}</div>
        </div>
        {hasTimer && (
          <div className={`cr-bw__timer ${low ? 'is-low' : ''} ${over ? 'is-over' : ''}`}>
            <div className="cr-bw__bar"><i style={{ transform: `scaleX(${pct})` }} /></div>
            <div className="cr-bw__trow">
              <b className="cr-bw__clock" aria-live="polite">{over ? 'Time’s up!' : fmt(timer.left)}</b>
              <span className="cr-bw__tbtns">
                {!over && <button type="button" className="cr-bw__tbtn" onClick={timer.toggle} aria-label={timer.running ? 'Pause' : 'Start'} title={timer.running ? 'Pause (space)' : 'Start (space)'}>{timer.running ? <Icon.pause /> : <Icon.play />}</button>}
                <button type="button" className="cr-bw__tbtn" onClick={() => { setOver(false); timer.add(60) }} title="One more minute">+1 min</button>
                <button type="button" className="cr-bw__tbtn" onClick={() => { setOver(false); timer.restart(seconds) }} aria-label="Start again" title="Start again"><Icon.reset /></button>
              </span>
            </div>
          </div>
        )}
      </div>
      <button type="button" className="cr-bw__edit" onClick={onEdit}><Icon.pencil />Edit text</button>
    </FullScreen>
  )
}

export function BoardWriter({ doc, update, onClose, onBack }) {
  const recent = doc.boardTexts || []
  const [text, setText] = useState(recent[0]?.text || '')
  const [timerOn, setTimerOn] = useState(false)
  const [mins, setMins] = useState(recent[0]?.secs ? Math.round(recent[0].secs / 60) || 3 : 3)
  const [showing, setShowing] = useState(false)
  const secs = timerOn ? Math.max(5, Math.round(mins * 60)) : 0

  const show = () => {
    const t = text.trim()
    if (!t) return
    update((d) => {
      const list = [{ text: t, secs }, ...(d.boardTexts || []).filter((x) => x.text !== t)].slice(0, RECENT_MAX)
      return { ...d, boardTexts: list }
    })
    setShowing(true)
  }
  const forget = (t) => update((d) => ({ ...d, boardTexts: (d.boardTexts || []).filter((x) => x.text !== t) }))

  if (showing) return <Projection text={text.trim()} seconds={secs} onEdit={() => setShowing(false)} onClose={onClose} />

  return (
    <Sheet title="Board" color={BOARD_COLOR} icon={<Icon.board />} onClose={onClose} onBack={onBack} className="cr-bwset">
      <label className="cr-field">
        <span>What should be on the board?</span>
        <textarea className="cr-bwset__ta" rows={5} autoFocus value={text} onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); show() } }}
          placeholder={'e.g. Open your books at page 42\nor: Homework: Workbook p. 18, ex. 3–5'} />
        <small className="cr-muted">New lines stay new lines. The text grows as big as the screen allows.</small>
      </label>

      <div className="cr-bwset__timer">
        <label className="cr-bwset__switch">
          <input type="checkbox" checked={timerOn} onChange={(e) => setTimerOn(e.target.checked)} />
          <span>Add a timer</span>
        </label>
        {timerOn && (
          <div className="cr-bwset__mins">
            {PRESETS.map((m) => (
              <button key={m} type="button" className={`cr-chip ${mins === m ? 'is-on' : ''}`} onClick={() => setMins(m)}>{m} min</button>
            ))}
            <label className="cr-bwset__custom">
              <input type="number" min="0.5" max="90" step="0.5" value={mins} onChange={(e) => setMins(Math.max(0.5, Math.min(90, Number(e.target.value) || 1)))} aria-label="Minutes" />
              <span>min</span>
            </label>
          </div>
        )}
      </div>

      <div className="cr-bwset__go">
        <button type="button" className="cr-btn cr-btn--primary" disabled={!text.trim()} onClick={show}>
          <Icon.expand />Show on the board{timerOn ? ` · ${fmt(secs)}` : ''}
        </button>
        <small className="cr-muted">Ctrl + Enter · Esc closes · Space pauses the timer</small>
      </div>

      {recent.length > 0 && (
        <div className="cr-bwset__recent">
          <b>Recent</b>
          <ul>
            {recent.map((r) => (
              <li key={r.text}>
                <button type="button" className="cr-bwset__pick" onClick={() => { setText(r.text); if (r.secs) { setTimerOn(true); setMins(Math.round(r.secs / 30) / 2) } else setTimerOn(false) }} title="Use this text">
                  <span>{r.text}</span>{r.secs ? <em>{fmt(r.secs)}</em> : null}
                </button>
                <button type="button" className="cr-iconbtn cr-iconbtn--sm" onClick={() => forget(r.text)} aria-label="Remove from recent" title="Remove"><Icon.close /></button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Sheet>
  )
}
