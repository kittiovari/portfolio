import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { Art } from './art.jsx'

// Olvasmánycsomag: szöveg + True/False/Not given (azonnali visszajelzés) + szó–definíció párosítás (keverve) + beszélgetőkérdések.
// Nyomtatható változat; a megoldókulcs külön, csak tanári oldalon.
const TFNG = [['T', 'True'], ['F', 'False'], ['NG', 'Not given']]
const shuffle = (a, seed) => { const x = [...a]; let s = seed; for (let i = x.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1)); [x[i], x[j]] = [x[j], x[i]] } return x }
const seedOf = (id) => [...id].reduce((a, c) => a + c.charCodeAt(0), 7)

export function ReadingView({ versions, start, teacher = false }) {
  const [id, setId] = useState(start || versions[0]?.id)
  const r = versions.find((x) => x.id === id) || versions[0]
  const [tf, setTf] = useState({})
  const [pick, setPick] = useState(null)
  const [match, setMatch] = useState({})
  const [print, setPrint] = useState(null)
  useEffect(() => { setTf({}); setMatch({}); setPick(null) }, [id])
  const defs = useMemo(() => (r ? shuffle(r.vocab.map((v, i) => ({ ...v, i })), seedOf(r.id)) : []), [r])
  if (!r) return null
  const right = Object.entries(match).filter(([w, d]) => Number(w) === d).length
  return (
    <div className="cr-rd">
      <div className="cr-rd__top">
        {versions.length > 1 && (
          <div className="cr-rd__levels" role="group" aria-label="Level">
            {versions.map((v) => <button key={v.id} type="button" className={v.id === r.id ? 'is-on' : ''} onClick={() => setId(v.id)}>{v.level}</button>)}
          </div>
        )}
        <span className="cr-muted">{r.words} words</span>
        <span className="cr-spacer" />
        <button type="button" className="cr-rd__print" onClick={() => setPrint('student')}><Art name="pdf" className="cr-art" />Print</button>
        {teacher && <button type="button" className="cr-rd__print" onClick={() => setPrint('key')}><Art name="file" className="cr-art" />Answer key</button>}
      </div>
      <article className="cr-rd__text">
        <h3>{r.title}</h3>
        {r.text.split(/\n+|(?<=[.!?])\s{2,}/).map((p, i) => <p key={i}>{p}</p>)}
      </article>
      <section className="cr-rd__task">
        <h4><i>1</i>True, false or not given?</h4>
        <ol className="cr-rd__tf">
          {r.tf.map((t, i) => {
            const a = tf[i]
            return (
              <li key={i} className={a ? (a === t.a ? 'is-ok' : 'is-bad') : ''}>
                <span>{t.s}</span>
                <div>{TFNG.map(([k, l]) => <button key={k} type="button" className={a === k ? 'is-on' : ''} onClick={() => setTf((x) => ({ ...x, [i]: k }))} disabled={!!a && a === t.a}>{l}</button>)}</div>
                {a && <small>{a === t.a ? 'Yes! ✓' : 'Not quite – read that part again.'}</small>}
              </li>
            )
          })}
        </ol>
      </section>
      <section className="cr-rd__task">
        <h4><i>2</i>Match the words and the meanings <small>{right} / {r.vocab.length}</small></h4>
        <p className="cr-muted">Tap a word, then its meaning.</p>
        <div className="cr-rd__match">
          <div>{r.vocab.map((v, i) => <button key={i} type="button" className={`${pick === i ? 'is-pick' : ''}${match[i] === i ? ' is-ok' : match[i] != null ? ' is-bad' : ''}`} onClick={() => setPick(i)}>{v.w}</button>)}</div>
          <div>{defs.map((d) => {
            const used = Object.entries(match).find(([w, x]) => x === d.i && Number(w) === d.i)
            return <button key={d.i} type="button" className={used ? 'is-ok' : ''} disabled={!!used || pick == null} onClick={() => { setMatch((m) => ({ ...m, [pick]: d.i })); setPick(null) }}>{d.d}</button>
          })}</div>
        </div>
      </section>
      <section className="cr-rd__task">
        <h4><i>3</i>Let’s talk</h4>
        <ul className="cr-rd__disc">{r.discuss.map((q, i) => <li key={i}>{q}</li>)}</ul>
      </section>
      {teacher && <p className="cr-tnote">Use: {r.use}{r.sources ? ` · Sources: ${r.sources}` : ''}</p>}
      {print && <ReadingPrint r={r} keyOnly={print === 'key'} onClose={() => setPrint(null)} />}
    </div>
  )
}

export function ReadingPrint({ r, keyOnly = false, onClose }) {
  useEffect(() => {
    const st = document.createElement('style'); st.textContent = '@page { size: A4 portrait; margin: 0; }'
    document.head.appendChild(st); return () => st.remove()
  }, [])
  const defs = shuffle(r.vocab.map((v, i) => ({ ...v, i })), seedOf(r.id))
  const L = 'abcdefghijklmnop'
  return createPortal(
    <div className="cr-lprint">
      <div className="cr-lprint__bar">
        <button className="is-go" onClick={() => window.print()}>Print / Save as PDF</button>
        <button onClick={onClose}>Back</button>
        <span>{keyOnly ? 'Answer key – teacher only' : 'A4 portrait · text + tasks'}</span>
      </div>
      <div className="cr-lprint__pages">
        {keyOnly ? (
          <section className="bp-page rp-page">
            <h1>{r.title} · {r.level} · Answer key</h1>
            <h2>1 True / False / Not given</h2>
            <ol>{r.tf.map((t, i) => <li key={i}>{t.a === 'NG' ? 'Not given' : t.a === 'T' ? 'True' : 'False'} <small>– {t.s}</small></li>)}</ol>
            <h2>2 Vocabulary</h2>
            <ol>{r.vocab.map((v, i) => <li key={i}>{v.w} – {L[defs.findIndex((d) => d.i === i)]}</li>)}</ol>
          </section>
        ) : (
          <>
            <section className="bp-page rp-page">
              <p className="rp-name">Name: ______________________ Class: ______ Date: ________</p>
              <h1>{r.title}</h1>
              {r.text.split(/\n+/).map((p, i) => <p key={i} className="rp-text">{p}</p>)}
            </section>
            <section className="bp-page rp-page">
              <h2>1 True (T), false (F) or not given (NG)?</h2>
              <ol className="rp-tf">{r.tf.map((t, i) => <li key={i}><span>{t.s}</span><b>T · F · NG</b></li>)}</ol>
              <h2>2 Match the words (1–{r.vocab.length}) and the meanings (a–{L[r.vocab.length - 1]}).</h2>
              <div className="rp-match"><ol>{r.vocab.map((v, i) => <li key={i}>{v.w} ___</li>)}</ol><ol type="a">{defs.map((d) => <li key={d.i}>{d.d}</li>)}</ol></div>
              <h2>3 Discussion</h2>
              <ul>{r.discuss.map((q, i) => <li key={i}>{q}</li>)}</ul>
            </section>
          </>
        )}
      </div>
    </div>,
    document.body,
  )
}
