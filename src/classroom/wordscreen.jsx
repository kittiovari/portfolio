import { useEffect, useMemo, useRef, useState } from 'react'
import { useKept, useOnChange, useRestored } from './gamesave.jsx'
import { Art } from './art.jsx'
import { useBurst } from './celebrate.jsx'
import { FullScreen, play } from './ui.jsx'
import { unitOn, unitsSorted } from './quizlet.js'
import { useGameData } from './teamgame.jsx'
import { TeamScore } from './teamscore.jsx'
import './wordscreen.css'

// Szóképernyő a kivetítőre a unit szólistájából: Anagrams, Gapped words, Kim's game, Mystery word, Hot seat, Notebook bingo.
// Szűrhető leckékre, a booster szavak bekapcsolhatók, és az előző unit szavai bekeverhetők (ismétlés).
const MODES = [
  // minden játéknak saját háttérszíne és illusztrációja
  { id: 'anagram', label: 'Anagrams', n: 8, color: '#5B3A8C', art: 'creative' },
  { id: 'gap', label: 'Gapped words', n: 8, color: '#1F6B6B', art: 'writing' },
  { id: 'kim', label: 'Kim’s game', n: 8, color: '#8C4A1F', art: 'question' },
  { id: 'mystery', label: 'Mystery word', n: 1, color: '#2B3F8C', art: 'question' },
  { id: 'taboo', label: 'Hot seat', n: 1, color: '#A0384E', art: 'seat' },
  { id: 'bingo', label: 'Notebook bingo', n: 16, color: '#1F4E79', art: 'vocabulary' },
]
const unitNo = (name) => Number(String(name || '').match(/(\d{1,2})/)?.[1]) || null
const shuffle = (a) => [...a].sort(() => Math.random() - 0.5)
const clean = (w) => String(w).replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s+/g, ' ').trim()

function scramble(w) {
  const word = clean(w).toUpperCase()
  return word.split(' ').map((p) => {
    if (p.length < 3) return p
    let s = p
    for (let k = 0; k < 8 && s === p; k++) s = shuffle(p.split('')).join('')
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
  const units = [...new Set(unitsSorted(doc).map((u) => unitNo(u.name)).filter((n) => n >= 0 && n <= 8))]
  const now = unitNo(unitOn(doc, day)?.name)
  const [unit, setUnit] = useKept('unit', now >= 0 && now <= 8 ? now : units[units.length - 1] || 1)
  const [data] = useGameData(unit)
  const [prev] = useGameData(unit > 0 ? unit - 1 : null)
  const [mode, setMode] = useKept('mode', () => MODES.find((m) => m.id === initialMode) || MODES[0])
  const [booster, setBooster] = useKept('booster', false)
  const [mix, setMix] = useKept('mix', false)
  const lessons = [...new Set((data?.words || []).map((w) => w.l))]
  const [off, setOff] = useKept('off', [])
  useOnChange(unit, () => setOff([]))
  const pool = useMemo(() => {
    const mine = (data?.words || []).filter((w) => !off.includes(w.l) && (booster || !w.x))
    const old = mix ? (prev?.words || []).filter((w) => !w.x) : []
    return [...mine, ...shuffle(old).slice(0, Math.ceil(mine.length / 3))]
  }, [data, prev, off, booster, mix])

  // Kim's game: csak (egyszavas) főnevek – ezeket könnyű megjegyezni; Anagrams: többszavas kifejezések nélkül
  const usable = useMemo(() => (mode.id === 'kim' ? pool.filter((w) => w.c === 'noun' && !clean(w.w).includes(' '))
    : mode.id === 'anagram' ? pool.filter((w) => !clean(w.w).includes(' ')) : pool), [pool, mode])
  const [words, setWords] = useKept('words', [])
  const [open, setOpen] = useKept('open', {}) // felfedett elemek
  const [hints, setHints] = useKept('hints', false) // magyar jelentések a lista alatt
  const deal = () => { setWords(shuffle(usable).slice(0, mode.n)); setOpen({}); setStage('show') }
  // Kim's game / bingo / mystery állapota
  const [stage, setStage] = useKept('stage', 'show')
  const [gone, setGone] = useKept('gone', []) // Kim's game: az eltüntetett szavak
  const [take, setTake] = useKept('take', 1) // egyszerre hány szó tűnjön el (1–3)
  const [round, setRound] = useKept('round', 1)
  const [called, setCalled] = useKept('called', [])
  const [letters, setLetters] = useKept('letters', 0)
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
    const sig = `${mode.id}|${usable.map((w) => w.w).join(',')}`
    if (dealt.current === sig) return
    dealt.current = sig
    if (restoring.current) { if (data && (unit === 0 || prev)) restoring.current = false; return }
    setWords(shuffle(usable).slice(0, mode.n)); setOpen({}); setStage('show'); setGone([]); setRound(1); setCalled([]); setLetters(0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usable, mode.id])

  const reveal = (k) => setOpen((o) => ({ ...o, [k]: true }))
  const next = () => { setWords(shuffle(usable.filter((w) => !words.includes(w))).slice(0, mode.n)); setOpen({}); setLetters(0) }
  const word = words[0]

  return (
    <FullScreen color={mode.color} onClose={onClose} className="cr-ws">
      <div className="cr-ws__wrap">
        <div className="cr-ws__modes" role="tablist">
          {MODES.map((m) => <button key={m.id} role="tab" aria-selected={mode.id === m.id} className={mode.id === m.id ? 'is-on' : ''} onClick={() => setMode(m)}>{m.label}</button>)}
        </div>
        <div className="cr-ws__src">
          <button className={`cr-ws__srcbtn${srcOpen ? ' is-open' : ''}`} onClick={() => setSrcOpen((o) => !o)} aria-expanded={srcOpen}>
            <b>{unit ? `Unit ${unit}` : 'Intro'}</b>{data?.title && <span>{data.title}</span>}<i>{usable.length} {mode.id === 'kim' ? 'nouns' : 'words'}</i><em aria-hidden>▾</em>
          </button>
          {srcOpen && (
            <div className="cr-ws__panel">
              <div className="cr-ws__units">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => <button key={n} className={unit === n ? 'is-on' : ''} onClick={() => setUnit(n)}>{n || 'Intro'}</button>)}
              </div>
              <div className="cr-ws__panelrow">
                <span>Lessons</span>
                {lessons.map((l) => <button key={l} className={`cr-ws__chip${off.includes(l) ? '' : ' is-on'}`} onClick={() => setOff((o) => (o.includes(l) ? o.filter((x) => x !== l) : [...o, l]))}>{l}</button>)}
              </div>
              <div className="cr-ws__panelrow">
                <span>Extra</span>
                <button className={`cr-ws__chip${booster ? ' is-on' : ''}`} onClick={() => setBooster((b) => !b)}>+ booster words</button>
                {unit > 1 && <button className={`cr-ws__chip${mix ? ' is-on' : ''}`} onClick={() => setMix((b) => !b)}>Mix in Unit {unit - 1}</button>}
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
            <ol className="cr-ws__grid">
              {words.map((w, k) => (
                <li key={w.w + k}>
                  <button onClick={() => reveal(k)}>
                    <i>{k + 1}</i>
                    {mode.id === 'anagram' ? <b style={{ fontSize: `min(2.8rem, ${(24 / clean(w.w).length).toFixed(2)}vw)` }}>{scramble(w.w)}</b> : <Gapped w={w.w} />}
                    <span className={open[k] ? 'is-open' : ''}>{open[k] ? clean(w.w) : 'Show answer'}</span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="cr-ws__btns">
              <button className="cr-ws__go" onClick={deal}>↻ New {mode.n} words</button>
              <button className="cr-ws__ghost" onClick={() => setOpen(Object.fromEntries(words.map((_, k) => [k, true])))}>Show all answers</button>
              <button className={`cr-ws__ghost${hints ? ' is-on' : ''}`} onClick={() => setHints((h) => !h)}>Show hints</button>
            </div>
            {hints && <ol className="cr-ws__hints">{words.map((w, k) => <li key={k}>{k + 1}. {w.hu}</li>)}</ol>}
          </>
        )}

        {data && pool.length > 0 && mode.id === 'kim' && (
          <>
            <p className="cr-ws__title"><Art name={mode.art} className="cr-art" />{stage === 'show' ? 'Remember the words!' : stage === 'hidden' ? (gone.length > 1 ? `Which ${gone.length} words are missing?` : 'Which word is missing?') : 'Did you remember?'}{round > 1 && <span className="cr-ws__round">Round {round}</span>}</p>
            <p className="cr-ws__lead">{stage === 'show' ? 'Look at the words for 30 seconds. Then close your eyes!' : stage === 'hidden' ? 'Open your eyes!' : `It was: ${gone.map((w) => clean(w.w)).join(', ')}`}</p>
            <ul className="cr-ws__kim">
              {words.map((w, k) => (
                <li key={w.w + k} className={gone.includes(w) ? (stage === 'answer' ? 'is-back' : 'is-gone') : ''}>{gone.includes(w) && stage === 'hidden' ? '?' : clean(w.w)}</li>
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
                  const mix = shuffle(words)
                  setGone(shuffle(mix).slice(0, take)); setWords(mix); setStage('hidden'); play('pick')
                  if (stage === 'answer') setRound((r) => r + 1)
                }}>Eyes closed – {stage === 'show' ? (take === 1 ? 'take one away' : `take ${take} away`) : (take === 1 ? 'take another away' : `take ${take} more away`)}</button>
              )}
              {stage === 'hidden' && <button className="cr-ws__go" onClick={() => { setStage('answer'); fire('yes', gone.map((w) => clean(w.w)).join(' + ')) }}>Show answer</button>}
              {stage === 'answer' && <button className="cr-ws__ghost" onClick={() => { setGone([]); setRound(1); deal() }}>↻ New words</button>}
            </div>
          </>
        )}

        {data && pool.length > 0 && mode.id === 'mystery' && word && (
          <div className="cr-ws__one">
            <Art name={mode.art} className="cr-art cr-ws__cardart" />
            <p className="cr-ws__lead">Guess the word! <small>{clean(word.w).replace(/[^ ]/g, '').length ? `${clean(word.w).split(' ').length} words · ` : ''}{word.c}</small></p>
            <p className="cr-ws__mystery">
              {(() => {
                let idx = 0
                return clean(word.w).split(' ').map((part, p) => (
                  <span key={p} className="cr-ws__mword">
                    {part.split('').map((c, k) => { const i = idx++; return <span key={k}>{open.all || i < letters ? c : ''}</span> })}
                  </span>
                ))
              })()}
            </p>
            {open.hu && <p className="cr-ws__hu">„{word.hu}”</p>}
            <div className="cr-ws__btns">
              <button className="cr-ws__go" onClick={() => setLetters((n) => n + 1)} disabled={open.all}>Show a letter</button>
              <button className="cr-ws__ghost" onClick={() => reveal('hu')}>Show hints</button>
              <button className="cr-ws__ghost" onClick={() => { reveal('all'); fire('yes') }}>Show answer</button>
              <button className="cr-ws__ghost" onClick={next}>Next word →</button>
            </div>
          </div>
        )}

        {data && pool.length > 0 && mode.id === 'taboo' && word && (
          <div className="cr-ws__one">
            <Art name={mode.art} className="cr-art cr-ws__cardart" />
            <p className="cr-ws__lead">Hot seat: sit with your back to the board. The class explains – in English, without saying the word!</p>
            <p className="cr-ws__big">{clean(word.w)}</p>
            <p className="cr-ws__hu is-small">{word.c} · {word.l}</p>
            <div className="cr-ws__btns">
              <button className="cr-ws__go" onClick={() => { fire('yes', 'Got it!'); next() }}>✓ Got it – next word</button>
              <button className="cr-ws__ghost" onClick={next}>Skip</button>
            </div>
          </div>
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
                {!hideCalled ? <ul className="cr-ws__kim is-bingo">{words.map((w, k) => <li key={w.w + k}>{onCard(w)}</li>)}</ul>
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
      <TeamScore doc={doc} day={day} game={`Word games · ${mode.label}`} onWin={onWin} />
        {burst}
    </FullScreen>
  )
}
