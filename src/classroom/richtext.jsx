import { useState } from 'react'

/*
  Egyszerű szövegformázás a feladatleírásokhoz (a szöveg sima szövegként tárolódik):
    **félkövér**   *dőlt*   - felsorolás   1. számozott lista   + a linkek kattinthatók
  RichText: megjelenítés (tanár, idővonal, diákoldal)   FormatBar: gombok a szövegmező fölé
  EnglishCheck: angol nyelvi javaslatok (LanguageTool) – csak a gomb megnyomásakor küldi el a szöveget.
*/

const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, '') } catch { return u } }

// soron belüli: link, **félkövér**, *dőlt* / _dőlt_
function inline(text, keyBase = '') {
  const out = []
  const re = /(https?:\/\/[^\s)]+)|\*\*([^*\n]+?)\*\*|(?<![*\w])\*([^*\n]+?)\*(?!\*)|(?<![\w_])_([^_\n]+?)_(?![\w_])/g
  let last = 0
  let m
  let k = 0
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const key = `${keyBase}-${k++}`
    if (m[1]) out.push(<a key={key} href={m[1]} target="_blank" rel="noopener noreferrer">{hostOf(m[1])}</a>)
    else if (m[2]) out.push(<b key={key}>{inline(m[2], key)}</b>)
    else out.push(<i key={key}>{inline(m[3] || m[4], key)}</i>)
    last = re.lastIndex
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

const BULLET = /^\s*[-•*]\s+(.*)$/
const NUMBER = /^\s*(\d{1,2})[.)]\s+(.*)$/

export function RichText({ text, className = '' }) {
  const lines = String(text || '').replace(/\r\n/g, '\n').split('\n')
  const blocks = []
  for (const line of lines) {
    const b = line.match(BULLET)
    const n = !b && line.match(NUMBER)
    const kind = b ? 'ul' : n ? 'ol' : 'p'
    const content = b ? b[1] : n ? n[2] : line
    const lastB = blocks[blocks.length - 1]
    if (kind !== 'p' && lastB?.kind === kind) lastB.items.push(content)
    else if (kind !== 'p') blocks.push({ kind, items: [content], start: n ? Number(n[1]) : 1 })
    else if (lastB?.kind === 'p' && line.trim()) lastB.items.push(line)
    else if (line.trim()) blocks.push({ kind: 'p', items: [line] })
  }
  return (
    <div className={`cr-rich ${className}`}>
      {blocks.map((bl, i) => (bl.kind === 'p' ? (
        <p key={i}>{bl.items.map((l, j) => <span key={j}>{j > 0 && <br />}{inline(l, `${i}-${j}`)}</span>)}</p>
      ) : bl.kind === 'ul' ? (
        <ul key={i}>{bl.items.map((l, j) => <li key={j}>{inline(l, `${i}-${j}`)}</li>)}</ul>
      ) : (
        <ol key={i} start={bl.start}>{bl.items.map((l, j) => <li key={j}>{inline(l, `${i}-${j}`)}</li>)}</ol>
      )))}
    </div>
  )
}

// A jelölések nélküli szöveg (pl. E-Kréta)
export const plainText = (text) => String(text || '')
  .replace(/\*\*([^*\n]+?)\*\*/g, '$1').replace(/(?<![*\w])\*([^*\n]+?)\*(?!\*)/g, '$1').replace(/(?<![\w_])_([^_\n]+?)_(?![\w_])/g, '$1')
  .replace(/^\s*[*•]\s+/gm, '- ')

// ── Formázógombok egy textarea fölé ──
// taRef: a textarea refje; onChange(újSzöveg)
export function FormatBar({ taRef, value, onChange, children, ref }) {
  const apply = (fn) => {
    const ta = taRef.current
    if (!ta) return
    const s = ta.selectionStart ?? value.length
    const e = ta.selectionEnd ?? value.length
    const { text, selStart, selEnd } = fn(value, s, e)
    onChange(text)
    requestAnimationFrame(() => { ta.focus(); ta.setSelectionRange(selStart, selEnd) })
  }
  const wrap = (mark) => apply((v, s, e) => {
    const sel = v.slice(s, e) || 'text'
    const already = v.slice(s - mark.length, s) === mark && v.slice(e, e + mark.length) === mark
    if (already) return { text: v.slice(0, s - mark.length) + sel + v.slice(e + mark.length), selStart: s - mark.length, selEnd: s - mark.length + sel.length }
    return { text: v.slice(0, s) + mark + sel + mark + v.slice(e), selStart: s + mark.length, selEnd: s + mark.length + sel.length }
  })
  const list = (numbered) => apply((v, s, e) => {
    const from = v.lastIndexOf('\n', s - 1) + 1
    const toNl = v.indexOf('\n', e)
    const to = toNl < 0 ? v.length : toNl
    const lines = v.slice(from, to).split('\n')
    const isOn = lines.every((l) => (numbered ? NUMBER : BULLET).test(l))
    const next = lines.map((l, i) => {
      const bare = l.replace(BULLET, '$1').replace(NUMBER, '$2')
      return isOn ? bare : numbered ? `${i + 1}. ${bare}` : `- ${bare}`
    }).join('\n')
    return { text: v.slice(0, from) + next + v.slice(to), selStart: from, selEnd: from + next.length }
  })
  return (
    <div className="cr-fmt" ref={ref} role="toolbar" aria-label="Text formatting">
      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => wrap('**')} title="Bold (Ctrl+B)" aria-label="Bold"><b>B</b></button>
      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => wrap('*')} title="Italic (Ctrl+I)" aria-label="Italic"><i>I</i></button>
      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => list(false)} title="Bullet list" aria-label="Bullet list">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="7" r="1.6" /><circle cx="5" cy="12" r="1.6" /><circle cx="5" cy="17" r="1.6" /><path d="M9.5 7H20M9.5 12H20M9.5 17H20" /></svg>
      </button>
      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => list(true)} title="Numbered list" aria-label="Numbered list">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5l1.5-1V10M3.8 10h3.2M4 14.6c.4-.8 2.8-1 2.8.6 0 1.2-2.8 2.2-2.8 3.8h3M9.5 7H20M9.5 12H20M9.5 17H20" /></svg>
      </button>
      {children}
    </div>
  )
}
// Ctrl+B / Ctrl+I a textarea-ban
export function fmtKeys(e, bar) {
  if (!(e.ctrlKey || e.metaKey)) return
  const k = e.key.toLowerCase()
  if (k === 'b' || k === 'i') { e.preventDefault(); bar.current?.querySelector(`[aria-label="${k === 'b' ? 'Bold' : 'Italic'}"]`)?.click() }
}

// ── Angol nyelvi javaslatok (LanguageTool nyilvános API, brit angol) ──
export function EnglishCheck({ value, onChange, lang = 'en-GB' }) {
  const [state, setState] = useState(null) // null | 'busy' | { matches, text } | { error }
  const check = async () => {
    if (!value.trim()) return
    setState('busy')
    try {
      const body = new URLSearchParams({ text: value, language: lang, level: 'picky' })
      const res = await fetch('https://api.languagetool.org/v2/check', { method: 'POST', body })
      if (res.status === 429) throw new Error('busy')
      if (!res.ok) throw new Error('fail')
      const data = await res.json()
      setState({ text: value, matches: (data.matches || []).filter((m) => m.replacements?.length || m.message) })
    } catch (e) {
      setState({ error: e.message === 'busy' ? 'Too many checks in a short time – try again in a minute.' : 'The English check is not available right now.' })
    }
  }
  const stale = state && typeof state === 'object' && state.text !== undefined && state.text !== value
  const applyOne = (m, rep) => {
    if (state.text !== value) return
    const next = value.slice(0, m.offset) + rep + value.slice(m.offset + m.length)
    const delta = rep.length - m.length
    onChange(next)
    setState({ text: next, matches: state.matches.filter((x) => x !== m).map((x) => (x.offset > m.offset ? { ...x, offset: x.offset + delta } : x)) })
  }
  const dismiss = (m) => setState({ ...state, matches: state.matches.filter((x) => x !== m) })
  return (
    <>
      <button type="button" className="cr-fmt__check" onMouseDown={(e) => e.preventDefault()} onClick={check} disabled={state === 'busy'} title="Suggest English corrections (spelling, grammar, style)">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18l4.5-12h1L14 18M5.6 14h6.8M14.5 13.5l2.5 2.5 4.5-5.5" /></svg>
        {state === 'busy' ? 'Checking…' : 'Check English'}
      </button>
      {state && state !== 'busy' && (
        <div className="cr-langcheck" role="status">
          {state.error ? <p className="cr-langcheck__msg">{state.error}</p>
            : stale ? <p className="cr-langcheck__msg">The text changed – run the check again.</p>
              : state.matches.length === 0 ? <p className="cr-langcheck__msg cr-langcheck__msg--ok">No suggestions – looks good.</p>
                : (
                  <ul>
                    {state.matches.slice(0, 12).map((m, i) => {
                      const bad = value.slice(m.offset, m.offset + m.length)
                      return (
                        <li key={`${m.offset}-${i}`}>
                          <span className="cr-langcheck__bad">{bad || '…'}</span>
                          <span className="cr-langcheck__why">{m.shortMessage || m.message}</span>
                          <span className="cr-langcheck__fix">
                            {m.replacements.slice(0, 3).map((r) => (
                              <button key={r.value} type="button" onClick={() => applyOne(m, r.value)}>{r.value || '(remove)'}</button>
                            ))}
                            <button type="button" className="cr-langcheck__skip" onClick={() => dismiss(m)} aria-label="Ignore">Ignore</button>
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                )}
          <button type="button" className="cr-langcheck__close" onClick={() => setState(null)} aria-label="Close suggestions">×</button>
        </div>
      )}
    </>
  )
}
