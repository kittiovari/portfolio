import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useKept, useOnChange, useRestored } from './gamesave.jsx'
import { Art } from './art.jsx'
import { useBurst } from './celebrate.jsx'
import { FullScreen, play } from './ui.jsx'
import { LvTag, WORD_SRC, useWordData } from './wordsrc.jsx'
import { Convince, Judge, PlayAs, TeamScore, PhaseClock, TurnBadge, unitLabel, useCurrentUnit, useTeamScore, useUnits, wordHints } from './teamscore.jsx'
import { WordSearch, WS_LEVELS, letters } from './wordsearch.jsx'
import './wordscreen.css'

// Szóképernyő a kivetítőre a unit szólistájából: Anagrams, Gapped words, Kim's game, Mystery word, Hot seat, Notebook bingo.
// Bármelyik unitok szavai együtt; szűrhető leckékre, a booster szavak bekapcsolhatók.
const MODES = [
  // minden játéknak saját háttérszíne és illusztrációja
  { id: 'anagram', label: 'Anagrams', n: 8, color: '#5B3A8C', art: 'creative' },
  { id: 'gap', label: 'Gapped words', n: 8, color: '#1F6B6B', art: 'writing' },
  { id: 'kim', label: 'Kim’s game', n: 8, color: '#8C4A1F', art: 'question' },
  { id: 'mystery', label: 'Hangman', n: 1, color: '#2B3F8C', art: 'question' },
  { id: 'taboo', label: 'Hot seat', n: 1, color: '#A0384E', art: 'seat' },
  { id: 'bingo', label: 'Notebook bingo', n: 16, color: '#1F4E79', art: 'vocabulary' },
  { id: 'search', label: 'Word search', n: 10, color: '#2E6B5A', art: 'search' },
]
// munkaforma és szabályok játékonként (teamscore.jsx)
const RULES = {
  anagram: { forms: ['class', 'teams'], steal: true },
  gap: { forms: ['class', 'teams'], steal: true, convince: true },
  kim: { forms: ['class', 'teams'], steal: true },
  mystery: { forms: ['class', 'teams'] },
  taboo: { forms: ['class', 'teams'], convince: true },
  bingo: { forms: ['class', 'alone', 'pairs'] },
  search: { forms: ['class', 'alone', 'pairs'] },
}
const shuffle = (a) => [...a].sort(() => Math.random() - 0.5)
const clean = (w) => String(w).replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s+/g, ' ').trim()

// a szóból számolt, mindig ugyanaz a keverés: újrarajzoláskor és a mentett játék újranyitásakor sem változik
function seededShuffle(arr, seed) {
  const a = [...arr]
  let h = 2166136261
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  for (let i = a.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0
    const j = h % (i + 1);
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
function scramble(w) {
  const word = clean(w).toUpperCase()
  return word.split(' ').map((p) => {
    if (p.length < 3) return p
    let s = p
    for (let k = 0; k < 8 && s === p; k++) s = seededShuffle(p.split(''), p + k).join('')
    return s
  }).join('  ')
}
// kb. a betűk fele marad (az első és minden második), a többi üres hely: f _ e _ z e
function Gapped({ w }) {
  return (
    <span className="cr-ws__gap">
      {clean(w).split(' ').map((p, n) => (
        <span key={n} className="cr-ws__gapword">
          {p.split('').map((c, i) => (i % 2 === 0 || !/[a-z]/i.test(c) ? <span key={i} className="cr-ws__l">{c}</span> : <span key={i} className="cr-ws__l is-blank" />))}
        </span>
      ))}
    </span>
  )
}

export function WordScreenTool({ doc, day, onClose, onWin, initialMode }) {
  const [unit, setUnit] = useUnits(useCurrentUnit(doc, day))
  const [src, setSrc] = useKept('src', 'both') // Book / B1–B2 / Both
  const [data] = useWordData(unit, src)
  const [mode, setMode] = useKept('mode', () => MODES.find((m) => m.id === initialMode) || MODES[0])
  const ts = useTeamScore(doc, day, RULES[mode.id])
  const [booster, setBooster] = useKept('booster', false)
  const lessons = [...new Set((data?.words || []).map((w) => w.l))].sort((a, b) => String(a).localeCompare(String(b), undefined, { numeric: true }))
  const [off, setOff] = useKept('off', [])
  // tematikus szócsomag (pl. „Glucose Goddess” a 3.3-hoz): csak ezek a szavak
  const sets = [...new Set((data?.words || []).map((w) => w.set).filter(Boolean))]
  const [set, setSet] = useKept('set', 'all')
  useOnChange(unit, () => { setOff([]); setSet('all') })
  const pool = useMemo(() => {
    return (data?.words || []).filter((w) => !off.includes(w.l) && (booster || !w.x) && (set === 'all' || w.set === set))
  }, [data, off, booster, set])

  const [wsLevel, setWsLevel] = useKept('wsLevel', 'medium') // Word search nehézsége
  const [wsClue, setWsClue] = useKept('wsClue', 'def')
  const wsLv = WS_LEVELS.find((l) => l.id === wsLevel) || WS_LEVELS[1]
  // Kim's game: csak (egyszavas) főnevek – ezeket könnyű megjegyezni; Anagrams: többszavas kifejezések nélkül
  const usable = useMemo(() => (mode.id === 'kim' ? pool.filter((w) => w.c === 'noun' && !clean(w.w).includes(' '))
    : mode.id === 'anagram' ? pool.filter((w) => !clean(w.w).includes(' '))
      : mode.id === 'search' ? pool.filter((w) => letters(w.w).length >= 3 && letters(w.w).length <= wsLv.size) : pool), [pool, mode, wsLv])
  const [words, setWords] = useKept('words', [])
  const [open, setOpen] = useKept('open', {}) // felfedett elemek
  const [hints, setHints] = useKept('hints', false) // magyar jelentések a lista alatt
  const [guess, setGuess] = useKept('guess', []) // Hangman: a megtippelt betűk
  const [covered, setCovered] = useKept('covered', false) // Hot seat: a következő szó még lefordítva
  const count = mode.id === 'search' ? wsLv.n : mode.n
  const deal = () => { setWords(shuffle(usable).slice(0, count)); setOpen({}); setStage('show') }
  // Kim's game / bingo / mystery állapota
  const [stage, setStage] = useKept('stage', 'show')
  const [gone, setGone] = useKept('gone', []) // Kim's game: az eltüntetett szavak
  const [take, setTake] = useKept('take', 1) // egyszerre hány szó tűnjön el (1–3)
  const [round, setRound] = useKept('round', 1)
  const [called, setCalled] = useKept('called', [])
  // bingo iránya: HU→EN (magyarul mondom, angolt húznak ki) · EN→HU · Definition→EN (az angol definíció oszlopból, ha már megvan)
  const [dir, setDir] = useKept('dir', 'hu')
  const [hideCalled, setHideCalled] = useKept('hideCalled', false)
  const [burst, fire] = useBurst()
  const [srcOpen, setSrcOpen] = useState(false) // a szóforrás panelje (unit, leckék, booster)
  const hasDefs = usable.some((w) => w.d)
  const onCard = (w) => (dir === 'en' ? w.hu : clean(w.w)) // ezt írják a füzetbe
  const clue = (w) => (dir === 'en' ? clean(w.w) : dir === 'def' ? w.d || '—' : w.hu) // ezt mondom / vetítem
  // visszatöltött állapotnál az adatok megérkezéséig nem osztunk új szavakat
  const restoring = useRef(useRestored())
  const dealt = useRef(null) // csak akkor osztunk újra, ha a szókészlet vagy a játék tényleg változott
  useEffect(() => {
    const sig = `${mode.id}|${count}|${usable.map((w) => w.w).join(',')}`
    if (dealt.current === sig) return
    dealt.current = sig
    if (restoring.current) { if (data) restoring.current = false; return }
    setWords(shuffle(usable).slice(0, count)); setOpen({}); setStage('show'); setGone([]); setRound(1); setCalled([]); setGuess([]); setCovered(mode.id === 'taboo')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usable, mode.id, count])

  const reveal = (k) => setOpen((o) => ({ ...o, [k]: true }))
  const next = () => { setWords(shuffle(usable.filter((w) => !words.includes(w))).slice(0, mode.n)); setOpen({}); setGuess([]) }
  const word = words[0]
  // csapatoknál a rácsos játékokban (Anagrams, Gapped words) sorban jönnek a szavak: a soron lévő csapat mondja,
  // a tanár dönt (rossznál lophat a következő csapat), aztán a szó felfedve, és jön a következő csapat a következő szóval
  const grid = mode.id === 'anagram' || mode.id === 'gap'
  const cur = grid && ts.on ? words.findIndex((_, k) => !open[k]) : -1
  useEffect(() => {
    if (!ts.on || !ts.q.done) return
    if (grid && cur >= 0) reveal(cur)
    if (mode.id === 'kim' && stage === 'hidden') { setStage('answer'); fire('yes', gone.map((w) => clean(w.w)).join(' + ')) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ts.q.done])
  const nextTeam = () => ts.next(ts.turn + 1)

  return (
    <FullScreen color={mode.color} onClose={onClose} className="cr-ws">
      <div className="cr-ws__wrap">
        <div className="cr-ws__modes" role="tablist">
          {MODES.map((m) => <button key={m.id} role="tab" aria-selected={mode.id === m.id} className={mode.id === m.id ? 'is-on' : ''} onClick={() => setMode(m)}>{m.label}</button>)}
        </div>
        <PlayAs ts={ts} doc={doc} />
        <div className="cr-ws__src">
          <button className={`cr-ws__srcbtn${srcOpen ? ' is-open' : ''}`} onClick={() => setSrcOpen((o) => !o)} aria-expanded={srcOpen}>
            <b>{unitLabel(unit)}</b>{data?.title && <span>{data.title}</span>}<i>{usable.length} {mode.id === 'kim' ? 'nouns' : 'words'}</i><em aria-hidden>▾</em>
          </button>
          {srcOpen && (
            <div className="cr-ws__panel">
              <div className="cr-ws__units">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => <button key={n} className={unit.includes(n) ? 'is-on' : ''} onClick={() => setUnit(n)}>{n || 'Intro'}</button>)}
              </div>
              <div className="cr-ws__panelrow">
                <span>Words</span>
                {WORD_SRC.map(([v, t]) => <button key={v} className={`cr-ws__chip${src === v ? ' is-on' : ''}`} onClick={() => setSrc(v)}>{t}</button>)}
              </div>
              <div className="cr-ws__panelrow">
                <span>Lessons</span>
                {lessons.map((l) => <button key={l} className={`cr-ws__chip${off.includes(l) ? '' : ' is-on'}`} onClick={() => setOff((o) => (o.includes(l) ? o.filter((x) => x !== l) : [...o, l]))}>{l}</button>)}
              </div>
              {sets.length > 0 && (
                <div className="cr-ws__panelrow">
                  <span>Set</span>
                  {[['all', 'All words'], ...sets.map((x) => [x, x])].map(([v, t]) => <button key={v} className={`cr-ws__chip${set === v ? ' is-on' : ''}`} onClick={() => setSet(v)}>{t}</button>)}
                </div>
              )}
              <div className="cr-ws__panelrow">
                <span>Extra</span>
                <button className={`cr-ws__chip${booster ? ' is-on' : ''}`} onClick={() => setBooster((b) => !b)}>+ booster words</button>
              </div>
              <button className="cr-ws__paneldone" onClick={() => setSrcOpen(false)}>Done</button>
            </div>
          )}
        </div>

        {!data && <p className="cr-ws__msg">Loading words…</p>}
        {data && pool.length > 0 && !usable.length && <p className="cr-ws__msg">No {mode.id === 'kim' ? 'nouns' : 'single words'} here – switch a lesson on.</p>}
        {data && !pool.length && <p className="cr-ws__msg">No words – switch a lesson on.</p>}

        {data && pool.length > 0 && (mode.id === 'anagram' || mode.id === 'gap') && (
          <>
            <p className="cr-ws__title"><Art name={mode.art} className="cr-art" />{mode.id === 'anagram' ? 'Unscramble the letters!' : 'Fill in the missing letters!'}</p>
            {/* a soron lévő csapat és a döntés a rács fölött, hogy kivetítőn is mindig látsszon */}
            {ts.on && cur >= 0 && <div className="cr-ws__turn"><TurnBadge ts={ts} /><Judge ts={ts} shown={false} onShow={() => reveal(cur)} hints={wordHints(words[cur]?.w, words[cur]?.hu)} hintKey={cur} /></div>}
            <ol className="cr-ws__grid">
              {words.map((w, k) => (
                <li key={w.w + k} className={cur === k ? 'is-cur' : ''} style={cur === k ? { '--tc': ts.color(ts.who) } : undefined}>
                  <button onClick={() => (ts.on ? null : reveal(k))}>
                    <i>{k + 1}</i>
                    {mode.id === 'anagram' ? <b style={{ fontSize: `min(2.8rem, ${(24 / clean(w.w).length).toFixed(2)}vw)` }}>{scramble(w.w)}</b> : <Gapped w={w.w} />}
                    <span className={open[k] ? 'is-open' : cur === k ? 'is-who' : ''}>{open[k] ? clean(w.w) : ts.on ? (cur === k ? `${ts.name(ts.who)}’s word` : '…') : 'Show answer'}</span><LvTag w={w} />
                  </button>
                </li>
              ))}
            </ol>
            {ts.on && cur < 0 && ts.q.done && ts.canConvince && <Judge ts={ts} shown />}
            <div className="cr-ws__btns">
              {ts.on && ts.q.done && cur >= 0 && <button className="cr-ws__go" onClick={nextTeam}>Next word · {ts.name((ts.turn + 1) % ts.n)}</button>}
              {ts.on && cur < 0 && <button className="cr-ws__go" onClick={() => ts.setStage('end')}>Finish · who won?</button>}
              <button className={ts.on ? 'cr-ws__ghost' : 'cr-ws__go'} onClick={() => { deal(); ts.next(0) }}>↻ New {mode.n} words</button>
              {!ts.on && <button className="cr-ws__ghost" onClick={() => setOpen(Object.fromEntries(words.map((_, k) => [k, true])))}>Show all answers</button>}
              <button className={`cr-ws__ghost${hints ? ' is-on' : ''}`} onClick={() => setHints((h) => !h)}>Show hints</button>
            </div>
            {hints && <ol className="cr-ws__hints">{words.map((w, k) => <li key={k}>{k + 1}. {w.hu}</li>)}</ol>}
          </>
        )}

        {data && pool.length > 0 && mode.id === 'kim' && (
          <>
            <p className="cr-ws__title"><Art name={mode.art} className="cr-art" />{stage === 'show' ? 'Remember the words!' : stage === 'hidden' ? (gone.length > 1 ? `Which ${gone.length} words are missing?` : 'Which word is missing?') : 'Did you remember?'}{round > 1 && <span className="cr-ws__round">Round {round}</span>}</p>
            <p className="cr-ws__lead">{stage === 'show' ? 'Look at the words for 30 seconds. Then close your eyes!' : stage === 'hidden' ? 'Open your eyes!' : `It was: ${gone.map((w) => clean(w.w)).join(', ')}`}</p>
            {ts.on && stage === 'hidden' && <TurnBadge ts={ts} />}
            {stage === 'show' && <PhaseClock key={`kim-${round}-${words.map((w) => w.w).join()}`} secs={30} label="Look" />}
            <ul className="cr-ws__kim">
              {words.map((w, k) => (
                // a szó helye megmarad (láthatatlanul), a kérdőjel rákerül – így semmi nem ugrál
                <li key={w.w + k} className={gone.includes(w) ? (stage === 'answer' ? 'is-back' : 'is-gone') : ''}>
                  <span className={gone.includes(w) && stage === 'hidden' ? 'is-hid' : ''}>{clean(w.w)}<LvTag w={w} /></span>
                  {gone.includes(w) && stage === 'hidden' && <motion.b className="cr-ws__q" initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 14 }}>?</motion.b>}
                </li>
              ))}
            </ul>
            <div className="cr-ws__btns">
              {stage !== 'hidden' && (
                <span className="cr-ws__seg cr-ws__take" role="group" aria-label="Words to take away">
                  {[1, 2, 3].map((n) => <button key={n} className={take === n ? 'is-on' : ''} onClick={() => setTake(n)}>{n}</button>)}
                </span>
              )}
              {stage !== 'hidden' && (
                <button className="cr-ws__go" onClick={() => {
                  setGone(shuffle(words).slice(0, take)); setStage('hidden'); play('pick')
                  if (stage === 'answer') { setRound((r) => r + 1); if (ts.on) nextTeam() }
                }}>Eyes closed – {stage === 'show' ? (take === 1 ? 'take one away' : `take ${take} away`) : (take === 1 ? 'take another away' : `take ${take} more away`)}</button>
              )}
              {stage === 'hidden' && !ts.on && <button className="cr-ws__go" onClick={() => { setStage('answer'); fire('yes', gone.map((w) => clean(w.w)).join(' + ')) }}>Show answer</button>}
              {stage === 'answer' && <button className="cr-ws__ghost" onClick={() => { setGone([]); setRound(1); deal(); if (ts.on) nextTeam() }}>↻ New words</button>}
            </div>
            {ts.on && stage === 'hidden' && <Judge ts={ts} shown={false} onShow={() => {}} />}
          </>
        )}

        {data && pool.length > 0 && mode.id === 'mystery' && word && (
          <Hangman key={word.w} word={word} guess={guess} setGuess={setGuess} hint={!!open.hu} onHint={() => reveal('hu')} giveUp={!!open.all}
            onGiveUp={() => reveal('all')} onNext={() => { setGuess([]); next() }} fire={fire} ts={ts} />
        )}

        {data && pool.length > 0 && mode.id === 'taboo' && word && (
          <div className="cr-ws__one">
            <Art name={mode.art} className="cr-art cr-ws__cardart" />
            <TurnBadge ts={ts} />
            {!covered && <PhaseClock key={`hot-${word.w}`} secs={60} label="Explain" />}
            <p className="cr-ws__lead">{covered ? 'Next player: sit with your back to the board!' : 'Hot seat: sit with your back to the board. The class explains – in English, without saying the word!'}</p>
            <div className="cr-ws__flip">
              <AnimatePresence mode="wait">
                {covered
                  ? <motion.div key="back" className="cr-ws__back" initial={{ rotateY: -90 }} animate={{ rotateY: 0 }} exit={{ rotateY: 90 }} transition={{ duration: 0.22 }}>Ready?</motion.div>
                  : <motion.div key={word.w} initial={{ rotateY: -90, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                    <p className="cr-ws__big">{clean(word.w)}<LvTag w={word} /></p>
                    <p className="cr-ws__hu is-small">{word.c} · {word.l}</p>
                  </motion.div>}
              </AnimatePresence>
            </div>
            <div className="cr-ws__btns">
              {covered
                ? <button className="cr-ws__go" onClick={() => { setCovered(false); play('pick') }}>Reveal the word</button>
                : <>
                  <button className="cr-ws__go" onClick={() => { if (ts.on) ts.answer(true); else fire('yes', 'Got it!'); ts.pass(); next(); setCovered(true) }}>✓ Got it – next {ts.on ? `· ${ts.name((ts.turn + 1) % ts.n)}` : 'player'}</button>
                  <button className="cr-ws__ghost" onClick={() => { ts.pass(); next(); setCovered(true) }}>✗ Time’s up – next {ts.on ? `· ${ts.name((ts.turn + 1) % ts.n)}` : 'player'}</button>
                  {ts.canConvince && <Convince ts={ts} />}
                  <button className="cr-ws__ghost" onClick={next}>Skip this word</button>
                </>}
            </div>
          </div>
        )}

        {data && pool.length > 0 && mode.id === 'search' && usable.length > 0 && (
          <>
            <p className="cr-ws__title"><Art name={mode.art} className="cr-art" />Find the words!</p>
            <WordSearch words={words} level={wsLevel} setLevel={setWsLevel} clue={wsClue} setClue={setWsClue} onNew={deal} fire={fire} />
          </>
        )}

        {data && pool.length > 0 && mode.id === 'bingo' && (
          <>
            <div className="cr-ws__bar">
              <span className="cr-ws__seg" role="group" aria-label="Direction">
                {[['hu', 'HU → EN'], ['en', 'EN → HU'], ['def', 'Definition → EN']].map(([id, label]) => (
                  <button key={id} className={dir === id ? 'is-on' : ''} disabled={id === 'def' && !hasDefs}
                    title={id === 'def' && !hasDefs ? 'Needs the English definition column of the word list' : undefined}
                    onClick={() => { setDir(id); setCalled([]); setStage('show') }}>{label}</button>
                ))}
              </span>
              <button className={`cr-ws__switch${hideCalled ? ' is-on' : ''}`} role="switch" aria-checked={hideCalled} onClick={() => setHideCalled((h) => !h)}><i />Hide options</button>
            </div>
            {stage === 'show' ? (
              <>
                <p className="cr-ws__lead">Draw a 3 × 3 grid in your notebook and write in 9 of these {dir === 'en' ? 'Hungarian meanings' : 'words'}.</p>
                {!hideCalled ? <ul className="cr-ws__kim is-bingo">{words.map((w, k) => <li key={w.w + k}>{onCard(w)}<LvTag w={w} /></li>)}</ul>
                  : <p className="cr-ws__msg">The word list is hidden.</p>}
                <div className="cr-ws__btns">
                  <button className="cr-ws__go" onClick={() => { setCalled([]); setStage('call') }}>Ready – start calling</button>
                  <button className="cr-ws__ghost" onClick={deal}>↻ Other words</button>
                </div>
              </>
            ) : (
              <>
                <div className="cr-ws__card">
                  <Art name="vocabulary" className="cr-art cr-ws__cardart" />
                  <p className="cr-ws__cardhead">{dir === 'en' ? 'Cross out the Hungarian meaning' : dir === 'def' ? 'Listen to the definition – cross out the word' : 'Cross out the English word'}{called.length > 0 && <span>Word {called.length} of {words.length}</span>}</p>
                  {called.length > 0
                    ? <p className={`cr-ws__clue${dir === 'def' ? ' is-def' : ''}`}>{clue(words[called[called.length - 1]])}</p>
                    : <p className="cr-ws__clue is-wait">Ready?</p>}
                  {called.length > 0 && open[`e${called[called.length - 1]}`] && <p className="cr-ws__answer">{onCard(words[called[called.length - 1]])}</p>}
                </div>
                {!hideCalled && (
                  <ul className="cr-ws__called">
                    {called.slice(0, -1).map((k) => (
                      <li key={k}>
                        <button onClick={() => reveal(`e${k}`)} title="Show the answer">{dir === 'def' ? `#${called.indexOf(k) + 1}` : clue(words[k])}{open[`e${k}`] ? <b> = {onCard(words[k])}</b> : <i> = ?</i>}</button>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="cr-ws__btns">
                  {called.length < words.length
                    ? <button className="cr-ws__go" onClick={() => { const left = words.map((_, k) => k).filter((k) => !called.includes(k)); setCalled([...called, left[Math.floor(Math.random() * left.length)]]); play('pick') }}>{called.length ? 'Next word' : 'First word'} ({called.length}/{words.length})</button>
                    : <span className="cr-ws__msg">All words called.</span>}
                  {called.length > 0 && <button className="cr-ws__ghost" onClick={() => reveal(`e${called[called.length - 1]}`)}>Show answer</button>}
                  <button className="cr-ws__ghost" onClick={() => setStage('show')}>Back to the list</button>
                </div>
              </>
            )}
          </>
        )}
      </div>
      <TeamScore ts={ts} turns={['anagram', 'gap', 'kim', 'mystery', 'taboo'].includes(mode.id)} doc={doc} day={day} game={`Word games · ${mode.label}`} onWin={onWin} />
        {burst}
    </FullScreen>
  )
}

// ───────────── Hangman ─────────────
// a betűket a tanár kattintja (vagy gépeli) az osztály tippjei alapján; minden rossz betű egy újabb vonal a rajzon
const PARTS = [
  ['gal', 'M20 200 H130'], ['gal', 'M50 200 V20'], ['gal', 'M50 20 H140'], ['gal', 'M50 55 L85 20'], ['gal', 'M140 20 V45'],
  ['head'], ['man', 'M140 95 V145'], ['man', 'M140 108 L115 130'], ['man', 'M140 108 L165 130'], ['man', 'M140 145 L120 180'], ['man', 'M140 145 L160 180'],
]
const LIVES = PARTS.length
const ABC = 'abcdefghijklmnopqrstuvwxyz'.split('')
// csapatoknál: a csapatok felváltva mondanak egy betűt; rossz betű → a következő csapat jön;
// aki kitalálja (az utolsó betűvel vagy kimondja a szót), az kapja a pontot
function Hangman({ word, guess, setGuess, hint, onHint, giveUp, onGiveUp, onNext, fire, ts }) {
  const w = clean(word.w)
  const letters = [...new Set(w.toLowerCase().split('').filter((c) => /[a-z]/.test(c)))]
  const miss = guess.filter((c) => !letters.includes(c)).length
  const won = letters.every((c) => guess.includes(c))
  const lost = !won && (miss >= LIVES || giveUp)
  const over = won || lost
  const pick = (c) => {
    if (over || guess.includes(c)) return
    const g = [...guess, c]
    setGuess(g)
    const hit = letters.includes(c)
    play(hit ? 'pick' : 'tick')
    if (hit && letters.every((x) => g.includes(x))) { if (ts.on) ts.answer(true); else fire('yes', w) }
    else if (!hit && g.filter((x) => !letters.includes(x)).length >= LIVES) fire('oops', w)
    else if (!hit && ts.on) ts.pass()
  }
  // a soron lévő csapat kimondja a szót: jó → pont, minden betű felfedve
  const said = () => { setGuess([...new Set([...guess, ...letters])]); if (ts.on) ts.answer(true); else fire('yes', w) }
  const pickRef = useRef(pick); pickRef.current = pick
  useEffect(() => {
    const k = (e) => {
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return
      if (/^[a-z]$/i.test(e.key)) { e.preventDefault(); pickRef.current(e.key.toLowerCase()) }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])
  return (
    <div className="cr-hm">
      <div className="cr-hm__fig">
        <span className="cr-hm__left">{over ? (won ? '★' : '✗') : `${LIVES - miss} left`}</span>
        <svg viewBox="0 0 190 215" aria-label={`${miss} of ${LIVES} wrong letters`}>
          {PARTS.slice(0, Math.min(miss, LIVES)).map(([kind, d], k) => (kind === 'head'
            ? <motion.g key={k} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={{ originX: '140px', originY: '70px' }} transition={{ type: 'spring', stiffness: 300, damping: 14 }}>
              <circle cx="140" cy="70" r="25" className="man" fill="#fff" />
              {lost ? <><path d="M128 63 l7 7 M135 63 l-7 7 M145 63 l7 7 M152 63 l-7 7" className="man" style={{ strokeWidth: 3 }} /><path d="M130 84 q10 -8 20 0" className="man" style={{ strokeWidth: 3 }} /></>
                : <><circle cx="131" cy="66" r="3.2" className="face" /><circle cx="149" cy="66" r="3.2" className="face" /><path d={miss >= LIVES - 2 ? 'M131 82 q9 -6 18 0' : 'M131 78 q9 7 18 0'} className="man" style={{ strokeWidth: 3 }} /></>}
            </motion.g>
            : <motion.path key={k} d={d} className={kind} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45, ease: 'easeOut' }} />))}
          {won && <motion.g initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}><Art name="party" className="cr-art" x="65" y="70" width="60" height="60" /></motion.g>}
        </svg>
      </div>
      <div className="cr-hm__main">
        <TurnBadge ts={ts} />
        <p className="cr-ws__lead">Guess the letters! <small>{w.includes(' ') ? `${w.split(' ').length} words · ` : ''}{word.c}</small></p>
        <p className="cr-hm__word">
          {w.split(' ').map((part, p) => (
            <span key={p}>
              {part.split('').map((c, k) => {
                const isL = /[a-z]/i.test(c)
                const show = !isL || guess.includes(c.toLowerCase()) || over
                return <i key={k} className={`${isL ? '' : 'is-sym'}${show && isL && !guess.includes(c.toLowerCase()) ? ' is-miss' : ''}`}>
                  <AnimatePresence>{show && <motion.span initial={{ y: -18, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{c}</motion.span>}</AnimatePresence>
                </i>
              })}
            </span>
          ))}
        </p>
        {hint && <p className="cr-ws__hu">„{word.hu}”<LvTag w={word} /></p>}
        {over && <p className={`cr-hm__end${won ? ' is-win' : ''}`}>{won ? 'Well done!' : 'The word was…'}</p>}
        {!over && (
          <div className="cr-hm__keys">
            {ABC.map((c) => <button key={c} onClick={() => pick(c)} disabled={guess.includes(c)} className={guess.includes(c) ? (letters.includes(c) ? 'is-hit' : 'is-miss') : ''}>{c}</button>)}
          </div>
        )}
        <div className="cr-ws__btns">
          {over
            ? <button className="cr-ws__go" data-swipe-next onClick={() => { if (ts.on) ts.pass(); onNext() }}>Next word{ts.on ? ` · ${ts.name((ts.turn + 1) % ts.n)}` : ' →'}</button>
            : <>
              <button className="cr-ws__go" onClick={said}>{ts.on ? `${ts.name(ts.who)} said the word ✓` : 'They said the word ✓'}</button>
              {!hint && <button className="cr-ws__ghost" onClick={onHint}>Show hints</button>}
              <button className="cr-ws__ghost" onClick={() => { onGiveUp(); fire('oops', w) }}>Show answer</button>
              <button className="cr-ws__ghost" onClick={onNext}>Skip word</button>
            </>}
        </div>
      </div>
    </div>
  )
}
