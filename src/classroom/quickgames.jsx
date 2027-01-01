import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useKept, useOnChange } from './gamesave.jsx'
import { FullScreen } from './ui.jsx'
import { useGameData } from './teamgame.jsx'
import { GameStart, Judge, PhaseClock, TeamScore, TurnBadge, nextLabel, unitLabel, useCurrentUnit, useTeamScore, useUnits } from './teamscore.jsx'
import { useIdioms } from './idiom.jsx'
import { useBurst } from './celebrate.jsx'
import { Art } from './art.jsx'
import './correctme.css'
import './gamesetup.css'
import './quickgames.css'

// Előkészület nélküli Ideas-eszközök – csak a unit meglévő anyagából (szólista, szövegek, mondatbank, idiómák):
//  alpha     – Alphabet mystery word: titkos unit-szó, a tipp után csak „before / after” – szűkülő sáv
//  lastunit  – Word from the last unit: 5 szó az előző unitból, koppintásra a jelentés
//  gaptitle  – Gapped title: a mai szöveg címe hiányzó betűkkel
//  cloud     – Word cloud prediction: szófelhő a szövegből, aztán a szöveg
//  keywords  – Prediction from key words: 5–6 kulcsszó, aztán a szöveg
//  braindump – Brain dump: 2 perc írás, aztán a lecke szavai összevetésre
//  human     – Human sentences: egy helyes mondat szókártyákra bontva, összekeverve
//  catch     – Catchphrase screen: az idióma látszik, a jelentés rejtve
export const QUICK_MODES = [
  { id: 'alpha', label: 'Alphabet mystery word', art: 'question', color: '#5B3A8C', lead: 'I’m thinking of a word from the unit. Guess a word – I’ll only tell you: before or after in the alphabet?' },
  { id: 'lastunit', label: 'Words from the last unit', art: 'vocabulary', color: '#2F5D8A', lead: 'Five words from the last unit. In pairs: make sentences that link them to today’s topic.' },
  { id: 'gaptitle', label: 'Gapped title', art: 'reading', color: '#1F5E54', lead: 'Today’s text title – with missing letters. Guess the title, then predict what the text is about.' },
  { id: 'cloud', label: 'Word cloud prediction', art: 'creative', color: '#8A3B5E', lead: 'The words of the text in a cloud. In groups: what is the text about? Then read and check.' },
  { id: 'keywords', label: 'Prediction from key words', art: 'directions', color: '#3E6B2F', lead: 'Key words from the text. In pairs: predict the story, then read and check.' },
  { id: 'braindump', label: 'Brain dump', art: 'writing', color: '#7A4A1E', lead: 'Write everything you remember from the lesson – two minutes. Then compare with a partner and check.' },
  { id: 'human', label: 'Human sentences', art: 'act', color: '#2B6F8A', lead: 'Each student gets one word. Stand in the right order to make the sentence!' },
  { id: 'catch', label: 'Catchphrase screen', art: 'speaking', color: '#7D3C98', lead: 'A phrase on the screen, the meaning hidden. In groups: guess what it means – then reveal.' },
]
const shuffle = (a) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]] } return x }
const STOP = new Set('a an the of to in on at for with and or but is are am be been was were it its this that these those i you he she we they me him her us them my your his our their there here not no do does did have has had will would can could should must so if then than too very just also because when what who which where how about from by as into out up down all some any lot lots more most much many get got one two'.split(' '))
const UNITS = [0, 1, 2, 3, 4, 5, 6, 7, 8]
const tokens = (t) => (t.toLowerCase().match(/[a-z][a-z'-]*/g) || []).map((w) => w.replace(/'s$/, ''))

// a szöveg tartalmas szavai gyakoriság szerint; a unit szavai külön jelölve
function textWords(text, words) {
  const unit = new Set(words.map((w) => w.w.toLowerCase()))
  const freq = {}
  tokens(text).filter((w) => w.length > 2 && !STOP.has(w)).forEach((w) => { freq[w] = (freq[w] || 0) + 1 })
  const phrases = words.map((w) => w.w.toLowerCase()).filter((w) => w.includes(' ') && text.toLowerCase().includes(w))
  return [...phrases.map((p) => ({ w: p, n: 2, unit: true })), ...Object.entries(freq).map(([w, n]) => ({ w, n, unit: unit.has(w) }))]
}

// munkaforma játékonként: a versengő játékokban csapatok is (sorra jönnek, lopással);
// a gyűjtő / író feladatokban egyedül · párban · csoportban (pont nélkül); az idióma (Catchphrase) nem ér pontot
const FORMS_OF = { alpha: ['class', 'teams'], gaptitle: ['class', 'teams'], human: ['class', 'teams'], catch: ['class', 'groups'], lastunit: ['alone', 'pairs', 'groups'], braindump: ['alone', 'pairs', 'groups'], cloud: ['groups', 'pairs', 'class'], keywords: ['groups', 'pairs', 'class'] }

export function QuickTool({ mode = 'alpha', doc, day, onClose, onWin }) {
  const m = QUICK_MODES.find((x) => x.id === mode) || QUICK_MODES[0]
  const now = Math.max(0, useCurrentUnit(doc, day))
  const [unit, setUnit] = useUnits(mode === 'lastunit' ? Math.max(0, now - 1) : now)
  const [data] = useGameData(unit)
  const [idioms] = useIdioms()
  const [round, setRound] = useKept('round', 0)
  const [pick, setPick] = useKept('pick', null) // szöveg / lecke választás
  const [on, setOn] = useKept('on', false)
  const ts = useTeamScore(doc, day, { forms: FORMS_OF[mode] || ['class'], steal: true })
  useOnChange(unit.join(), () => { setOn(false); setPick(null) })
  const words = data?.words || []
  const texts = data?.texts || []
  const lessons = useMemo(() => [...new Set(words.map((w) => w.l))], [words])
  const needsText = ['gaptitle', 'cloud', 'keywords'].includes(mode)
  const idiomList = (idioms || []).filter((i) => unit.includes(i.unit))
  const avail = mode === 'catch' ? idiomList.length : needsText ? texts.length : mode === 'human' ? (data?.grammar || []).length : words.length
  const go = () => { setRound(round + 1); setOn(true); ts.start(); requestAnimationFrame(() => document.querySelector('.cr-full')?.scrollTo({ top: 0 })) }
  const ready = mode === 'catch' ? Boolean(idioms) : Boolean(data)
  return (
    <FullScreen color={on && ts.on ? ts.color(ts.who) : m.color} onClose={onClose} className="cr-cm cr-qk">
      {!on ? (
        <div className="cr-cm__setup">
          <header className="cr-cm__head">
            <span className="cr-tx__art"><Art name={m.art} className="cr-art" /></span>
            <p className="cr-full__kicker">{m.label}</p>
            <p className="cr-cm__lead">{m.lead}</p>
          </header>
          <div className="cr-cm__row">
            <span className="cr-cm__lbl">{mode === 'lastunit' ? 'Last unit' : 'Units'}</span>
            {UNITS.map((u) => <button key={u} className={`cr-cm__chip${unit.includes(u) ? ' is-on' : ''}`} onClick={() => setUnit(u)}>{u === 0 ? 'Intro' : u}</button>)}
          </div>
          {needsText && texts.length > 0 && (
            <div className="cr-cm__row">
              <span className="cr-cm__lbl">Text</span>
              {texts.map((t, k) => <button key={k} className={`cr-cm__chip${(pick ?? 0) === k ? ' is-on' : ''}`} onClick={() => setPick(k)}>{t.l} · {t.title}</button>)}
            </div>
          )}
          {mode === 'braindump' && lessons.length > 0 && (
            <div className="cr-cm__row">
              <span className="cr-cm__lbl">Lesson</span>
              {lessons.map((l, k) => <button key={l} className={`cr-cm__chip${(pick ?? 0) === k ? ' is-on' : ''}`} onClick={() => setPick(k)}>{l}</button>)}
            </div>
          )}
          <GameStart ts={ts} doc={doc} />
          <button className="cr-cm__go" disabled={!avail} onClick={go}>{ready ? (avail ? 'Start' : 'Nothing for this unit yet') : 'Loading…'}</button>
        </div>
      ) : (
        <div className="cr-cm__play cr-qk__play" key={round}>
          <div className="cr-cm__top"><span>{unitLabel(unit)} · {m.label}</span></div>
          <TurnBadge ts={ts} />
          {mode === 'alpha' && <Alpha words={words} round={round} ts={ts} />}
          {mode === 'lastunit' && <LastUnit words={words} round={round} />}
          {mode === 'gaptitle' && <GapTitle text={texts[pick ?? 0]} round={round} ts={ts} texts={texts} />}
          {mode === 'cloud' && <Cloud text={texts[pick ?? 0]} words={words} round={round} />}
          {mode === 'keywords' && <KeyWords text={texts[pick ?? 0]} words={words} round={round} />}
          {mode === 'braindump' && <BrainDump lesson={lessons[pick ?? 0]} words={words} round={round} />}
          {mode === 'human' && <Human grammar={data?.grammar || []} round={round} ts={ts} />}
          {mode === 'catch' && <Catch list={idiomList} round={round} />}
          <div className="cr-cm__btns">
            <button className="cr-cm__ghost" onClick={() => setOn(false)}>Settings</button>
            {ts.on && <button className="cr-cm__ghost" onClick={() => ts.setStage('end')}>Finish · who won?</button>}
          </div>
          <TeamScore ts={ts} turns doc={doc} day={day} game={m.label} onWin={onWin} />
        </div>
      )}
    </FullScreen>
  )
}

// „before | ? | after”: a tippek ábécérendben a titkos szó két oldalán
function Alpha({ words, round, ts }) {
  const pool = words.map((w) => w.w).filter((w) => /^[a-z]+$/i.test(w) && w.length >= 4)
  const [secret, setSecret] = useKept(`a-secret${round}`, () => pool[Math.floor(Math.random() * pool.length)] || '')
  const [guesses, setGuesses] = useKept(`a-g${round}`, [])
  const [open, setOpen] = useKept(`a-open${round}`, false)
  const [txt, setTxt] = useState('')
  const [n, setN] = useKept(`a-n${round}`, 0) // hányadik szó (a csapatok körbe)
  const [burst, fire] = useBurst()
  const s = secret.toLowerCase()
  const before = guesses.filter((g) => g < s).sort()
  const after = guesses.filter((g) => g > s).sort()
  const won = guesses.includes(s)
  const add = (e) => {
    e.preventDefault()
    const g = txt.trim().toLowerCase()
    if (!g || guesses.includes(g)) { setTxt(''); return }
    setGuesses([...guesses, g]); setTxt('')
    // csapatjátékban: minden tipp után a következő csapat jön; aki kitalálja, +1
    if (g === s) { setOpen(true); if (ts?.on) ts.answer(true); else fire('yes', 'You got it!') } else if (ts?.on) ts.pass()
  }
  return (
    <>
      {burst}
      <div className="cr-qk__alpha">
        <div className="cr-qk__side"><b>Before</b>{before.map((g) => <span key={g} className={g === before[before.length - 1] ? 'is-near' : ''}>{g}</span>)}</div>
        <div className={`cr-qk__secret${won || open ? ' is-open' : ''}`}>{won || open ? secret : '?'}</div>
        <div className="cr-qk__side"><b>After</b>{after.map((g) => <span key={g} className={g === after[0] ? 'is-near' : ''}>{g}</span>)}</div>
      </div>
      {!won && !open && (
        <form className="cr-qk__guess" onSubmit={add}>
          <input value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="Type a guess…" aria-label="Guess" autoComplete="off" />
          <button type="submit" className="cr-cm__go">Check</button>
        </form>
      )}
      <div className="cr-cm__btns">
        {!won && !open && <button className="cr-cm__ghost" onClick={() => { setOpen(true); ts?.reveal() }}>Show the word</button>}
        {(won || open) && <button className="cr-cm__go" data-swipe-next onClick={() => { setSecret(pool[Math.floor(Math.random() * pool.length)] || ''); setGuesses([]); setOpen(false); setN(n + 1); ts?.next(n + 1) }}>New word{ts ? nextLabel(ts, n + 1) : ''}</button>}
        <span className="cr-qk__count">{guesses.length} guess{guesses.length === 1 ? '' : 'es'}</span>
      </div>
    </>
  )
}

// koppintásra: meghatározás + példa; még egy koppintás: magyarul
function WordCard({ w, i }) {
  const [step, setStep] = useState(0)
  return (
    <motion.button type="button" className={`cr-qk__card${step ? ' is-open' : ''}`} onClick={() => setStep((s) => (s + 1) % 3)}
      initial={{ y: 30, opacity: 0, rotate: i % 2 ? 2 : -2 }} animate={{ y: 0, opacity: 1, rotate: i % 2 ? 1.5 : -1.5 }} transition={{ delay: i * 0.08 }}>
      <b>{w.w}</b>
      {step >= 1 && <small>{w.d}</small>}
      {step >= 2 && w.hu && <em>{w.hu}</em>}
    </motion.button>
  )
}
function LastUnit({ words, round }) {
  const [set, setSet] = useKept(`l-set${round}`, () => shuffle(words).slice(0, 5).map((w) => w.w))
  const list = set.map((x) => words.find((w) => w.w === x)).filter(Boolean)
  return (
    <>
      <div className="cr-qk__cards">{list.map((w, i) => <WordCard key={w.w} w={w} i={i} />)}</div>
      <p className="cr-cm__ask">Make sentences that link them to today’s topic.</p>
      <p className="cr-qk__tip">Tap a word: meaning · tap again: Hungarian</p>
      <PhaseClock key={`lu-${set.join()}`} secs={180} label="Write" />
      <div className="cr-cm__btns"><button className="cr-cm__soft" onClick={() => setSet(shuffle(words).slice(0, 5).map((w) => w.w))}>↻ Five other words</button></div>
    </>
  )
}

// a magánhangzók (és minden második mássalhangzó) helyén üres hely; koppintásra betűnként előjön
function GapTitle({ text: first, round, ts, texts = [] }) {
  const [k, setK] = useKept(`g-k${round}`, 0) // csapatjátékban: következő cím
  const text = k ? texts[(texts.indexOf(first) + k) % texts.length] : first
  const title = text?.title || ''
  const hide = useMemo(() => [...title].map((c, k) => /[a-z]/i.test(c) && k > 0 && (/[aeiou]/i.test(c) || k % 3 === 0)), [title])
  const [shown, setShown] = useKept(`g-shown${round}-${k}`, 0)
  const [all, setAll] = useKept(`g-all${round}-${k}`, false)
  const order = hide.map((h, k) => (h ? k : -1)).filter((k) => k >= 0)
  const open = new Set(all ? order : order.slice(0, shown))
  return (
    <>
      <p className="cr-qk__title">{[...title].map((c, k) => (hide[k] && !open.has(k) ? <span key={k} className="cr-qk__gap">_</span> : <span key={k} className={hide[k] ? 'is-new' : ''}>{c}</span>))}</p>
      <p className="cr-cm__ask">Guess the title – then: what is the text about?</p>
      {ts?.on ? (
        <>
          {!all && !ts.q.done && <div className="cr-cm__btns"><button className="cr-ts__hintbtn" onClick={() => { setShown(shown + 1); ts.pass() }} disabled={shown >= order.length}><Art name="bulb" className="cr-art" />One more letter · next team</button></div>}
          <Judge ts={ts} shown={all} onShow={() => setAll(true)} showLabel="Show the title" />
          {ts.q.done && (
            <div className="cr-cm__btns">
              {!all && <button className="cr-cm__ghost" onClick={() => setAll(true)}>Show the title</button>}
              {texts.length > 1 && <button className="cr-cm__go" data-swipe-next onClick={() => { setK(k + 1); ts.next(k + 1) }}>Next title{nextLabel(ts, k + 1)}</button>}
            </div>
          )}
        </>
      ) : (
        <div className="cr-cm__btns">
          {!all && <button className="cr-ts__hintbtn" onClick={() => setShown(shown + 1)} disabled={shown >= order.length}><Art name="bulb" className="cr-art" />One more letter</button>}
          {!all && <button className="cr-cm__go" onClick={() => setAll(true)}>Show the title</button>}
        </div>
      )}
    </>
  )
}

function ShowText({ text, round, mark = [] }) {
  const [open, setOpen] = useKept(`t-open${round}`, false)
  if (!open) return <div className="cr-cm__btns"><button className="cr-cm__go" onClick={() => setOpen(true)}>Read and check · show the text</button></div>
  const re = mark.length ? new RegExp(`\\b(${mark.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`, 'gi') : null
  return (
    <motion.div className="cr-qk__text" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <b>{text.title}</b>
      <p>{re ? text.text.split(re).map((part, k) => (k % 2 ? <mark key={k}>{part}</mark> : part)) : text.text}</p>
    </motion.div>
  )
}
function Cloud({ text, words, round }) {
  const cloud = useMemo(() => {
    const list = textWords(text?.text || '', words).sort((a, b) => (b.unit - a.unit) || (b.n - a.n)).slice(0, 28)
    return shuffle(list)
  }, [text, words])
  return (
    <>
      {(
        <div className="cr-qk__cloud">
          {cloud.map((w, i) => (
            <motion.span key={w.w} style={{ fontSize: `${(w.unit ? 1.6 : 1) + Math.min(w.n, 4) * 0.28}rem`, rotate: i % 5 === 0 ? '-6deg' : i % 7 === 0 ? '5deg' : '0deg' }}
              className={w.unit ? 'is-unit' : ''} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.03 }}>{w.w}</motion.span>
          ))}
        </div>
      )}
      <p className="cr-cm__ask">What is the text about? Predict in your group.</p>
      <PhaseClock key={`cl-${text?.title}`} secs={120} label="Predict" />
      <ShowText text={text} round={round} />
    </>
  )
}
function KeyWords({ text, words, round }) {
  const keys = useMemo(() => {
    const list = textWords(text?.text || '', words).sort((a, b) => (b.unit - a.unit) || (b.n - a.n) || (b.w.length - a.w.length))
    return list.slice(0, 6).map((w) => w.w)
  }, [text, words])
  return (
    <>
      <div className="cr-qk__keys">{keys.map((k, i) => <motion.span key={k} initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.12 }}>{k}</motion.span>)}</div>
      <p className="cr-cm__ask">Predict the story – use all the words!</p>
      <PhaseClock key={`kw-${text?.title}`} secs={180} label="Predict" />
      <ShowText text={text} round={round} mark={keys} />
    </>
  )
}

function BrainDump({ lesson, words, round }) {
  const [open, setOpen] = useKept(`b-open${round}`, false)
  const list = words.filter((w) => w.l === lesson)
  return (
    <>
      <p className="cr-qk__big">Lesson {lesson}: write everything you remember!</p>
      <PhaseClock key={`bd-${lesson}`} secs={120} label="Write" />
      <p className="cr-cm__ask">Then compare with a partner.</p>
      {!open ? <div className="cr-cm__btns"><button className="cr-cm__go" onClick={() => setOpen(true)}>Check · show the words</button></div> : (
        <div className="cr-qk__dump">{list.map((w, i) => <motion.span key={w.w} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.04 }}>{w.w}</motion.span>)}</div>
      )}
    </>
  )
}

function Human({ grammar, round, ts }) {
  const pool = grammar.filter((g) => g.ok && g.ok.split(' ').length >= 5 && g.ok.split(' ').length <= 11)
  const [k, setK] = useKept(`h-k${round}`, () => Math.floor(Math.random() * Math.max(1, pool.length)))
  const [open, setOpen] = useKept(`h-open${round}`, false)
  const s = pool[k % Math.max(1, pool.length)]
  const parts = useMemo(() => (s ? s.ok.split(' ').map((w, i) => ({ w, i })) : []), [s])
  const [mix, setMix] = useState(() => shuffle(parts))
  useOnChange(s?.ok, () => setMix(shuffle(parts)))
  if (!s) return null
  return (
    <>
      <p className="cr-qk__tip">{parts.length} students come out – one word each</p>
      <div className="cr-qk__people">
        <AnimatePresence>
          {(open ? parts : mix).map((p) => <motion.span layout key={p.i} transition={{ type: 'spring', stiffness: 260, damping: 22 }}>{p.w}</motion.span>)}
        </AnimatePresence>
      </div>
      <p className="cr-cm__ask">{ts?.on ? `${ts.name(ts.who)}: stand in the right order!` : 'Stand in the right order!'}</p>
      {ts?.on ? (
        <>
          <Judge ts={ts} shown={open} onShow={() => setOpen(true)} showLabel="Show the order" />
          {ts.q.done && <div className="cr-cm__btns"><button className="cr-cm__go" data-swipe-next onClick={() => { setOpen(false); setK(k + 1); ts.next(k + 1) }}>Next sentence{nextLabel(ts, k + 1)}</button></div>}
        </>
      ) : (
        <div className="cr-cm__btns">
          {!open ? <button className="cr-cm__go" onClick={() => setOpen(true)}>Show the order</button>
            : <button className="cr-cm__go" onClick={() => { setOpen(false); setK(k + 1) }}>Next sentence</button>}
        </div>
      )}
    </>
  )
}

function Catch({ list, round }) {
  const [order] = useKept(`i-order${round}`, () => shuffle(list.map((i) => i.id)))
  const [k, setK] = useKept(`i-k${round}`, 0)
  const [step, setStep] = useKept(`i-step${round}`, 0)
  const it = list.find((i) => i.id === order[k % order.length])
  if (!it) return null
  return (
    <>
      <p className="cr-qk__idiom">“{it.expression}”</p>
      <p className="cr-cm__ask">What does it mean? Guess in your group.</p>
      {step >= 1 && <motion.div className="cr-qk__mean" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}><b>{it.meaning}</b><i>{it.example}</i>{step >= 2 && <em>{it.hu}</em>}</motion.div>}
      <div className="cr-cm__btns">
        {step === 0 && <button className="cr-cm__go" onClick={() => setStep(1)}>Show the meaning</button>}
        {step === 1 && <button className="cr-cm__soft" onClick={() => setStep(2)}>Ugyanígy mondjuk magyarul!</button>}
        {step >= 1 && <button className="cr-cm__go" data-swipe-next onClick={() => { setStep(0); setK(k + 1) }}>Next phrase</button>}
        <span className="cr-qk__count">{(k % order.length) + 1} / {order.length}</span>
      </div>
    </>
  )
}
