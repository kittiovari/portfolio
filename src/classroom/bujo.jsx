import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Art } from './art.jsx'
import { Hu } from './selftest.jsx'

// Angolórás bullet journal: a diák füzete papíron marad – itt csak jelmagyarázat, lépések, ötletek, emlékeztető és nyomtatható sablonok.
export const TEMPLATES = [
  ['index', 'Index'], ['key', 'Key'], ['future', 'Future log (6 months)'], ['month', 'Monthly page'], ['week', 'Weekly page'],
  ['words', 'New words'], ['mistakes', 'My mistake log'], ['quizlet', 'Quizlet habit tracker'], ['phrasal', 'Phrasal verb tracker'], ['pomodoro', 'Pomodoro log'],
]

export function BujoView({ items, teacher = false }) {
  const [print, setPrint] = useState(null)
  const sec = (k) => items.filter((x) => x.sec === k).sort((a, b) => a.order - b.order)
  const key = sec('key'), setup = sec('setup'), col = sec('collection'), prompts = sec('unit prompt'), weekly = sec('weekly reflection')
  return (
    <div className="cr-bujo">
      <p className="cr-bujo__intro">Your bullet journal is a paper notebook. Here you find the symbols, the first pages, ideas for collections and printable pages. Keep it simple – it’s not about decoration!</p>
      {prompts.length > 0 && (
        <section className="cr-bujo__card is-prompt">
          <h4><Art name="reflection" className="cr-art" />This unit in your BuJo</h4>
          {prompts.map((p) => <div key={p.unit} className="cr-bujo__prompt"><b>Unit {p.unit} · {p.title}</b><p>{p.text} <Hu text={p.hu} /></p>{teacher && p.note && <small className="cr-tnote">{p.note}</small>}</div>)}
        </section>
      )}
      {key.length > 0 && (
        <section className="cr-bujo__card">
          <h4>Key – the symbols</h4>
          <ul className="cr-bujo__key">{key.map((k) => <li key={k.order}><b>{k.title}</b><span>{k.text}</span><Hu text={k.hu} /></li>)}</ul>
        </section>
      )}
      {setup.length > 0 && (
        <section className="cr-bujo__card">
          <h4>Set up your notebook</h4>
          <ol className="cr-bujo__steps">{setup.map((k) => <li key={k.order}><b>{k.title}</b><span>{k.text} <Hu text={k.hu} /></span></li>)}</ol>
        </section>
      )}
      {weekly.length > 0 && (
        <section className="cr-bujo__card is-week">
          <h4>Friday check · 5 minutes</h4>
          <ul className="cr-bujo__q">{weekly.map((k) => <li key={k.order}>{k.title}</li>)}</ul>
        </section>
      )}
      {col.length > 0 && (
        <section className="cr-bujo__card">
          <h4>Collections for English</h4>
          <div className="cr-bujo__cols">{col.map((k) => <div key={k.order}><b>{k.title}</b><span>{k.text}</span><Hu text={k.hu} /></div>)}</div>
        </section>
      )}
      {key.length > 0 && (
        <section className="cr-bujo__card">
          <h4>Printable pages</h4>
          <p className="cr-muted">Print a page, or save it as a PDF and glue it in.</p>
          <div className="cr-bujo__tpls">{TEMPLATES.map(([id, label]) => <button key={id} type="button" onClick={() => setPrint(id)}><Art name="pdf" className="cr-art" />{label}</button>)}</div>
        </section>
      )}
      {print && <BujoPrint tpl={print} keyItems={key} onClose={() => setPrint(null)} />}
    </div>
  )
}

// ── nyomtatható sablonoldalak (A4 álló) ──
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const lines = (n, cls = '') => Array.from({ length: n }, (_, i) => <div key={i} className={`bp-line ${cls}`} />)
function Page({ tpl, keyItems }) {
  const now = new Date()
  const T = {
    index: () => <><h1>Index</h1><div className="bp-cols2"><b>Topic</b><b>Pages</b></div>{lines(26, 'is-two')}</>,
    key: () => <><h1>Key</h1><ul className="bp-key">{keyItems.map((k) => <li key={k.order}><b>{k.title}</b>{k.text}</li>)}</ul><h2>My own symbols</h2>{lines(6)}</>,
    future: () => <><h1>Future log</h1><div className="bp-grid6">{Array.from({ length: 6 }, (_, i) => <div key={i}><b>{MONTHS[(now.getMonth() + i) % 12]}</b></div>)}</div></>,
    month: () => <><h1>Month: ____________</h1><div className="bp-month"><div>{Array.from({ length: 31 }, (_, i) => <div key={i} className="bp-day"><b>{i + 1}</b></div>)}</div><div><h2>Tasks this month</h2>{lines(28)}</div></div></>,
    week: () => <><h1>Week: ____________</h1><div className="bp-week">{['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Weekend'].map((d) => <div key={d}><b>{d}</b></div>)}<div className="is-fri"><b>Friday check</b><small>What did I do well? · One small goal for next week</small></div></div></>,
    words: () => <><h1>New words</h1><div className="bp-cols3"><b>Word</b><b>Example sentence</b><b>Drawing</b></div>{Array.from({ length: 10 }, (_, i) => <div key={i} className="bp-row3"><span /><span /><span /></div>)}</>,
    mistakes: () => <><h1>My mistake log</h1><div className="bp-cols3"><b>My mistake</b><b>Correct version</b><b>Why?</b></div>{Array.from({ length: 12 }, (_, i) => <div key={i} className="bp-row3"><span /><span /><span /></div>)}</>,
    quizlet: () => <><h1>Quizlet habit tracker</h1><p className="bp-hint">Colour a box each day you practise.</p><div className="bp-habit">{MONTHS.slice(0, 0)}{Array.from({ length: 6 }, (_, m) => <div key={m}><b>Month: ______</b><div>{Array.from({ length: 31 }, (_, d) => <span key={d}>{d + 1}</span>)}</div></div>)}</div></>,
    phrasal: () => <><h1>Phrasal verb tracker</h1><div className="bp-cols3 is-pv"><b>Phrasal verb</b><b>My sentence</b><b>Used it ✓</b></div>{Array.from({ length: 16 }, (_, i) => <div key={i} className="bp-row3 is-pv"><span /><span /><span /></div>)}</>,
    pomodoro: () => <><h1>Pomodoro log</h1><p className="bp-hint">One tomato = 25 minutes of focus + 5 minutes break.</p>{Array.from({ length: 14 }, (_, i) => <div key={i} className="bp-pomo"><span>Date: ______</span><span>Subject: ______________</span><span className="bp-tomatoes">{Array.from({ length: 6 }, (_, k) => <i key={k} />)}</span></div>)}</>,
  }
  return <section className="bp-page">{T[tpl]()}<footer>My English bullet journal</footer></section>
}

export function BujoPrint({ tpl, keyItems, onClose }) {
  useEffect(() => {
    const st = document.createElement('style'); st.textContent = '@page { size: A4 portrait; margin: 0; }'
    document.head.appendChild(st); return () => st.remove()
  }, [])
  return createPortal(
    <div className="cr-lprint">
      <div className="cr-lprint__bar">
        <button className="is-go" onClick={() => window.print()}>Print / Save as PDF</button>
        <button onClick={onClose}>Back</button>
        <span>A4 portrait</span>
      </div>
      <div className="cr-lprint__pages"><Page tpl={tpl} keyItems={keyItems} /></div>
    </div>,
    document.body,
  )
}
