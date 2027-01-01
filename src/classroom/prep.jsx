import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Sheet } from './ui.jsx'
import { Art } from './art.jsx'
import { getPlan } from './model.js'
import { unitOn } from './quizlet.js'
import { UnitSlidesButton } from './slides.jsx'
import { DossierButton, DossierSnips, StorySnips, StoryButton } from './dossier.jsx'
import { LessonLearn, SharePanelButton } from './learn.jsx'
import { PracticeCards } from './cards.jsx'
import { LessonMethods } from './methodbank.jsx'
import './prep.css'

// Felkészülés egy órára („Prep”): a lecke szavai (magyar jelentés, kiejtés), a tipikus nyelvtani hibák,
// a unit korábbi szavai és egy kereső az egész könyvben – hogy az órán ne érjen meglepetés.
// Az adatok a szerverről jönnek (/api/curriculum?prep=1), csak tanári belépéssel.
let cache = null
export function usePrep() {
  const [data, setData] = useState(cache?.units || null)
  const [err, setErr] = useState('')
  useEffect(() => {
    if (cache) return
    let off = false
    fetch('/api/curriculum?prep=1', { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j) => { cache = j; if (!off) setData(j.units) })
      .catch(() => { if (!off) setErr('Could not load the book data.') })
    return () => { off = true }
  }, [])
  return [data, err, cache?.irregular || [], cache?.irregularExtra || []]
}

// az óra leckekódjai: a terv címéből és a tanmenet sorából
const CODE = /\b(\d{1,2}\.(?:\d{1,2}|V360|C))\b/g
export function lessonCodes(doc, key) {
  const row = doc.syllabus?.[key]
  return [...new Set([
    ...(String(getPlan(doc, key)?.title || '').match(CODE) || []),
    ...(row?.secs || []),
    ...(String(row?.t || '').match(CODE) || []),
  ])]
}

// kiejtés: a böngésző brit angol hangja
export function say(text) {
  try {
    const u = new SpeechSynthesisUtterance(String(text).replace(/\(.*?\)/g, ''))
    u.lang = 'en-GB'
    u.rate = 0.9
    const v = window.speechSynthesis.getVoices().find((x) => /en-GB/i.test(x.lang))
    if (v) u.voice = v
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(u)
  } catch { /* nincs beszédszintézis */ }
}
const canSay = typeof window !== 'undefined' && 'speechSynthesis' in window
const dict = (w) => `https://www.oxfordlearnersdictionaries.com/search/english/?q=${encodeURIComponent(String(w).replace(/\(.*?\)/g, '').trim().toLowerCase())}`

function SpeakBtn({ text }) {
  if (!canSay) return null
  return (
    <button type="button" className="cr-prep__say" onClick={() => say(text)} aria-label={`Say “${text}”`} title="Hear it (British English)">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5V5.5L7.5 9.5z" fill="currentColor" /><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" /></svg>
    </button>
  )
}

function WordRow({ w, unit }) {
  return (
    <li className="cr-prep__word">
      <SpeakBtn text={w.w} />
      <span className="cr-prep__term"><b>{w.w}</b>{w.ipa && <span className="cr-prep__ipa">{w.ipa}</span>}</span>
      <span className="cr-prep__hu">{String(w.hu || "").trim()}</span>
      <span className="cr-prep__wc">{w.c}{w.x ? ` · ${w.x === 'real' ? 'Real English' : 'booster'}` : ''}{w.lv ? ` · ${w.lv}` : ''}{unit != null ? ` · ${w.l}` : ''}</span>
      <a className="cr-prep__dict" href={dict(w.w)} target="_blank" rel="noreferrer" title="Open in the Oxford Learner’s Dictionaries">dictionary ↗</a>
    </li>
  )
}

const NOTE_KIND = { pron: 'Say it right', text: 'Words in the texts', idiom: 'Idioms', name: 'Names', culture: 'Culture note' }
function NoteRow({ x, showLesson }) {
  return (
    <li className={`cr-prep__note-row is-${x.t}`}>
      {x.t !== 'culture' ? <SpeakBtn text={x.w} /> : <span />}
      <div>
        <b>{x.w}</b>{x.ipa && <span className="cr-prep__ipa">{x.ipa}</span>}{showLesson && <span className="cr-prep__wc"> · {x.l}</span>}
        <p>{x.en}</p>
      </div>
      <span className="cr-prep__hu">{x.hu}</span>
    </li>
  )
}

// reveal: először csak a hibás mondat – a javítást koppintásra mutatja (így gyakorlásnak is jó)
function Pair({ g, reveal = false }) {
  const [shown, setShown] = useState(!reveal)
  if (!reveal) return (
    <li className="cr-prep__pair">
      <span className="cr-prep__pt">{g.pt}</span>
      <s>{g.bad}</s>
      <span>{g.ok}</span>
    </li>
  )
  return (
    <li className={`cr-prep__pair is-reveal${shown ? ' is-shown' : ''}`}>
      <button type="button" onClick={() => setShown((x) => !x)} aria-expanded={shown}>
        <span className="cr-prep__pt">{g.pt}</span>
        <span className="cr-prep__bad">{shown ? <s>{g.bad}</s> : g.bad}</span>
        <AnimatePresence initial={false}>
          {shown
            ? <motion.span key="ok" className="cr-prep__ok" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{g.ok}</motion.span>
            : <motion.small key="tap" className="cr-prep__tap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>How do you fix it? · tap</motion.small>}
        </AnimatePresence>
      </button>
    </li>
  )
}

// csukható szekció a Lesson fülön: a fejléc mutatja, mi van benne és hány darab
function Fold({ id, title, sub, count, open, onToggle, children }) {
  return (
    <section id={`prep-${id}`} className={`cr-fold${open ? ' is-open' : ''}`}>
      <button type="button" className="cr-fold__head" aria-expanded={open} onClick={onToggle}>
        <b>{title}</b>{count != null && <em>{count}</em>}{sub && <small>{sub}</small>}
        <svg viewBox="0 0 24 24" aria-hidden><path d="M7 10l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <div className="cr-fold__body"><div>{children}</div></div>
    </section>
  )
}

// az IPA-jelekhez jól olvasható betűtípus (ugyanaz, mint a Sound Code-ban)
const IPA_FONT = 'https://fonts.googleapis.com/css2?family=Charis+SIL:wght@400;700&family=Noto+Sans:wght@400;700&display=swap'

export function PrepSheet({ doc, update, lessonKey, onClose }) {
  useEffect(() => {
    if (document.querySelector(`link[href="${IPA_FONT}"]`)) return
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = IPA_FONT; document.head.appendChild(l)
  }, [])
  const [units, err] = usePrep()
  const planned = useMemo(() => (lessonKey ? lessonCodes(doc, lessonKey) : []), [doc, lessonKey])
  const [picked, setPicked] = useState(null)
  const codes = picked ? [picked] : planned
  const [q, setQ] = useState('')
  // fülek: Practice (tanári gyakorló kártyák) · Lesson (szavak, hibák, jegyzetek) · Ideas (módszerbank) – az utolsó megmarad
  const [tab, setTabS] = useState(() => { try { return localStorage.getItem('cr-prep-tab') || 'practice' } catch { return 'practice' } })
  const setTab = (t) => { setTabS(t); try { localStorage.setItem('cr-prep-tab', t) } catch { /* */ } }
  const unitOf = (code) => units?.find((u) => u.n === Number(String(code).split('.')[0]))
  // a választható leckék: az óra unitja (a leckekódból, különben a naptár szerinti unit)
  const unitN = planned[0] ? Number(planned[0].split('.')[0]) : Number(String(unitOn(doc, String(lessonKey || '').slice(0, 10))?.name || '').match(/(\d{1,2})/)?.[1])
  const [showUnit, setShowUnit] = useState(null)
  const chipUnit = units?.find((u) => u.n === (showUnit ?? (picked ? Number(picked.split('.')[0]) : unitN))) || null
  const lessons = units ? codes.map((c) => ({ code: c, u: unitOf(c), t: unitOf(c)?.toc.find((x) => x.code === c) })).filter((x) => x.u) : []
  const first = lessons[0]
  const words = lessons.flatMap((x) => x.u.words.filter((w) => w.l === x.code))
  const core = words.filter((w) => !w.x)
  const extra = words.filter((w) => w.x)
  // a B1–B2 kiegészítő szókincs (nem a könyvből) ehhez a leckéhez
  const b12 = lessons.flatMap((x) => (x.u.ext || []).filter((w) => w.l === x.code))
  const pairs = lessons.flatMap((x) => (x.u.grammar || []).filter((g) => g.l === x.code))
  // a Teacher's Guide jegyzetei: kiejtés, ritka szavak a szövegekből, nevek, kulturális háttér
  const notes = lessons.flatMap((x) => (x.u.notes || []).filter((n) => n.l === x.code))
  const isReading = lessons.some((x) => x.t?.skill === 'Reading')
  // a unit korábbi leckéinek szavai – előkerülhetnek
  const before = first ? first.u.words.filter((w) => !w.x && !codes.includes(w.l) && Number(w.l.split('.')[1]) < Number(first.code.split('.')[1])) : []
  // ha a leckének nincs saját nyelvtana: a unit eddigi nyelvtanából (legfeljebb 6) – ezeket használhatják a diákok
  const lessonNo = (c) => Number(String(c).split('.')[1]) || 99
  const unitPairs = first && !pairs.length ? (first.u.grammar || []).filter((g) => lessonNo(g.l) < lessonNo(first.code)).slice(-6) : []

  // kereső az egész könyvben (angol vagy magyar)
  const hits = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!units || s.length < 2) return null
    const has = (x) => String(x || '').toLowerCase().includes(s)
    return {
      words: units.flatMap((u) => [...u.words, ...(u.ext || [])].filter((w) => has(w.w) || has(w.hu)).map((w) => ({ ...w, n: u.n }))).slice(0, 30),
      grammar: units.flatMap((u) => (u.grammar || []).filter((g) => has(g.ok) || has(g.bad) || has(g.pt))).slice(0, 10),
      lessons: units.flatMap((u) => u.toc.filter((t) => has(t.title) || has(t.focus))).slice(0, 8),
      notes: units.flatMap((u) => (u.notes || []).filter((x) => has(x.w) || has(x.en) || has(x.hu))).slice(0, 12),
      jeopardy: units.flatMap((u) => u.jeopardy.filter((j) => has(j.q) || has(j.a)).map((j) => ({ ...j, n: u.n }))).slice(0, 6),
    }
  }, [q, units])
  const none = hits && !hits.words.length && !hits.notes.length && !hits.grammar.length && !hits.lessons.length && !hits.jeopardy.length

  const title = first ? `Prep for ${codes.join(', ')}` : 'Prep & look-up'
  const still = useReducedMotion()
  const [opened, setOpened] = useState({ mistakes: true })
  const toggle = (k) => setOpened((o) => ({ ...o, [k]: !o[k] }))
  const jump = (k) => { setOpened((o) => ({ ...o, [k]: true })); setTimeout(() => document.getElementById(`prep-${k}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60) }
  // a unit anyagai (diák, dosszié, sztorik, diákoknak) – a Lesson fülön, lecke nélkül a választó alatt
  const res = chipUnit && (
    <div className="cr-prep__res">
      <span className="cr-prep__reslbl">Materials</span>
      <UnitSlidesButton unit={chipUnit.n} />
      <DossierButton unit={chipUnit.n} />
      <StoryButton unit={chipUnit.n} />
      {update && <SharePanelButton doc={doc} update={update} unit={chipUnit.n} />}
    </div>
  )
  const TABS = [['practice', 'Practice', 'prep', 'cards for you'], ['lesson', 'Lesson', 'reading', 'words · mistakes'], ['ideas', 'Ideas', 'creative', 'activities']]
  return (
    <Sheet title={title} color="#2F6F73" icon={<span className="cr-herotile"><Art name="prep" className="cr-art" /></span>} onClose={onClose} wide side className="cr-prep">
      <div className="cr-prep__search">
        <svg className="cr-prep__sicon" viewBox="0 0 24 24" aria-hidden><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.2" /><path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Look anything up – an English or Hungarian word, a grammar point…" aria-label="Search the whole book" />
        {q.trim().length >= 2 && <a className="cr-prep__dict" href={dict(q)} target="_blank" rel="noreferrer">Oxford Learner’s Dictionaries ↗</a>}
      </div>
      {err && <p className="cr-muted">{err}</p>}
      {!units && !err && <p className="cr-muted">Loading…</p>}


      {hits && (
        <div className="cr-prep__hits">
          {none && <p className="cr-muted">Not in the word lists or the Teacher’s Guide notes. Try the dictionary – or say “Let’s check it together” in class.</p>}
          {hits.notes.length > 0 && <section><h4>Teacher’s Guide notes</h4><ul className="cr-prep__notes">{hits.notes.map((x, i) => <NoteRow key={i} x={x} showLesson />)}</ul></section>}
          {hits.words.length > 0 && <section><h4>Words</h4><ul className="cr-prep__words">{hits.words.map((w, i) => <WordRow key={i} w={w} unit={w.n} />)}</ul></section>}
          {hits.grammar.length > 0 && <section><h4>Grammar sentences</h4><ul className="cr-prep__pairs">{hits.grammar.map((g, i) => <Pair key={i} g={g} />)}</ul></section>}
          {hits.lessons.length > 0 && <section><h4>Lessons</h4><ul className="cr-prep__lessons">{hits.lessons.map((t) => <li key={t.code}><b>{t.code}</b> {t.title}<small>{t.focus}</small></li>)}</ul></section>}
          {hits.jeopardy.length > 0 && <section><h4>Game questions</h4><ul className="cr-prep__lessons">{hits.jeopardy.map((j, i) => <li key={i}><b>Unit {j.n}</b> {j.q}<small>{j.a}</small></li>)}</ul></section>}
        </div>
      )}

      {!hits && units && (
        <div className="cr-prep__pick">
          <div className="cr-prep__row">
            <select value={chipUnit?.n ?? ''} onChange={(e) => setShowUnit(Number(e.target.value))} aria-label="Unit">
              {!chipUnit && <option value="">Unit…</option>}
              {units.map((u) => <option key={u.n} value={u.n}>{u.n ? `Unit ${u.n}` : 'Intro'} · {u.title}</option>)}
            </select>
            {chipUnit && <div className="cr-prep__codes">{chipUnit.toc.map((t) => (
              <button key={t.code} type="button" className={`cr-prep__chip${codes.includes(t.code) ? ' is-on' : ''}${planned.includes(t.code) ? ' is-plan' : ''}`}
                title={`${t.skill} – ${t.title}${planned.includes(t.code) ? ' (this lesson)' : ''}`}
                onClick={() => setPicked(planned.length === 1 && planned[0] === t.code ? null : t.code)}>{t.code}</button>
            ))}</div>}
          </div>
          {chipUnit && !first && res}
        </div>
      )}
      {!hits && units && !first && (
        <p className="cr-prep__empty">This lesson has no book lesson yet – pick one above (or in the syllabus planner), or use the search.</p>
      )}

      {!hits && first && (
        <div className="cr-prep__tabs" role="tablist" aria-label="Prep">
          {TABS.map(([id, label, art, sub]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} className={`is-${id}${tab === id ? ' is-on' : ''}`} onClick={() => setTab(id)}>
              {tab === id && <motion.span className="cr-prep__tabbg" layoutId={still ? undefined : 'prep-tab'} transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
              <span className="cr-prep__tabart"><Art name={art} className="cr-art" /></span>
              <span className="cr-prep__tablbl"><b>{label}</b><small>{sub}</small></span>
            </button>
          ))}
        </div>
      )}
      <AnimatePresence mode="wait" initial={false}>
      {!hits && first && (
      <motion.div key={tab} className="cr-prep__pane" initial={still ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={still ? undefined : { opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
      {tab === 'practice' && <PracticeCards codes={codes} unit={lessons[0]?.u?.n ?? chipUnit?.n ?? null} />}
      {tab === 'ideas' && (update ? <LessonMethods doc={doc} update={update} lessonKey={lessonKey} codes={codes} /> : <p className="cr-muted">No ideas for this lesson yet.</p>)}
      {tab === 'lesson' && (() => {
        const mist = pairs.length ? pairs : unitPairs
        const noteKinds = ['pron', 'text', 'idiom', 'name', 'culture'].map((t) => [t, notes.filter((x) => x.t === t)]).filter(([, l]) => l.length)
        const sum = [
          mist.length && ['mistakes', `${mist.length} ${pairs.length ? 'typical mistakes' : 'grammar sentences'}`],
          core.length && ['words', `${core.length} words`],
          notes.length && ['notes', `${notes.length} notes`],
          (extra.length + b12.length) && ['extra', `${extra.length + b12.length} extra words`],
          before.length && ['earlier', `${before.length} earlier`],
        ].filter(Boolean)
        return (
        <>
          {lessons.map((x) => x.t && (
            <div key={x.code} className="cr-prep__focus">
              <span className="cr-prep__code">{x.code}</span>
              <div><b>{x.t.title}</b><p>{x.t.focus}</p></div>
              <UnitSlidesButton unit={x.u.n} lesson={x.code} label="Slides for this lesson" className="cr-prep__slides" />
            </div>
          ))}
          {res}
          {sum.length > 0 && (
            <div className="cr-prep__sum" aria-label="In this lesson">
              {sum.map(([k, label]) => <button key={k} type="button" onClick={() => jump(k)}>{label}</button>)}
            </div>
          )}
          {mist.length > 0 && (
            <Fold id="mistakes" title={pairs.length ? 'Typical mistakes' : `Grammar so far in Unit ${first.u.n}`} sub="tap to see the fix" count={mist.length} open={!!opened.mistakes} onToggle={() => toggle('mistakes')}>
              <ul className="cr-prep__pairs">{mist.map((g, i) => <Pair key={i} g={g} reveal />)}</ul>
            </Fold>
          )}
          {core.length > 0 && (
            <Fold id="words" title="Words in this lesson" count={core.length} open={!!opened.words} onToggle={() => toggle('words')}>
              <ul className="cr-prep__words">{core.map((w, i) => <WordRow key={i} w={w} />)}</ul>
            </Fold>
          )}
          {noteKinds.length > 0 && (
            <Fold id="notes" title="Notes" sub={noteKinds.map(([t]) => NOTE_KIND[t]).join(' · ')} count={notes.length} open={!!opened.notes} onToggle={() => toggle('notes')}>
              {noteKinds.map(([t, list]) => (
                <div key={t} className="cr-fold__sub">
                  <h5>{NOTE_KIND[t]} <small>{t === 'pron' ? 'often mispronounced' : t === 'text' ? 'rare words in the reading and audio texts' : t === 'idiom' ? 'in the texts' : 'from the Teacher’s Guide'}</small></h5>
                  <ul className="cr-prep__notes">{list.map((x, i) => <NoteRow key={i} x={x} />)}</ul>
                </div>
              ))}
              {isReading && <p className="cr-prep__reading">If a word still surprises you: “Let’s check it together.”</p>}
            </Fold>
          )}
          {(extra.length + b12.length) > 0 && (
            <Fold id="extra" title="Extra words" sub="Booster, Real English, B1–B2" count={extra.length + b12.length} open={!!opened.extra} onToggle={() => toggle('extra')}>
              {extra.length > 0 && <div className="cr-fold__sub"><h5>Booster & Real English <small>students may ask about these</small></h5><ul className="cr-prep__words">{extra.map((w, i) => <WordRow key={i} w={w} />)}</ul></div>}
              {b12.length > 0 && <div className="cr-fold__sub"><h5>B1–B2 words <small>not in the Student’s Book</small></h5><ul className="cr-prep__words">{b12.map((w, i) => <WordRow key={i} w={w} />)}</ul></div>}
            </Fold>
          )}
          {before.length > 0 && (
            <Fold id="earlier" title={`Earlier in Unit ${first.u.n}`} sub="may come up again" count={before.length} open={!!opened.earlier} onToggle={() => toggle('earlier')}>
              <ul className="cr-prep__chips">{before.map((w, i) => <li key={i} title={`${w.l} · ${w.c}`}><b>{w.w}</b> {w.hu}</li>)}</ul>
            </Fold>
          )}
          {lessons[0]?.u && <DossierSnips unit={lessons[0].u.n} codes={codes} />}
          <StorySnips codes={codes} />
          {update && <LessonLearn doc={doc} update={update} codes={codes} />}
          <p className="cr-prep__note">Hungarian meanings were written with AI help – check anything that looks odd.</p>
        </>
        )
      })()}
      </motion.div>
      )}
      </AnimatePresence>
    </Sheet>
  )
}
