import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FullScreen, play } from './ui.jsx'
import { Art } from './art.jsx'
import Avatar from './Avatar.jsx'
import { useGameData } from './teamgame.jsx'
import { LvTag, WORD_SRC, useWordData } from './wordsrc.jsx'
import { GameStart, Judge, TEAMS, TeamScore, PhaseClock, TurnBadge, nextLabel, unitLabel, useCurrentUnit, useTeamScore, useUnits, useUsed, wordHints } from './teamscore.jsx'
import { Finale, useBurst } from './celebrate.jsx'
import { useKept, useOnChange } from './gamesave.jsx'
import { isAbsent, projName, sortStudents } from './model.js'
import './textgames.css'
import './gamesetup.css'

// Szöveges és csapatjátékok a kivetítőre (nyomtatás nélkül):
// Gapped text, Sentence order, Dictogloss, Sentence race, Sentence auction, Verb tennis, Stress patterns, Chain story, 3-minute story.
// Az adatok (leckeszövegek, mondatbank, szólista, rendhagyó igék) a szerverről jönnek (/api/curriculum?games=n).

const UNITS = [0, 1, 2, 3, 4, 5, 6, 7, 8]
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

// a mondatok (a „8.15” típusú számokat nem vágja szét; párbeszédben az „A:” / „B:” új mondat)
export const sentencesOf = (t) => String(t || '').replace(/\s+/g, ' ').trim().split(/(?<=[.!?]["”’)]?)\s+(?=["“‘(]?[A-Z0-9])|\s+(?=[AB]: )/).map((s) => s.trim()).filter(Boolean)

// a szólista szavai a szövegben (toldalékkal együtt), hosszabbak előbb – ezek lesznek a hiányok / kulcsszavak
const cleanWord = (w) => w.replace(/\(.*?\)/g, '').replace(/\b(sth|sb|something|somebody|someone|your|my)\b/g, '').replace(/\s+/g, ' ').trim()
function vocabIn(text, words) {
  const hu = {}
  words.forEach((w) => { const c = cleanWord(w.w); if (!hu[c.toLowerCase()]) hu[c.toLowerCase()] = w.hu })
  const list = Object.keys(hu).filter((w) => w.length > 2 && !/[/…]/.test(w)).sort((a, b) => b.length - a.length)
  const hits = []
  for (const w of list) {
    const stem = w.length > 4 && /e$/.test(w) ? `${esc(w.slice(0, -1))}(?:e|es|ed|ing)` : `${esc(w)}(?:s|es|d|ed|ing)?`
    const re = new RegExp(`\\b${stem}\\b`, 'gi')
    let m
    while ((m = re.exec(text))) {
      const s = m.index, e = s + m[0].length
      if (!hits.some((h) => s < h.e && e > h.s)) hits.push({ s, e, w: m[0], hu: hu[w], key: w })
    }
  }
  return hits.sort((a, b) => a.s - b.s)
}
const STOP = new Set('their there these those which would could should about after before because people always really little other again every never thousands'.split(' '))
function makeGaps(text, words, n) {
  const vocab = vocabIn(text, words)
  let pick = shuffle(vocab).slice(0, n)
  if (pick.length < n) {
    const re = /[A-Za-z][a-z']{5,}/g
    let m; const more = []
    while ((m = re.exec(text))) {
      const s = m.index, e = s + m[0].length
      if (!STOP.has(m[0].toLowerCase()) && !pick.some((h) => s < h.e && e > h.s)) more.push({ s, e, w: m[0] })
    }
    pick = [...pick, ...shuffle(more).slice(0, n - pick.length)]
  }
  pick.sort((a, b) => a.s - b.s)
  const parts = []; let at = 0
  pick.forEach((h, k) => { if (h.s > at) parts.push({ t: text.slice(at, h.s) }); parts.push({ gap: k, w: h.w, hu: h.hu }); at = h.e })
  if (at < text.length) parts.push({ t: text.slice(at) })
  return { parts, answers: pick.map((h) => h.w) }
}

// felolvasás a böngésző brit hangjával – kikapcsolható (akkor a tanár olvas fel); a választott hang és sebesség a gépen marad
const synth = typeof window !== 'undefined' ? window.speechSynthesis : null
const VKEY = 'cr-voice'
const loadVoice = () => { try { return { on: true, name: '', rate: 0.8, ...JSON.parse(localStorage.getItem(VKEY) || '{}') } } catch { return { on: true, name: '', rate: 0.8 } } }
const britVoices = () => (synth ? synth.getVoices().filter((x) => /^en[-_]GB/i.test(x.lang)) : [])
function speak(text, voice, onEnd) {
  if (!synth) { onEnd?.(); return false }
  synth.cancel()
  const u = new SpeechSynthesisUtterance(String(text).replace(/\b[AB]: /g, ''))
  u.lang = 'en-GB'; u.rate = voice?.rate || 0.8
  const v = britVoices()
  if (v.length) u.voice = v.find((x) => x.name === voice?.name) || v.find((x) => /female|libby|sonia|serena|kate/i.test(x.name)) || v[0]
  u.onend = () => onEnd?.(); u.onerror = () => onEnd?.()
  synth.speak(u)
  return true
}
function useVoice() {
  const [voice, setVoice] = useState(loadVoice)
  const [list, setList] = useState(britVoices)
  useEffect(() => {
    if (!synth) return
    const up = () => setList(britVoices())
    up(); synth.addEventListener?.('voiceschanged', up)
    return () => synth.removeEventListener?.('voiceschanged', up)
  }, [])
  const set = (patch) => setVoice((v) => { const n = { ...v, ...patch }; try { localStorage.setItem(VKEY, JSON.stringify(n)) } catch { /* */ } return n })
  return { ...voice, on: voice.on && !!synth && list.length > 0, has: !!synth && list.length > 0, list, set }
}
// a beállítóban: gépi hang vagy a tanár olvas; hang, sebesség, hangpróba
function VoicePick({ v, sample }) {
  const [testing, setTesting] = useState(false)
  if (!v.has) return <p className="cr-tx__none is-how">No British voice on this computer – you read it aloud.</p>
  const cur = v.list.find((x) => x.name === v.name) || v.list.find((x) => /female|libby|sonia|serena|kate/i.test(x.name)) || v.list[0]
  return (
    <>
      <Chips label="Reader" how items={[[true, <><Art name="speaker" className="cr-art cr-art--xs" /> Browser voice</>], [false, <><Art name="teacher" className="cr-art cr-art--xs" /> I’ll read it</>]]} on={v.on} set={(on) => v.set({ on })} />
      {v.on && (
        <div className="cr-cm__row is-how">
          <span className="cr-cm__lbl">Voice</span>
          {v.list.length > 1
            ? <select className="cr-tx__select" value={cur?.name || ''} onChange={(e) => v.set({ name: e.target.value })}>{v.list.map((x) => <option key={x.name} value={x.name}>{x.name.replace(/^(Microsoft|Google) /, '').replace(/ Online \(Natural\)/, '')}</option>)}</select>
            : <span className="cr-tx__none">{v.list[0]?.name}</span>}
          {[[0.8, 'Slow'], [0.95, 'Normal']].map(([r, t]) => <button key={r} className={`cr-cm__chip${v.rate === r ? ' is-on' : ''}`} onClick={() => v.set({ rate: r })}>{t}</button>)}
          <button className="cr-cm__chip" onClick={() => { if (testing) { synth.cancel(); setTesting(false); return } setTesting(true); speak(sample, v, () => setTesting(false)) }}>{testing ? '■ Stop' : '▶ Try the voice'}</button>
        </div>
      )}
    </>
  )
}

// visszaszámláló; a lejáratkor a hívó kap jelzést (onEnd)
function useCountdown(total, onEnd) {
  const [left, setLeft] = useState(total)
  const [run, setRun] = useState(false)
  const end = useRef(onEnd); end.current = onEnd
  useEffect(() => { setLeft(total); setRun(false) }, [total])
  useEffect(() => {
    if (!run) return
    const id = setInterval(() => setLeft((l) => {
      if (l <= 1) { setRun(false); setTimeout(() => end.current?.(), 0); return 0 }
      if (l <= 4) play('tick')
      return l - 1
    }), 1000)
    return () => clearInterval(id)
  }, [run])
  return { left, run, start: () => { if (left === 0) setLeft(total); setRun(true) }, pause: () => setRun(false), reset: () => { setLeft(total); setRun(false) }, restart: () => { setLeft(total); setRun(true) } }
}
export function Clock({ left, total, size = 'md' }) {
  const r = 46, c = 2 * Math.PI * r
  const low = left <= Math.max(3, total * 0.2)
  return (
    <span className={`cr-tx__clock is-${size}${low ? ' is-low' : ''}${left === 0 ? ' is-up' : ''}`}>
      <svg viewBox="0 0 100 100" aria-hidden><circle cx="50" cy="50" r={r} className="bg" /><circle cx="50" cy="50" r={r} className="fg" style={{ strokeDasharray: c, strokeDashoffset: c * (1 - left / total) }} /></svg>
      <b>{total >= 60 ? mmss(left) : left}</b>
    </span>
  )
}

// a játék unitjai: bármelyik unitok együtt (alapból a mostani)
function useUnit(doc, day) {
  return useUnits(useCurrentUnit(doc, day))
}
export function Chips({ label, items, on, set, wide, how }) {
  return (
    <div className={`cr-cm__row${wide ? ' cr-tx__wide' : ''}${how ? ' is-how' : ''}`}>
      {label && <span className="cr-cm__lbl">{label}</span>}
      {items.map(([v, t]) => <button key={String(v)} className={`cr-cm__chip${(Array.isArray(on) ? on.includes(v) : on === v) ? ' is-on' : ''}`} onClick={() => set(v)}>{t}</button>)}
    </div>
  )
}
const unitItems = UNITS.map((u) => [u, u === 0 ? 'Intro' : String(u)])
export function Head({ art, title, lead }) {
  return (
    <header className="cr-cm__head">
      <motion.span className="cr-tx__art" initial={{ scale: 0.5, rotate: -14 }} animate={{ scale: 1, rotate: -6 }} transition={{ type: 'spring', stiffness: 260, damping: 13 }}><Art name={art} className="cr-art" /></motion.span>
      <p className="cr-full__kicker">{title}</p>
      {lead && <p className="cr-cm__lead">{lead}</p>}
    </header>
  )
}
// a unit szövegei (leckénként 1–2 változat); ✓ jelzi, melyik volt már ezzel az osztállyal (és mikor)
const textId = (t) => `${t.l}·${t.title}`
const shortDay = (d) => { const [, m, dd] = String(d).split('-').map(Number); return m ? `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]} ${dd}` : '' }
function TextPick({ texts, sel, set, used = {} }) {
  if (!texts.length) return <p className="cr-tx__none">No texts for this unit yet – pick another unit.</p>
  return (
    <div className="cr-cm__row cr-tx__wide">
      <span className="cr-cm__lbl">Text</span>
      {texts.map((t, k) => {
        const u = used[textId(t)]
        return (
          <button key={k} className={`cr-cm__chip${sel === k ? ' is-on' : ''}${u ? ' is-used' : ''}`} onClick={() => set(k)} title={u ? `Already used with this class on ${shortDay(u)}` : undefined}>
            {t.l} · {t.title}{u && <span className="cr-tx__usedmark">✓ {shortDay(u)}</span>}
          </button>
        )
      })}
    </div>
  )
}
// a szövegek; az első még nem használt szöveg az alapértelmezett
function useTexts(unit, game) {
  const [data] = useGameData(unit)
  const texts = useMemo(() => data?.texts || [], [data])
  const [used, markUsed] = useUsed(game)
  const firstNew = () => Math.max(0, texts.findIndex((t) => !used[textId(t)]))
  const [sel, setSel] = useKept('sel', null)
  useOnChange(unit, () => setSel(null))
  const cur = sel == null ? firstNew() : Math.min(sel, Math.max(0, texts.length - 1))
  return [data, texts, cur, setSel, used, (t) => markUsed(textId(t))]
}
const Kbd = () => <kbd>Space</kbd>
function useSpace(fn, on = true) {
  const f = useRef(fn); f.current = fn
  useEffect(() => {
    if (!on) return
    const k = (e) => {
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return
      if (e.code === 'Space' || e.code === 'ArrowRight') { e.preventDefault(); f.current() }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [on])
}

// ───────────── Gapped text ─────────────
function GappedText({ doc, day, onClose, onWin }) {
  const [unit, setUnit] = useUnit(doc, day)
  const [data, texts, sel, setSel, used, markUsed] = useTexts(unit, 'gaptext')
  const [n, setN] = useKept('n', 8)
  const [game, setGame] = useKept('game', null) // { t, parts, answers }
  const [shown, setShown] = useKept('shown', 0)
  const [hints, setHints] = useKept('hints', false)
  const [bank, setBank] = useKept('bank', [])
  const [burst, fire] = useBurst()
  const ts = useTeamScore(doc, day, { forms: ['class', 'teams', 'pairs', 'alone'], steal: true, convince: true })
  const start = () => {
    const t = texts[sel]; const g = makeGaps(t.text, data.words, n)
    setGame({ t, ...g }); setBank(shuffle(g.answers)); setShown(0); setHints(false); markUsed(t); ts.start()
  }
  // csapatoknál résenként: a soron lévő csapat mondja a szót, a tanár dönt (rossznál lophat a következő), aztán felfedjük
  useEffect(() => { if (ts.on && ts.q.done && game && shown < game.answers.length) setShown((k) => k + 1) }, [ts.q.done]) // eslint-disable-line react-hooks/exhaustive-deps
  const next = () => {
    if (!game || shown >= game.answers.length) return
    const k = shown + 1; setShown(k)
    if (k === game.answers.length) fire('yes', 'All done!')
  }
  useSpace(next, !!game && !ts.on)
  if (!game) {
    return (
      <FullScreen color="#24557F" onClose={onClose} className="cr-cm cr-tx">
        <div className="cr-cm__setup">
          <Head art="reading" title="Gapped text" lead="A short text with missing words. Teams fill in the gaps – then we check them one by one." />
          <Chips label="Units" items={unitItems} on={unit} set={setUnit} />
          <TextPick texts={texts} sel={sel} set={setSel} used={used} />
          <Chips label="Gaps" items={[[5, '5'], [8, '8'], [10, '10']]} on={n} set={setN} />
          <GameStart ts={ts} doc={doc} />
          <button className="cr-cm__go" disabled={!texts.length} onClick={start}>{data ? 'Start' : 'Loading…'}</button>
        </div>
      </FullScreen>
    )
  }
  const all = shown >= game.answers.length
  return (
    <FullScreen color="#24557F" onClose={onClose} className="cr-cm cr-tx">
      <div className="cr-tx__play">
        <p className="cr-tx__top">{game.t.l} · {game.t.title}</p>
        <AnimatePresence>
          {hints && (
            <motion.div className="cr-tx__bank" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {bank.map((w, k) => <span key={k} className={game.answers.slice(0, shown).includes(w) ? 'is-used' : ''}>{w}</span>)}
            </motion.div>
          )}
        </AnimatePresence>
        <div className="cr-tx__paper">
          {game.parts.map((p, k) => (p.t != null
            ? <span key={k}>{p.t}</span>
            : (
              <span key={k} className={`cr-tx__gap${p.gap < shown ? ' is-open' : ''}`} style={{ minWidth: `${Math.max(3, p.w.length * 0.62)}em` }}>
                <i>{p.gap + 1}</i>
                {p.gap < shown && <motion.b initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 16 }}>{p.w}{p.hu && <small className="cr-tx__hu">{p.hu}</small>}</motion.b>}
              </span>
            )))}
        </div>
        <div className="cr-cm__btns">
          {ts.on && !all && !ts.q.done && <><TurnBadge ts={ts} /><span className="cr-cm__ask">Gap {shown + 1}?</span></>}
          {ts.on && !all && !ts.q.done && <Judge ts={ts} shown={false} onShow={() => {}} showLabel={`Show answer ${shown + 1}`} hints={wordHints(game.parts.find((p) => p.gap === shown)?.w, game.parts.find((p) => p.gap === shown)?.hu)} hintKey={shown} />}
          {ts.on && ts.q.done && ts.canConvince && <Judge ts={ts} shown />}
          {ts.on && ts.q.done && !all && <button className="cr-cm__go" onClick={() => ts.next(ts.turn + 1)}>Gap {shown + 1}{nextLabel(ts, ts.turn + 1)}</button>}
          {ts.on && all && <button className="cr-cm__go" onClick={() => ts.setStage('end')}>Finish · who won?</button>}
          {!ts.on && !all && <button className="cr-cm__go" onClick={next}>Show answer {shown + 1} <Kbd /></button>}
          {!ts.on && !all && <button className="cr-tx__soft" onClick={() => { setShown(game.answers.length); fire('yes', 'All answers') }}>Show all answers</button>}
          <button className="cr-tx__soft" onClick={() => setHints((h) => !h)}>{hints ? 'Hide hints' : 'Show hints'}</button>
          {all && <button className="cr-cm__go" onClick={start}>↻ New gaps</button>}
          <button className="cr-cm__ghost" onClick={() => setGame(null)}>Settings</button>
        </div>
      </div>
      <TeamScore ts={ts} turns doc={doc} day={day} game="Gapped text" onWin={onWin} />
      {burst}
    </FullScreen>
  )
}

// ───────────── Sentence order ─────────────
// a soron lévő csapat mondja a sorrendet, a tanár a kártyákra kattintva rakja ki; Check → jó sorrend = pont, aztán a másik csapat jön egy új szöveggel
function SentenceOrder({ doc, day, onClose, onWin }) {
  const [unit, setUnit] = useUnit(doc, day)
  const [data, texts, sel, setSel, used, markUsed] = useTexts(unit, 'order')
  const ts = useTeamScore(doc, day, { forms: ['class', 'teams', 'pairs', 'alone'], steal: true })
  const [game, setGame] = useKept('game', null) // { t, sents: [{ k, s }], mixed: [{ k, s, letter }] }
  const [built, setBuilt] = useKept('built', []) // a kirakott mondatok (k) sorban
  const [check, setCheck] = useKept('check', 0) // 0: rakják · 1: ellenőrizve · 2: a jó sorrend
  const [burst, fire] = useBurst()
  const begin = (t) => {
    const sents = sentencesOf(t.text).map((s, k) => ({ k, s }))
    let mixed = shuffle(sents)
    if (sents.length > 1) while (mixed.every((x, i) => x.k === i)) mixed = shuffle(sents)
    setGame({ t, sents, mixed: mixed.map((x, i) => ({ ...x, letter: String.fromCharCode(65 + i) })) }); setBuilt([]); setCheck(0); markUsed(t)
  }
  const start = () => { begin(texts[sel]); ts.start() }
  const nextText = () => {
    const at = texts.findIndex((t) => textId(t) === textId(game.t))
    const order = [...texts.slice(at + 1), ...texts.slice(0, at)]
    const t = order.find((x) => !used[textId(x)]) || order[0] || game.t
    begin(t); ts.next(ts.turn + 1)
  }
  const all = game && built.length === game.sents.length
  const good = all && built.every((k, i) => k === i)
  const doCheck = () => {
    if (!all) return
    setCheck(1)
    if (good) { if (ts.on) ts.answer(true); else fire('yes', 'Perfect order!') }
    else if (ts.on) {
      // rossz sorrend: a következő csapat lophat – a kártyák visszakerülnek, ők mondják a sorrendet
      const closed = ts.judge(false)
      if (!closed) { setBuilt([]); setCheck(0) } else setCheck(2)
    } else fire('oops', `${built.filter((k, i) => k === i).length} / ${built.length} in place`)
  }
  useSpace(() => (check === 0 ? doCheck() : check === 1 && !good ? setCheck(2) : null), !!game)
  if (!game) {
    return (
      <FullScreen color="#2C4C70" onClose={onClose} className="cr-cm cr-tx">
        <div className="cr-cm__setup">
          <Head art="reading" title="Sentence order" lead="The sentences of a text are mixed up. The team says the order (e.g. C – A – D…), you click the cards in that order, then check. Right order = a point. Wrong order: the next team can steal. Then the next team gets a new text." />
          <Chips label="Units" items={unitItems} on={unit} set={setUnit} />
          <TextPick texts={texts} sel={sel} set={setSel} used={used} />
          <GameStart ts={ts} doc={doc} />
          <button className="cr-cm__go" disabled={!texts.length} onClick={start}>{data ? 'Start' : 'Loading…'}</button>
        </div>
        <TeamScore ts={ts} turns doc={doc} day={day} game="Sentence order" onWin={onWin} />
      </FullScreen>
    )
  }
  const byK = Object.fromEntries(game.mixed.map((x) => [x.k, x]))
  const shownOrder = check === 2 ? game.sents.map((x) => x.k) : built
  const left = game.mixed.filter((x) => !built.includes(x.k))
  return (
    <FullScreen color="#2C4C70" onClose={onClose} className="cr-cm cr-tx">
      <div className="cr-tx__play is-wide">
        <p className="cr-tx__top">{game.t.l} · {game.t.title}</p>
        <TurnBadge ts={ts} />
        <div className="cr-tx__order">
          <ol className="cr-tx__mixed">
            {check < 2 && left.map((x) => (
              <motion.li key={x.k} layoutId={`so-${x.k}`} transition={{ type: 'spring', stiffness: 260, damping: 26 }}>
                <button className="cr-tx__card" onClick={() => { if (check === 0) { setBuilt((b) => [...b, x.k]); play('tick') } }}><i>{x.letter}</i><span>{x.s}</span></button>
              </motion.li>
            ))}
            {(!left.length || check === 2) && <li className="cr-tx__done">✓</li>}
          </ol>
          <ol className="cr-tx__built">
            {shownOrder.map((k, i) => (
              <motion.li key={k} layoutId={`so-${k}`} transition={{ type: 'spring', stiffness: 260, damping: 26 }} className={check === 1 ? (k === i ? 'is-ok' : 'is-bad') : check === 2 ? 'is-ok' : ''}>
                <button className="cr-tx__card" onClick={() => { if (check === 0) setBuilt((b) => b.filter((x) => x !== k)) }}><em>{i + 1}</em><i>{byK[k].letter}</i><span>{byK[k].s}</span></button>
              </motion.li>
            ))}
            {!shownOrder.length && <li className="cr-tx__ph">Click the cards in the team’s order</li>}
          </ol>
        </div>
        <div className="cr-cm__btns">
          {check === 0 && <button className="cr-cm__go" disabled={!all} onClick={doCheck}>{all ? 'Check' : `${built.length} / ${game.sents.length} placed`} {all && <Kbd />}</button>}
          {check === 0 && built.length > 0 && <button className="cr-tx__soft" onClick={() => setBuilt([])}>Clear</button>}
          {check === 1 && !good && <button className="cr-cm__go" onClick={() => setCheck(2)}>Show the right order <Kbd /></button>}
          {check === 1 && !good && !ts.on && <button className="cr-tx__soft" onClick={() => { setCheck(0) }}>Try again</button>}
          {check > 0 && (good || check === 2) && <p className="cr-tx__key">{game.sents.map((x) => byK[x.k].letter).join(' – ')}</p>}
          {check > 0 && (good || check === 2) && <button className={good || check === 2 ? 'cr-cm__go' : 'cr-tx__soft'} onClick={nextText}>Next text{nextLabel(ts, ts.turn + 1)} →</button>}
          <button className="cr-cm__ghost" onClick={() => setGame(null)}>Settings</button>
        </div>
      </div>
      <TeamScore ts={ts} turns doc={doc} day={day} game="Sentence order" onWin={onWin} />
      {burst}
    </FullScreen>
  )
}

// ───────────── Dictogloss ─────────────
function Dictogloss({ doc, day, onClose, onWin }) {
  const [unit, setUnit] = useUnit(doc, day)
  const [data, texts, sel, setSel, used, markUsed] = useTexts(unit, 'dictogloss')
  const voice = useVoice()
  const [t, setT] = useKept('t', null)
  const [reads, setReads] = useKept('reads', 0)
  const [talking, setTalking] = useState(false)
  const [keys, setKeys] = useKept('keys', false)
  const [open, setOpen] = useKept('open', false)
  const ts = useTeamScore(doc, day, { forms: ['groups', 'pairs', 'alone'] })
  useEffect(() => () => synth?.cancel(), [])
  const read = () => {
    if (!voice.on) { setReads((r) => r + 1); return }
    if (talking) { synth?.cancel(); setTalking(false); return }
    setTalking(true)
    speak(t.text, voice, () => { setTalking(false); setReads((r) => r + 1) })
  }
  if (!t) {
    return (
      <FullScreen color="#4E3A82" onClose={onClose} className="cr-cm cr-tx">
        <div className="cr-cm__setup">
          <Head art="headphones" title="Dictogloss" lead="Listen twice. First just listen, then write key words. In groups, rebuild the text as well as you can." />
          <Chips label="Units" items={unitItems} on={unit} set={setUnit} />
          <TextPick texts={texts} sel={sel} set={setSel} used={used} />
          <VoicePick v={voice} sample={texts[sel] ? sentencesOf(texts[sel].text)[0] : 'Hello! This is how I sound when I read the text.'} />
          <GameStart ts={ts} doc={doc} />
          <button className="cr-cm__go" disabled={!texts.length} onClick={() => { ts.start(); setT(texts[sel]); setReads(0); setKeys(false); setOpen(false); markUsed(texts[sel]) }}>{data ? 'Start' : 'Loading…'}</button>
        </div>
      </FullScreen>
    )
  }
  const steps = ['Just listen – no pens!', 'Listen again – write key words.', `${{ groups: 'In groups', pairs: 'In pairs', alone: 'On your own' }[ts.form]}: rebuild the text.`]
  const kw = vocabIn(t.text, data?.words || [])
  return (
    <FullScreen color="#4E3A82" onClose={onClose} className="cr-cm cr-tx">
      <div className="cr-tx__play">
        <p className="cr-tx__top">{t.l} · {t.title}</p>
        {!voice.on && !open && <p className="cr-tx__you">Your teacher reads the text – listen!</p>}
        {!open && (
          <>
            <div className={`cr-tx__ear${talking ? ' is-on' : ''}`}>
              {[0, 1, 2].map((k) => <span key={k} className="ring" style={{ animationDelay: `${k * 0.5}s` }} />)}
              <Art name="headphones" className="cr-art" />
            </div>
            <ol className="cr-tx__steps">{steps.map((s, k) => <li key={k} className={Math.min(reads, 2) === k ? 'is-now' : Math.min(reads, 2) > k ? 'is-done' : ''}>{s}</li>)}</ol>
          </>
        )}
        {reads >= 2 && !talking && !open && <PhaseClock key={`dg-${t?.id || t?.title || ''}`} secs={300} label="Rebuild" />}
        {keys && !open && <div className="cr-tx__bank">{[...new Map(kw.map((h) => [h.w.toLowerCase(), h])).values()].map((h) => <span key={h.w}>{h.w}{h.hu && <small>{h.hu}</small>}</span>)}</div>}
        {open && (
          <motion.div className="cr-tx__paper" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            {(() => { const out = []; let at = 0; kw.forEach((h, k) => { out.push(<span key={`t${k}`}>{t.text.slice(at, h.s)}</span>); out.push(<mark key={`m${k}`}>{h.w}</mark>); at = h.e }); out.push(<span key="end">{t.text.slice(at)}</span>); return out })()}
          </motion.div>
        )}
        <div className="cr-cm__btns">
          {voice.on
            ? <button className={reads < 2 || talking ? 'cr-cm__go' : 'cr-tx__soft'} onClick={read}>{talking ? '■ Stop' : reads < 2 ? `▶ Read aloud · ${reads + 1}/2` : '▶ Read again'}</button>
            : <button className={reads < 2 ? 'cr-cm__go' : 'cr-tx__soft'} onClick={read}>{reads < 2 ? `✓ Read ${reads + 1} / 2` : `✓ Read ${reads + 1}`}</button>}
          {!open && <button className="cr-tx__soft" onClick={() => setKeys((k) => !k)}>{keys ? 'Hide hints' : 'Show hints'}</button>}
          <button className={reads >= 2 && !talking && !open ? 'cr-cm__go' : 'cr-tx__soft'} onClick={() => setOpen((o) => !o)}>{open ? 'Hide text' : 'Show text'}</button>
          <button className="cr-cm__ghost" onClick={() => { synth?.cancel(); setTalking(false); setT(null) }}>Settings</button>
        </div>
      </div>
    </FullScreen>
  )
}

// ───────────── Sentence race ─────────────
const LOWER = new Set('the a an we they he she it you my our his her their your what where when who how why which there if is was were do does did have has had this these those that some many much people unless while look don\'t can could will would should must at on in last every today yesterday tomorrow'.split(' '))
function scramble(sent) {
  const m = sent.match(/^(.*?)([.!?]+)?$/)
  const words = m[1].split(' ').filter(Boolean)
  const toks = words.map((w, k) => ({ k, w: k === 0 && LOWER.has(w.toLowerCase()) ? w.toLowerCase() : w, real: w }))
  let mix = shuffle(toks)
  if (toks.length > 2) while (mix.every((x, i) => x.k === i)) mix = shuffle(toks)
  return { toks, mix, end: m[2] || '' }
}
// a csapatok bemondják a mondatot, a tanár a szavakra kattintva rakja ki; Check → az első jó csapat kapja a pontot
function SentenceRace({ doc, day, onClose, onWin }) {
  const [unit, setUnit] = useUnit(doc, day)
  const [data] = useGameData(unit)
  const ts = useTeamScore(doc, day, { forms: ['class', 'teams'] })
  const bank = useMemo(() => data?.grammar || [], [data])
  const [count, setCount] = useKept('count', 10)
  const [deck, setDeck] = useKept('deck', null)
  const [i, setI] = useKept('i', 0)
  const [built, setBuilt] = useKept('built', []) // a kirakott szavak (k) sorban
  const [check, setCheck] = useKept('check', 0) // 0: rakják · 1: ellenőrizve · 2: megoldás
  const [scored, setScored] = useKept('scored', null)
  const [burst, fire] = useBurst()
  const start = () => { setDeck(shuffle(bank).slice(0, count).map((g) => ({ g, ...scramble(g.ok) }))); setI(0); setBuilt([]); setCheck(0); setScored(null); ts.start() }
  const cur = deck?.[i]
  const all = cur && built.length === cur.toks.length
  const norm = (x) => x.real.toLowerCase()
  const okAt = (k, pos) => cur && norm(cur.toks.find((t) => t.k === k)) === norm(cur.toks[pos])
  const good = all && built.every((k, pos) => okAt(k, pos))
  const doCheck = () => {
    if (!all) return
    setCheck(1)
    if (good) fire('yes', 'Correct!')
    else fire('oops', `${built.filter((k, pos) => okAt(k, pos)).length} / ${built.length} words in place`)
  }
  const next = () => { if (i < deck.length - 1) { setI(i + 1); setBuilt([]); setCheck(0); setScored(null) } }
  useSpace(() => (check === 0 ? doCheck() : check === 1 && !good ? setCheck(2) : next()), !!deck)
  if (!deck) {
    return (
      <FullScreen color="#7E2E57" onClose={onClose} className="cr-cm cr-tx">
        <div className="cr-cm__setup">
          <Head art="fastest" title="Sentence race" lead="The words of a sentence are mixed up. The first team to say it puts it together – click the words in their order, then check. Right sentence = a point!" />
          <Chips label="Units" items={unitItems.filter(([u]) => u > 0)} on={unit} set={setUnit} />
          <Chips label="Sentences" items={[[5, '5'], [10, '10'], [15, '15']]} on={count} set={setCount} />
          <GameStart ts={ts} doc={doc} />
          <button className="cr-cm__go" disabled={!bank.length} onClick={start}>{data ? (bank.length ? 'Start' : 'No sentences for this unit') : 'Loading…'}</button>
        </div>
        <TeamScore ts={ts} doc={doc} day={day} game="Sentence race" onWin={onWin} />
      </FullScreen>
    )
  }
  const byK = Object.fromEntries(cur.toks.map((t) => [t.k, t]))
  const line = check === 2 ? cur.toks.map((t) => t.k) : built
  const left = cur.mix.filter((x) => !built.includes(x.k))
  return (
    <FullScreen color="#7E2E57" onClose={onClose} className="cr-cm cr-tx">
      <div className="cr-tx__play">
        <div className="cr-cm__top"><span>{unitLabel(unit)} · {cur.g.pt}</span><span className="cr-cm__dots">{deck.map((_, k) => <i key={k} className={k < i ? 'is-done' : k === i ? 'is-now' : ''} />)}</span></div>
        <div className={`cr-tx__line${check === 2 || (check === 1 && good) ? ' is-shown' : ''}`} key={`l${i}`}>
          {line.map((k, pos) => (
            <motion.button key={k} layoutId={`sr-${i}-${k}`} transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              className={check === 1 && !good ? (okAt(k, pos) ? 'is-ok' : 'is-bad') : ''}
              onClick={() => { if (check === 0) setBuilt((b) => b.filter((x) => x !== k)) }}>
              {check === 2 ? byK[k].real : pos === 0 ? byK[k].w.charAt(0).toUpperCase() + byK[k].w.slice(1) : byK[k].w}
            </motion.button>
          ))}
          {!line.length && <span className="cr-tx__ph">Click the words in order</span>}
          {(all || check === 2) && cur.end && <span className="is-end">{cur.end}</span>}
        </div>
        <div className="cr-tx__tiles" key={`t${i}`}>
          {check < 2 && left.map((x) => (
            <motion.button key={x.k} layoutId={`sr-${i}-${x.k}`} transition={{ type: 'spring', stiffness: 320, damping: 26 }} onClick={() => { if (check === 0) { setBuilt((b) => [...b, x.k]); play('tick') } }}>{x.w}</motion.button>
          ))}
        </div>
        <div className="cr-cm__btns">
          {check === 0 && <button className="cr-cm__go" disabled={!all} onClick={doCheck}>{all ? <>Check <Kbd /></> : `${built.length} / ${cur.toks.length} words`}</button>}
          {check === 0 && built.length > 0 && <button className="cr-tx__soft" onClick={() => setBuilt([])}>Clear</button>}
          {check === 0 && <button className="cr-tx__soft" onClick={() => setCheck(2)}>Show answer</button>}
          {check === 1 && !good && <><button className="cr-tx__soft" onClick={() => setCheck(0)}>Try again</button><button className="cr-cm__go" onClick={() => setCheck(2)}>Show answer <Kbd /></button></>}
          {ts.on && check === 1 && good && <span className="cr-cm__ask">Who was first?</span>}
          {ts.on && check === 1 && good && ts.split.map((_, t) => (
            <button key={t} className={`cr-tx__teamb${scored === t ? ' is-on' : ''}`} style={{ '--tc': ts.color(t) }} disabled={scored != null} onClick={() => { ts.add(t, 1); setScored(t) }}>+1 {ts.name(t)}</button>
          ))}
          {(check === 2 || (check === 1 && good)) && (i < deck.length - 1
            ? <button className="cr-cm__go" data-swipe-next onClick={next}>Next sentence <Kbd /></button>
            : ts.on ? <button className="cr-cm__go" onClick={() => ts.setStage('end')}>Finish · who won?</button> : <button className="cr-cm__go" onClick={() => setDeck(null)}>Finish</button>)}
          <button className="cr-cm__ghost" onClick={() => setDeck(null)}>Settings</button>
        </div>
      </div>
      <TeamScore ts={ts} doc={doc} day={day} game="Sentence race" onWin={onWin} />
      {burst}
    </FullScreen>
  )
}

// ───────────── csapatok (aukció, igetenisz) ─────────────
const TEAM_COLORS = TEAMS
// saját pontozású csapatjátékok (aukció, igetenisz): a közös csapatkezelő (2–6 csapat, az óra legutóbbi beosztásából)
function useTeams(doc, day) {
  const ts = useTeamScore(doc, day, { forms: ['teams'] })
  return { ts, byId: ts.byId, split: ts.split || [], keep: ts.save }
}
function useFinale(doc, byId, split, game, onWin, onClose) {
  const [given, setGiven] = useState(false)
  const show = (scores, { onBack, onNew }) => {
    const top = Math.max(...scores)
    const win = top > 0 ? scores.map((s, t) => (s === top ? t : -1)).filter((t) => t >= 0) : []
    return (
      <Finale title={game} teams={split.map((ids, t) => ({ name: TEAM_COLORS[t][0], color: TEAM_COLORS[t][1], score: scores[t], ids }))} byId={byId} nameOf={(st) => projName(st, doc.students)}
        given={given} onGive={() => { if (given || !win.length) return; onWin?.(win.flatMap((t) => split[t]), `${game} · ${win.map((t) => TEAM_COLORS[t][0]).join(' & ')}`); setGiven(true) }}
        onBack={onBack} onNew={() => { setGiven(false); onNew() }} onClose={onClose} />
    )
  }
  return show
}

// ───────────── Sentence auction ─────────────
const BIDS = [10, 20, 30, 40, 50]
function SentenceAuction({ doc, day, onClose, onWin }) {
  const [unit, setUnit] = useUnit(doc, day)
  const [data] = useGameData(unit)
  const bank = useMemo(() => data?.grammar || [], [data])
  const [count, setCount] = useKept('count', 8)
  const teams = useTeams(doc, day)
  const { byId, split } = teams
  const [deck, setDeck] = useKept('deck', null) // [{ g, wrong, buyer, price }]
  const [i, setI] = useKept('i', 0)
  const [team, setTeam] = useKept('team', null)
  const [bid, setBid] = useKept('bid', 20)
  const [stage, setStage] = useKept('stage', 'bid') // bid | reveal | end
  const [shown, setShown] = useKept('shown', 0)
  const [burst, fire] = useBurst()
  const finale = useFinale(doc, byId, split, 'Sentence auction', onWin, onClose)
  const start = () => {
    const pool = shuffle(bank).slice(0, count)
    const flags = shuffle(pool.map((_, k) => k < Math.ceil(pool.length / 2)))
    setDeck(pool.map((g, k) => ({ g, wrong: flags[k], buyer: null, price: 0 }))); setI(0); setTeam(null); setStage('bid'); setShown(0); teams.keep()
  }
  const money = (t) => 100 - (deck || []).filter((d) => d.buyer === t).reduce((a, d) => a + d.price, 0)
  const sell = (buyer) => {
    setDeck((d) => d.map((x, k) => (k === i ? { ...x, buyer, price: buyer == null ? 0 : bid } : x)))
    if (buyer != null) { play('pick'); fire('yes', `Sold to ${TEAM_COLORS[buyer][0]}!`) }
    setTeam(null)
    if (i < deck.length - 1) setI(i + 1); else setStage('reveal')
  }
  const reveal = () => {
    if (shown >= deck.length) return
    const d = deck[shown]; setShown(shown + 1)
    if (d.buyer != null) fire(d.wrong ? 'oops' : 'yes', d.wrong ? 'Wrong – money lost!' : `+1 ${TEAM_COLORS[d.buyer][0]}`)
  }
  useSpace(reveal, stage === 'reveal')
  const scores = split.map((_, t) => (deck || []).slice(0, stage === 'end' ? deck.length : shown).filter((d) => d.buyer === t && !d.wrong).length)
  if (!deck) {
    return (
      <FullScreen color="#6E4314" onClose={onClose} className="cr-cm cr-tx">
        <div className="cr-cm__setup">
          <Head art="ticket" title="Sentence auction" lead="Every team has 100 points to spend. Buy the sentences you think are correct! The team with the most correct sentences wins." />
          <Chips label="Units" items={unitItems.filter(([u]) => u > 0)} on={unit} set={setUnit} />
          <Chips label="Sentences" items={[[6, '6'], [8, '8'], [10, '10']]} on={count} set={setCount} />
          <GameStart ts={teams.ts} doc={doc} />
          <button className="cr-cm__go" disabled={!bank.length} onClick={start}>{data ? 'Start the auction' : 'Loading…'}</button>
        </div>
      </FullScreen>
    )
  }
  if (stage === 'end') return finale(scores, { onBack: () => setStage('reveal'), onNew: () => setDeck(null) })
  const wallets = (
    <div className="cr-tx__wallets">
      {split.map((_, t) => (
        <button key={t} className={team === t ? 'is-on' : ''} style={{ '--tc': TEAM_COLORS[t][1] }} disabled={stage !== 'bid' || money(t) < bid} onClick={() => setTeam(t)}>
          <b>{TEAM_COLORS[t][0]}</b>
          <em>{money(t)}</em>
          <small>{deck.filter((d) => d.buyer === t).length} bought{stage === 'reveal' ? ` · ${scores[t]} correct` : ''}</small>
        </button>
      ))}
    </div>
  )
  if (stage === 'reveal') {
    return (
      <FullScreen color="#6E4314" onClose={onClose} className="cr-cm cr-tx">
        <div className="cr-tx__play is-wide">
          <p className="cr-tx__top">The big reveal</p>
          <ul className="cr-tx__lots">
            {deck.map((d, k) => (
              <li key={k} className={k < shown ? (d.wrong ? 'is-bad' : 'is-ok') : ''}>
                <span className="mark">{k < shown ? (d.wrong ? '✗' : '✓') : k + 1}</span>
                <span className="txt">{d.wrong ? d.g.bad : d.g.ok}{k < shown && d.wrong && <small>{d.g.ok}</small>}</span>
                {d.buyer != null ? <span className="who" style={{ '--tc': TEAM_COLORS[d.buyer][1] }}>{TEAM_COLORS[d.buyer][0]} · {d.price}</span> : <span className="who is-none">not sold</span>}
              </li>
            ))}
          </ul>
          {wallets}
          <div className="cr-cm__btns">
            {shown < deck.length
              ? <button className="cr-cm__go" onClick={reveal}>Reveal sentence {shown + 1} <Kbd /></button>
              : <button className="cr-cm__go" onClick={() => setStage('end')}>And the winner is…</button>}
          </div>
        </div>
        {burst}
      </FullScreen>
    )
  }
  const cur = deck[i]
  return (
    <FullScreen color="#6E4314" onClose={onClose} className="cr-cm cr-tx">
      <div className="cr-tx__play">
        <div className="cr-cm__top"><span>Lot {i + 1} of {deck.length}</span><span className="cr-cm__dots">{deck.map((_, k) => <i key={k} className={k < i ? 'is-done' : k === i ? 'is-now' : ''} />)}</span></div>
        <AnimatePresence mode="wait">
          <motion.p key={i} className="cr-cm__sent" initial={{ opacity: 0, rotate: -2, y: 20 }} animate={{ opacity: 1, rotate: 0, y: 0 }} exit={{ opacity: 0, y: -20 }}>{cur.wrong ? cur.g.bad : cur.g.ok}</motion.p>
        </AnimatePresence>
        <p className="cr-cm__ask">Who wants to buy it?</p>
        <Chips label="Bid" items={BIDS.map((b) => [b, String(b)])} on={bid} set={setBid} />
        {wallets}
        <div className="cr-cm__btns">
          <button className="cr-cm__go" disabled={team == null || money(team) < bid} onClick={() => sell(team)}>{team == null ? 'Pick the highest bidder' : `Sold to ${TEAM_COLORS[team][0]} for ${bid}!`}</button>
          <button className="cr-tx__soft" onClick={() => sell(null)}>No sale</button>
        </div>
      </div>
      {burst}
    </FullScreen>
  )
}

// ───────────── Verb tennis ─────────────
function VerbTennis({ doc, day, onClose, onWin }) {
  const [data] = useGameData(1)
  const verbs = useMemo(() => data?.irregular || [], [data])
  const [secs, setSecs] = useKept('secs', 5)
  const teams = useTeams(doc, day)
  const { byId, split } = teams
  const N = Math.max(2, split.length)
  const [deck, setDeck] = useKept('deck', null)
  const [i, setI] = useKept('i', 0)
  const [serve, setServe] = useKept('serve', 0)
  const [score, setScore] = useKept('score', [0, 0])
  const [stage, setStage] = useKept('stage', 'ready') // ready | rally | steal | point | end
  const [hit, setHit] = useKept('hit', 0) // a labda most kinél van (adogató, aztán a lopó csapatok)
  const [conv, setConv] = useKept('conv', null) // „You got me!”: a csapatválasztó nyitva / már kiosztva ('done')
  const [burst, fire] = useBurst()
  const finale = useFinale(doc, byId, split, 'Verb tennis', onWin, onClose)
  const point = (t, why) => {
    setScore((s) => { const x = [...s]; while (x.length < N) x.push(0); x[t] += 1; return x })
    setStage('point')
    fire('yes', why || `Point ${TEAM_COLORS[t][0]}!`)
  }
  // kihagyta / lejárt az idő: a következő csapat lophat; ha körbeért, senki nem kap pontot
  const miss = () => {
    const t = (hit + 1) % N
    if (t === serve) { setStage('point'); fire('oops', 'Nobody got it!'); return }
    setHit(t); setStage('steal'); fire('oops', `${TEAM_COLORS[t][0]} can steal!`); clock.restart()
  }
  const clock = useCountdown(secs, () => miss('Time!'))
  const go = () => { setHit(serve); setStage('rally'); clock.restart() }
  const next = () => { setI((k) => (k + 1) % deck.length); setServe((s) => (s + 1) % N); setStage('ready'); setConv(null); clock.reset() }
  useSpace(() => (stage === 'ready' ? go() : stage === 'point' ? next() : null), !!deck && stage !== 'end')
  if (!deck) {
    return (
      <FullScreen color="#1C6848" onClose={onClose} className="cr-cm cr-tx">
        <div className="cr-cm__setup">
          <Head art="fastest" title="Verb tennis" lead="A verb comes up. The serving team says the past simple and the past participle before the time runs out. Miss it – the next team can steal the point!" />
          <Chips label="Seconds" items={[[3, '3'], [5, '5'], [8, '8'], [10, '10']]} on={secs} set={setSecs} />
          <GameStart ts={teams.ts} doc={doc} />
          <button className="cr-cm__go" disabled={!verbs.length} onClick={() => { setDeck(shuffle(verbs)); setI(0); setServe(0); setScore(split.map(() => 0)); setStage('ready'); teams.keep() }}>{data ? 'Play!' : 'Loading…'}</button>
        </div>
      </FullScreen>
    )
  }
  if (stage === 'end') return finale(split.map((_, t) => score[t] || 0), { onBack: () => setStage('ready'), onNew: () => setDeck(null) })
  const v = deck[i]
  return (
    <FullScreen color="#1C6848" onClose={onClose} className="cr-cm cr-tx">
      <div className="cr-tx__play">
        <div className="cr-tx__court" style={{ '--n': N }}>
          {split.map((_, t) => (
            <div key={t} className={(stage === 'steal' ? hit : serve) === t ? 'is-serve' : ''} style={{ '--tc': TEAM_COLORS[t][1] }}>
              <b>{TEAM_COLORS[t][0]}</b><em>{score[t] || 0}</em>
              {(stage === 'steal' ? hit : serve) === t && <motion.span className="ball" layoutId="ball" transition={{ type: 'spring', stiffness: 200, damping: 14 }} />}
            </div>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={i} className="cr-tx__verb" initial={{ x: serve % 2 ? 120 : -120, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ opacity: 0 }}>
            <b>{v.v}</b>
            {stage === 'point' && <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>{v.ps} <span>·</span> {v.pp}</motion.p>}
          </motion.div>
        </AnimatePresence>
        {(stage === 'rally' || stage === 'steal') && <Clock left={clock.left} total={secs} />}
        {stage === 'steal' && <p className="cr-ts__turn is-steal" style={{ '--tc': TEAM_COLORS[hit][1] }}>{TEAM_COLORS[hit][0]} – steal it!</p>}
        <div className="cr-cm__btns">
          {stage === 'ready' && <button className="cr-cm__go" onClick={go}>Serve · {TEAM_COLORS[serve][0]} <Kbd /></button>}
          {(stage === 'rally' || stage === 'steal') && <><button className="cr-cm__go" onClick={() => { clock.pause(); point(hit, stage === 'rally' ? 'Ace!' : `Stolen! +1 ${TEAM_COLORS[hit][0]}`) }}>✓ Right</button><button className="cr-tx__soft" onClick={() => { clock.pause(); miss('Out!') }}>✗ Out</button></>}
          {stage === 'point' && <button className="cr-cm__go" data-swipe-next onClick={next}>Next verb · {TEAM_COLORS[(serve + 1) % N][0]} serves <Kbd /></button>}
          {stage === 'point' && conv !== 'done' && (conv === 'open'
            ? <span className="cr-ts__convpick is-inline">{split.map((_, t) => <button key={t} style={{ '--tc': TEAM_COLORS[t][1] }} onClick={() => { setConv('done'); setScore((s) => { const x = [...s]; while (x.length < N) x.push(0); x[t] += 1; return x }); teams.ts.pileOn(t, `Fair point! +1 ${TEAM_COLORS[t][0]}`) }}>{TEAM_COLORS[t][0]}</button>)}</span>
            : <button className="cr-ts__conv" onClick={() => setConv('open')} title="Another form is fine too (learnt / learned)">You got me! +1 <Art name="blush" className="cr-art cr-art--xs" /></button>)}
          <button className="cr-cm__ghost" onClick={() => { clock.pause(); setStage('end') }}>Finish</button>
        </div>
      </div>
      {burst}{teams.ts.burst}
    </FullScreen>
  )
}

// ───────────── Stress patterns ─────────────
const Dots = ({ p }) => <span className="cr-tx__dots">{p.split('').map((c, k) => <i key={k} className={c === 'O' ? 'is-big' : ''} />)}</span>
function StressPatterns({ doc, day, onClose, onWin }) {
  const [unit, setUnit] = useUnit(doc, day)
  const [src, setSrc] = useKept('src', 'both')
  const [data] = useWordData(unit, src)
  const words = useMemo(() => (data?.words || []).filter((w) => w.s), [data])
  const voice = useVoice()
  const [syl, setSyl] = useKept('syl', [2, 3])
  const [count, setCount] = useKept('count', 12)
  const [deck, setDeck] = useKept('deck', null)
  const [i, setI] = useKept('i', 0)
  const [shown, setShown] = useKept('shown', false)
  const [picked, setPicked] = useKept('picked', null) // a csapat választott mintája
  const ts = useTeamScore(doc, day, { forms: ['class', 'teams'], steal: true })
  const [burst, fire] = useBurst()
  const pool = words.filter((w) => syl.includes(w.s.length))
  const start = () => {
    // minden mintából kerüljön bele, ha lehet
    const by = {}; shuffle(pool).forEach((w) => { (by[w.s] = by[w.s] || []).push(w) })
    const out = []; const keys = Object.keys(by)
    while (out.length < Math.min(count, pool.length)) for (const k of keys) { const w = by[k].shift(); if (w && out.length < count) out.push(w) }
    setDeck(shuffle(out)); setI(0); setShown(false); setPicked(null); ts.start()
  }
  const dots = (p) => p.replace(/O/g, '●').replace(/o/g, '○')
  // a csapat választása: jó → pont, rossz → a szó a helyes oszlopba ugrik
  // csapatoknál rossz minta → a következő csapat lophat (a rossz oszlop pirosan marad)
  const choose = (p) => {
    if (!deck || shown) return
    const ok = p === deck[i].s
    setPicked(p)
    if (ts.on) { if (ok) { ts.answer(true); setShown(true) } else if (ts.judge(false)) setShown(true); return }
    setShown(true)
    fire(ok ? 'yes' : 'oops', ok ? dots(p) : `It’s ${dots(deck[i].s)}`)
  }
  const step = () => {
    if (!deck) return
    if (!shown) { setShown(true); ts.reveal(); fire('yes', dots(deck[i].s)); return }
    if (i < deck.length - 1) { setI(i + 1); setShown(false); setPicked(null); ts.next(i + 1) }
  }
  useSpace(step, !!deck)
  if (!deck) {
    return (
      <FullScreen color="#6E2A62" onClose={onClose} className="cr-cm cr-tx">
        <div className="cr-cm__setup">
          <Head art="pronunciation" title="Stress patterns" lead="Say the word. Where is the stress? Show the pattern with your fingers or on the board – then the word jumps into its box." />
          <Chips label="Units" items={unitItems} on={unit} set={setUnit} />
          <Chips label="Words" items={WORD_SRC} on={src} set={setSrc} />
          <Chips label="Syllables" items={[[2, '2 syllables'], [3, '3 syllables']]} on={syl} set={(v) => setSyl((s) => (s.includes(v) ? (s.length > 1 ? s.filter((x) => x !== v) : s) : [...s, v]))} />
          <Chips label="How many" items={[[8, '8'], [12, '12'], [16, '16'], [20, '20']]} on={count} set={setCount} />
          <VoicePick v={voice} sample="canteen, pottery, computer" />
          <GameStart ts={ts} doc={doc} />
          <button className="cr-cm__go" disabled={!pool.length} onClick={start}>{data ? (pool.length ? `Start · ${Math.min(count, pool.length)} words` : 'No words with stress marks') : 'Loading…'}</button>
        </div>
        <TeamScore ts={ts} turns doc={doc} day={day} game="Stress patterns" onWin={onWin} />
      </FullScreen>
    )
  }
  const pats = [...new Set(deck.map((w) => w.s))].sort((a, b) => a.length - b.length || a.indexOf('O') - b.indexOf('O'))
  const done = deck.slice(0, shown ? i + 1 : i)
  const cur = deck[i]
  return (
    <FullScreen color="#6E2A62" onClose={onClose} className="cr-cm cr-tx">
      <div className="cr-tx__play is-wide">
        <div className="cr-cm__top"><span>Word {i + 1} of {deck.length}</span></div>
        <TurnBadge ts={ts} />
        {!(shown && i === deck.length - 1) && (
          <div className="cr-tx__word">
            {!shown && <motion.b layoutId={`st-${i}`} className="cr-tx__wcard">{cur.w}<LvTag w={cur} /><small>{cur.hu}</small></motion.b>}
            {voice.on && <button className="cr-tx__say" onClick={() => speak(cur.w, voice)} aria-label="Say it"><Art name="speaker" className="cr-art" /></button>}
          </div>
        )}
        <div className="cr-tx__cols" style={{ '--n': pats.length }}>
          {pats.map((p) => (
            <div key={p} className={picked === p ? (p === cur.s ? 'is-ok' : 'is-bad') : ''}>
              <button className="cr-tx__pat" onClick={() => choose(p)} disabled={shown} aria-label={`Pattern ${dots(p)}`}><Dots p={p} /></button>
              <ul>{done.map((w, k) => (w.s === p ? <motion.li key={k} layoutId={`st-${k}`} transition={{ type: 'spring', stiffness: 260, damping: 22 }}>{w.w}<small>{w.hu}</small></motion.li> : null))}</ul>
            </div>
          ))}
        </div>
        <div className="cr-cm__btns">
          {!shown
            ? <><span className="cr-tx__tip">{ts.on ? `${ts.name(ts.who)}: click the pattern they say` : 'Click the pattern the class says'}</span><button className="cr-tx__soft" onClick={step}>Show answer</button></>
            : i < deck.length - 1
              ? <button className="cr-cm__go" data-swipe-next onClick={step}>Next word{ts.on ? ` · ${ts.name(ts.turnFor(i + 1))}` : ''} <Kbd /></button>
              : ts.on ? <button className="cr-cm__go" onClick={() => ts.setStage('end')}>Finish · who won?</button> : <button className="cr-cm__go" onClick={start}>↻ New words</button>}
          <button className="cr-cm__ghost" onClick={() => setDeck(null)}>Settings</button>
        </div>
      </div>
      <TeamScore ts={ts} turns doc={doc} day={day} game="Stress patterns" onWin={onWin} />
      {burst}
    </FullScreen>
  )
}

// ───────────── Chain story ─────────────
const TENSES = [
  ['Past simple', 'Last weekend, something very strange happened…'],
  ['Past continuous', 'It was a dark and stormy night. I was walking home when…'],
  ['Present perfect', 'This has been the craziest week of my life. I have…'],
  ['Future: going to / will', 'Tomorrow is going to be an amazing day. First, I’m going to…'],
  ['First conditional', 'If I wake up early tomorrow, I’ll…  (start your sentence with the end of the last one!)'],
  ['Second conditional', 'If I were invisible for a day, I would…'],
  ['Past perfect', 'When I got to school, I realised I had forgotten…'],
]
// kötőszavak a mesemondáshoz igeidő szerint: alap + „level up”; a unit könyvi kötőszavai is bekerülnek az alapba
const CHAIN_LINKERS = {
  past: { base: ['First,', 'Then', 'After that', 'Suddenly', 'when', 'while', 'Finally', 'because', 'so', 'but'], up: ['All of a sudden', 'Just as', 'Meanwhile', 'Shortly afterwards', 'Before long', 'Eventually', 'As soon as', 'By the time', 'Out of the blue', 'To my surprise', 'Luckily', 'Unfortunately'] },
  perfect: { base: ['already', 'yet', 'just', 'so far', 'since', 'and', 'but', 'because'], up: ['Not only that, but', 'On top of that', 'What’s more', 'Ever since', 'Recently', 'As a result', 'To make things worse'] },
  future: { base: ['First,', 'Then', 'After that', 'Later', 'when', 'before', 'so'], up: ['As soon as', 'Once', 'By the time', 'Afterwards', 'Later on', 'Hopefully', 'In the end'] },
  cond: { base: ['if', 'so', 'but', 'and then', 'because'], up: ['unless', 'as long as', 'otherwise', 'which means', 'even if', 'in case', 'As a result'] },
}
const TENSE_KIND = ['past', 'past', 'perfect', 'future', 'cond', 'cond', 'past']
const STORY_LABELS = ['Linkers', 'Sequencing', 'Time', 'Adding', 'Contrast']
function pickLinkers(data, unit, tense) {
  const kind = CHAIN_LINKERS[TENSE_KIND[tense]] || CHAIN_LINKERS.past
  const book = (data?.writing || []).filter((g) => g.unit <= Math.max(1, ...unit)).flatMap((g) => g.linkers.filter((l) => STORY_LABELS.includes(l.label)).flatMap((l) => l.items))
  const base = kind === CHAIN_LINKERS.past || kind === CHAIN_LINKERS.future ? [...kind.base, ...book] : [...kind.base, ...book.filter((x) => /however|although|also|what’s more|because|so\b/i.test(x))]
  const nUp = Math.max(...unit) >= 3 ? 2 : 1
  const up = shuffle(kind.up).slice(0, nUp).map((w) => ({ w, up: true }))
  const plain = shuffle([...new Set(base)].filter((x) => !up.some((u) => u.w.toLowerCase() === x.toLowerCase()))).slice(0, 3 - nUp).map((w) => ({ w, up: false }))
  return shuffle([...plain, ...up])
}
const pickWords = (words, n) => shuffle(words.filter((w) => !w.x && w.w.length <= 18 && !/[/…(]/.test(w.w))).slice(0, n)
function ChainStory({ doc, day, onClose, onWin }) {
  const [unit, setUnit] = useUnit(doc, day)
  const [src, setSrc] = useKept('src', 'both')
  const [data] = useWordData(unit, src)
  const present = useMemo(() => sortStudents(doc.students || []).filter((s) => !isAbsent(doc, s.id, day)), [doc, day])
  const [tense, setTense] = useKept('tense', 0)
  const [secs, setSecs] = useKept('secs', 30)
  const [on, setOn] = useKept('on', false)
  const [words, setWords] = useKept('words', [])
  const [used, setUsed] = useKept('used', [])
  const [links, setLinks] = useKept('links', [])
  const [usedL, setUsedL] = useKept('usedL', [])
  const [hu, setHu] = useKept('hu', false) // magyar jelentések: alapból kikapcsolva
  const [spoke, setSpoke] = useKept('spoke', [])
  const [who, setWho] = useKept('who', null)
  const [burst, fire] = useBurst()
  // csapatoknál a csapatok sorban jönnek, a beszélő a soron lévő csapatból; minden felhasznált szó / kötőszó +1 a csapatnak
  const ts = useTeamScore(doc, day, { forms: ['class', 'teams'], convince: true })
  const clock = useCountdown(secs, () => { play('alarm'); fire('oops', 'Time’s up!') })
  const nextSpeaker = () => {
    let from = present
    if (ts.on) {
      const t = who ? (ts.turn + 1) % ts.n : 0
      ts.setTurn(t)
      from = present.filter((s) => ts.split[t]?.includes(s.id))
    }
    let pool = from.filter((s) => !spoke.includes(s.id))
    if (!pool.length) { pool = from; setSpoke((x) => x.filter((id) => !from.some((s) => s.id === id))) }
    const s = pool[Math.floor(Math.random() * pool.length)]
    if (s) { setWho(s); setSpoke((x) => [...x, s.id]); play('pick') }
    clock.restart()
  }
  useSpace(nextSpeaker, on)
  if (!on) {
    return (
      <FullScreen color="#9A4426" onClose={onClose} className="cr-cm cr-tx">
        <div className="cr-cm__setup">
          <Head art="speaking" title="Chain story" lead="One story, one sentence each. Keep the tense and try to use the words and the linkers – the next speaker continues the story!" />
          <Chips label="Units" items={unitItems} on={unit} set={setUnit} />
          <Chips label="Words" items={WORD_SRC} on={src} set={setSrc} />
          <Chips label="Tense" wide items={TENSES.map(([t], k) => [k, t])} on={tense} set={setTense} />
          <Chips label="Seconds" items={[[20, '20'], [30, '30'], [45, '45'], [60, '60']]} on={secs} set={setSecs} />
          <GameStart ts={ts} doc={doc} />
          <button className="cr-cm__go" disabled={!data} onClick={() => { ts.start(); setWords(pickWords(data.words, 5)); setUsed([]); setLinks(pickLinkers(data, unit, tense)); setUsedL([]); setSpoke([]); setWho(null); setOn(true); clock.reset() }}>{data ? 'Start the story' : 'Loading…'}</button>
        </div>
      </FullScreen>
    )
  }
  return (
    <FullScreen color="#9A4426" onClose={onClose} className="cr-cm cr-tx">
      <div className="cr-tx__play">
        <p className="cr-tx__top">{TENSES[tense][0]}</p>
        <p className="cr-tx__starter">“{TENSES[tense][1]}”</p>
        <div className="cr-tx__try">
          <span className="cr-cm__lbl">Try to use</span>
          {words.map((w, k) => (
            <motion.button key={w.w} className={used.includes(k) ? 'is-used' : ''} initial={{ scale: 0.6, opacity: 0 }} animate={used.includes(k) ? { scale: [1, 1.18, 1], opacity: 1 } : { scale: 1, opacity: 1 }} transition={{ delay: k * 0.06 }}
              onClick={() => { const was = used.includes(k); setUsed((u) => (was ? u.filter((x) => x !== k) : [...u, k])); if (!was) { if (ts.on && who) ts.add(ts.turn, 1); else play('pick') } }}>
              {w.w}<LvTag w={w} />{hu && <small>{w.hu}</small>}
            </motion.button>
          ))}
        </div>
        {links.length > 0 && (
          <div className="cr-tx__try is-links">
            <span className="cr-cm__lbl">Linkers</span>
            {links.map((l, k) => (
              <motion.button key={l.w} className={usedL.includes(k) ? 'is-used' : ''} initial={{ scale: 0.6, opacity: 0 }} animate={usedL.includes(k) ? { scale: [1, 1.18, 1], opacity: 1 } : { scale: 1, opacity: 1 }} transition={{ delay: 0.3 + k * 0.06 }}
                onClick={() => { const was = usedL.includes(k); setUsedL((u) => (was ? u.filter((x) => x !== k) : [...u, k])); if (!was) { if (ts.on && who) ts.add(ts.turn, 1); else play('pick') } }}>
                {l.up && <em>level up</em>}{l.w}{hu && linkerHu(data, l.w) && <small>{linkerHu(data, l.w)}</small>}
              </motion.button>
            ))}
          </div>
        )}
        <div className="cr-tx__turn">
          <AnimatePresence mode="wait">
            {who
              ? <motion.span key={who.id} className="cr-tx__who" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }}><Avatar a={who.avatar} /><b>{projName(who, doc.students)}</b>{ts.on && <em className="cr-tx__whoteam" style={{ '--tc': ts.color(ts.turn) }}>{ts.name(ts.turn)}</em>}</motion.span>
              : <span className="cr-tx__who is-empty">Who starts?</span>}
          </AnimatePresence>
          <Clock left={clock.left} total={secs} size="lg" />
        </div>
        <div className="cr-cm__btns">
          <button className="cr-cm__go" data-swipe-next onClick={nextSpeaker}>Next speaker! <Kbd /></button>
          {clock.run ? <button className="cr-tx__soft" onClick={clock.pause}>Pause</button> : who && clock.left > 0 && <button className="cr-tx__soft" onClick={clock.start}>Go on</button>}
          <button className="cr-tx__soft" onClick={() => { setWords(pickWords(data.words, 5)); setUsed([]); setLinks(pickLinkers(data, unit, tense)); setUsedL([]) }}>↻ New words</button>
          <button className={`cr-tx__soft cr-tx__hubtn${hu ? ' is-on' : ''}`} onClick={() => setHu((h) => !h)}>HU {hu ? 'on' : 'off'}</button>
          <button className="cr-cm__ghost" onClick={() => { clock.pause(); setOn(false) }}>Settings</button>
        </div>
      </div>
      <TeamScore ts={ts} turns doc={doc} day={day} game="Chain story" onWin={onWin} />
      {burst}
    </FullScreen>
  )
}

// ───────────── 3-minute story ─────────────
function ThreeMinuteStory({ doc, day, onClose }) {
  const [unit, setUnit] = useUnit(doc, day)
  const [src, setSrc] = useKept('src', 'both')
  const [data] = useWordData(unit, src)
  const lessons = useMemo(() => [...new Set((data?.words || []).map((w) => w.l))].sort((a, b) => parseFloat(a) - parseFloat(b) || a.localeCompare(b)), [data])
  const sets = useMemo(() => [...new Set((data?.words || []).map((w) => w.set).filter(Boolean))], [data])
  const [lesson, setLesson] = useKept('lesson', 'all')
  useOnChange(unit, () => setLesson('all'))
  const [words, setWords] = useKept('words', null)
  const ts = useTeamScore(doc, day, { forms: ['pairs', 'groups', 'alone'] })
  const [hu, setHu] = useKept('hu', false) // magyar jelentések: alapból kikapcsolva
  const [burst, fire] = useBurst()
  const clock = useCountdown(180, () => { play('alarm'); fire('yes', 'Pens down!') })
  const draw = () => setWords(pickWords((data?.words || []).filter((w) => (lesson === 'all' || w.l === lesson || w.set === lesson)), 3))
  if (!words) {
    return (
      <FullScreen color="#2C6A3E" onClose={onClose} className="cr-cm cr-tx">
        <div className="cr-cm__setup">
          <Head art="writing" title="3-minute story" lead="Three words, three minutes. Write a short story on paper – use all three words!" />
          <Chips label="Units" items={unitItems} on={unit} set={setUnit} />
          <Chips label="Words" items={WORD_SRC} on={src} set={setSrc} />
          {lessons.length > 0 && <Chips label="Lesson" wide items={[['all', 'All'], ...lessons.map((l) => [l, l]), ...sets.map((x) => [x, `★ ${x}`])]} on={lesson} set={setLesson} />}
          <GameStart ts={ts} doc={doc} />
          <button className="cr-cm__go" disabled={!data} onClick={() => { ts.start(); draw(); clock.reset() }}>{data ? 'Give us three words!' : 'Loading…'}</button>
        </div>
      </FullScreen>
    )
  }
  return (
    <FullScreen color="#2C6A3E" onClose={onClose} className="cr-cm cr-tx">
      <div className="cr-tx__play">
        <p className="cr-tx__top">Write a story with these words</p>
        <div className="cr-tx__three">
          {words.map((w, k) => (
            <motion.div key={`${w.w}-${k}`} initial={{ rotateY: 90, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} transition={{ delay: 0.15 + k * 0.18, type: 'spring', stiffness: 200, damping: 16 }}>
              <i>{k + 1}</i><b>{w.w}<LvTag w={w} /></b>{hu && <small>{w.hu}</small>}
            </motion.div>
          ))}
        </div>
        <Clock left={clock.left} total={180} size="lg" />
        <div className="cr-cm__btns">
          {clock.run
            ? <button className="cr-tx__soft" onClick={clock.pause}>Pause</button>
            : <button className="cr-cm__go" onClick={clock.start}>{clock.left === 180 ? '▶ Start 3 minutes' : clock.left === 0 ? '↻ Again' : '▶ Go on'}</button>}
          <button className="cr-tx__soft" onClick={() => { draw(); clock.reset() }}>↻ New words</button>
          <button className={`cr-tx__soft cr-tx__hubtn${hu ? ' is-on' : ''}`} onClick={() => setHu((h) => !h)}>HU {hu ? 'on' : 'off'}</button>
          <button className="cr-cm__ghost" onClick={() => { clock.pause(); setWords(null) }}>Settings</button>
        </div>
      </div>
      {burst}
    </FullScreen>
  )
}

// ───────────── Sound Code ─────────────
// fonetikus átírás 7 szinten (kumulatív), minimálpárok; az IPA-jelekhez jól olvasható betűtípus
const IPA_FONT = 'https://fonts.googleapis.com/css2?family=Charis+SIL:wght@400;700&family=Noto+Sans:wght@400;700&display=swap'
function useIpaFont() {
  useEffect(() => {
    if (document.querySelector(`link[href="${IPA_FONT}"]`)) return
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = IPA_FONT; document.head.appendChild(l)
  }, [])
}
const SC_MODES = [
  ['symbols', 'Symbol cards', 'New sounds of the level, one by one, with an example word'],
  ['decode', 'Decode', 'Read the code – what’s the word?'],
  ['pick', 'Pick the code', 'Which spelling in sounds is right: A, B or C?'],
  ['hear', 'Which one did you hear?', 'Two similar words – which one was it?'],
]
// az n. szint szavai: az 1..n szintek keverve, de legalább 60% az új szintről
function levelDeck(all, lv, count) {
  const fresh = shuffle(all.filter((w) => w.lv === lv))
  const old = shuffle(all.filter((w) => w.lv < lv))
  const nNew = lv === 1 ? count : Math.min(fresh.length, Math.max(Math.ceil(count * 0.6), count - old.length))
  return shuffle([...fresh.slice(0, nNew), ...old.slice(0, count - nNew)])
}
const Ipa = ({ children, className = '' }) => <span className={`cr-ipa ${className}`}>{children}</span>
function SoundCode({ doc, day, onClose, onWin }) {
  useIpaFont()
  const [data] = useGameData(1)
  // „B1–B2” szint: a mai unit kiegészítő szavainak brit átírása (csak Decode)
  const [ud] = useGameData(Math.min(8, Math.max(1, useCurrentUnit(doc, day) || 1)))
  const ext = useMemo(() => ud?.ext || [], [ud])
  const all = useMemo(() => data?.phonemic || [], [data])
  const pairs = useMemo(() => data?.pairs || [], [data])
  const levels = useMemo(() => [...new Map(all.map((w) => [w.lv, w])).values()].sort((a, b) => a.lv - b.lv), [all])
  const voice = useVoice()
  const [lv, setLv] = useKept('lv', 1)
  const [mode, setMode] = useKept('mode', 'decode')
  const [count, setCount] = useKept('count', 10)
  const [deck, setDeck] = useKept('deck', null)
  const [i, setI] = useKept('i', 0)
  const [shown, setShown] = useKept('shown', false)
  const [said, setSaid] = useKept('said', null) // Which one did you hear?: 'a' | 'b'
  const [chose, setChose] = useKept('chose', null) // a csapat válasza (Pick: index, Hear: 'a' | 'b')
  const [judged, setJudged] = useKept('judged', null) // Decode / gépi hang nélkül: a tanár ítélete
  const ts = useTeamScore(doc, day, { forms: ['class', 'teams'] })
  const [burst, fire] = useBurst()
  const lvl = levels.find((x) => x.lv === lv)
  const hearPool = pairs.filter((x) => x.lv <= lv)
  const start = () => {
    let d = []
    if (mode === 'symbols') {
      const words = all.filter((w) => w.lv === lv)
      d = (lvl?.new || '').split(/\s+/).filter(Boolean).map((sym) => ({ sym, ex: words.find((w) => w.ipa.includes(sym)) || words[0] }))
    } else if (lv === 'b12') d = shuffle(ext).slice(0, count)
    else if (mode === 'hear') d = shuffle(hearPool).slice(0, count)
    else {
      d = levelDeck(all, lv, count)
      if (mode === 'pick') d = d.map((w) => ({ ...w, opts: shuffle([{ ipa: w.ipa, ok: true }, ...w.x.filter(Boolean).map((ipa) => ({ ipa, ok: false }))]) }))
    }
    setDeck(d); setI(0); setShown(false); setSaid(null); setChose(null); setJudged(null); ts.start()
  }
  const T = (t = ts.who) => ts.name(t)
  // a csapat válasza: jó → pont (+ ünneplés), rossz → a helyes megoldás
  const answer = (ok, label) => {
    if (ts.on) ts.answer(ok)
    fire(ok ? 'yes' : 'oops', ok ? (ts.on ? `+1 ${T()}` : 'Correct!') : `It was ${label}`)
  }
  const pickOpt = (k) => {
    if (shown || mode !== 'pick') return
    setChose(k); setShown(true)
    const right = deck[i].opts.findIndex((o) => o.ok)
    answer(k === right, String.fromCharCode(65 + right))
  }
  const pickSide = (side) => {
    if (shown || mode !== 'hear') return
    setChose(side)
    if (voice.on) { if (!said) return; setShown(true); answer(side === said, said.toUpperCase()) }
  }
  const judge = (ok) => {
    setJudged(ok)
    if (mode === 'hear') { setShown(true); setSaid(ok ? chose : chose === 'a' ? 'b' : 'a'); answer(ok, (ok ? chose : chose === 'a' ? 'b' : 'a').toUpperCase()) }
    else if (ts.on) { ts.answer(ok); if (ok) fire('yes', `+1 ${T()}`) }
  }
  const reveal = () => {
    if (shown) return
    setShown(true)
    if (mode === 'decode') fire('yes', deck[i].w)
    if (mode === 'pick') fire('yes', String.fromCharCode(65 + deck[i].opts.findIndex((o) => o.ok)))
    if (mode === 'hear' && said) fire('yes', said.toUpperCase())
  }
  const next = () => { if (i < deck.length - 1) { setI(i + 1); setShown(false); setSaid(null); setChose(null); setJudged(null); ts.next(i + 1, deck.length) } }
  const step = () => (mode === 'symbols' ? next() : !shown ? reveal() : next())
  useSpace(step, !!deck)
  const sayIt = () => { const side = said || (Math.random() < 0.5 ? 'a' : 'b'); setSaid(side); speak(deck[i][side], { ...voice, rate: 0.75 }) }

  if (!deck) {
    return (
      <FullScreen color="#5C2A78" onClose={onClose} className="cr-cm cr-tx cr-sc">
        <div className="cr-cm__setup">
          <Head art="pronunciation" title="Sound Code" lead="Crack the code of English sounds: read, choose and hear the phonemic script." />
          <div className="cr-sc__levels">
            {levels.map((x) => (
              <button key={x.lv} className={lv === x.lv ? 'is-on' : ''} onClick={() => setLv(x.lv)}>
                <b>{x.lv}</b><span>{x.name}</span><Ipa>{x.new}</Ipa>
              </button>
            ))}
            {ext.length > 0 && (
              <button className={lv === 'b12' ? 'is-on' : ''} onClick={() => { setLv('b12'); setMode('decode') }}>
                <b>B1–B2</b><span>Unit {ud.n} words – read the code</span><Ipa>{ext[0].ipa}</Ipa>
              </button>
            )}
          </div>
          <Chips label="Game" wide items={SC_MODES.filter(([id]) => lv !== 'b12' || id === 'decode').map(([id, t]) => [id, t])} on={mode} set={setMode} />
          <p className="cr-tx__none">{SC_MODES.find((m) => m[0] === mode)[2]}</p>
          {mode !== 'symbols' && <Chips label={mode === 'hear' ? 'Pairs' : 'Words'} items={[[8, '8'], [10, '10'], [16, '16'], [20, '20']]} on={count} set={setCount} />}
          {mode === 'hear' && <VoicePick v={voice} sample="ship, sheep" />}
          {mode !== 'symbols' && <GameStart ts={ts} doc={doc} />}
          <button className="cr-cm__go" disabled={!data || (mode === 'hear' && !hearPool.length)} onClick={start}>
            {!data ? 'Loading…' : mode === 'hear' && !hearPool.length ? 'Pairs start at level 2' : 'Start'}
          </button>
        </div>
        {mode !== 'symbols' && <TeamScore ts={ts} turns doc={doc} day={day} game="Sound Code" onWin={onWin} />}
      </FullScreen>
    )
  }
  const cur = deck[i]
  const last = i >= deck.length - 1
  return (
    <FullScreen color="#5C2A78" onClose={onClose} className="cr-cm cr-tx cr-sc">
      <div className="cr-tx__play">
        <div className="cr-cm__top"><span>{lv === 'b12' ? 'B1–B2 words' : `Level ${lv}`} · {SC_MODES.find((m) => m[0] === mode)[1]}</span><span className="cr-cm__dots">{deck.map((_, k) => <i key={k} className={k < i ? 'is-done' : k === i ? 'is-now' : ''} />)}</span></div>
        {mode !== 'symbols' && <TurnBadge ts={ts} />}
        <AnimatePresence mode="wait">
          <motion.div key={i} className="cr-sc__stage" initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -16 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }}>
            {mode === 'symbols' && (
              <>
                <Ipa className="cr-sc__sym">{cur.sym}</Ipa>
                {cur.ex && <div className="cr-sc__ex"><b>{cur.ex.w}</b><Ipa>{cur.ex.ipa}</Ipa><small>{cur.ex.hu}</small></div>}
              </>
            )}
            {mode === 'decode' && (
              <>
                <Ipa className="cr-sc__code">{cur.ipa}</Ipa>
                {shown
                  ? <motion.div className="cr-sc__ans" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}><b>{cur.w}</b><small>{cur.hu}</small></motion.div>
                  : <p className="cr-cm__ask">What’s the word?</p>}
              </>
            )}
            {mode === 'pick' && (
              <>
                <div className="cr-sc__ans"><b>{cur.w}</b><small>{cur.hu}</small></div>
                <div className="cr-sc__opts">
                  {cur.opts.map((o, k) => (
                    <button key={k} onClick={() => pickOpt(k)} disabled={shown} className={shown ? (o.ok ? 'is-ok' : chose === k ? 'is-bad' : 'is-off') : ''}><i>{String.fromCharCode(65 + k)}</i><Ipa>{o.ipa}</Ipa></button>
                  ))}
                </div>
              </>
            )}
            {mode === 'hear' && (
              <>
                <p className="cr-cm__ask">Which one did you hear? <span className="cr-sc__c"><Ipa>{cur.c}</Ipa></span></p>
                <div className="cr-sc__pair">
                  {['a', 'b'].map((side) => (
                    <button key={side} onClick={() => pickSide(side)} disabled={shown || (voice.on && !said)} className={shown ? (said === side ? 'is-ok' : chose === side ? 'is-bad' : 'is-off') : chose === side ? 'is-chosen' : ''}>
                      <i>{side.toUpperCase()}</i><b>{cur[side]}</b><Ipa>{cur[side === 'a' ? 'ia' : 'ib']}</Ipa>
                    </button>
                  ))}
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
        <div className="cr-cm__btns">
          {mode === 'symbols' && <>
            {i > 0 && <button className="cr-tx__soft" data-swipe-prev onClick={() => setI(i - 1)}>‹ Back</button>}
            {!last ? <button className="cr-cm__go" data-swipe-next onClick={next}>Next sound <Kbd /></button> : <button className="cr-cm__go" onClick={() => setDeck(null)}>Done</button>}
            {voice.on && cur.ex && <button className="cr-tx__soft" onClick={() => speak(cur.ex.w, { ...voice, rate: 0.75 })}><Art name="speaker" className="cr-art cr-art--xs" /> Say it</button>}
          </>}
          {(mode === 'decode' || mode === 'pick') && <>
            {!shown && mode === 'pick' && <span className="cr-tx__tip">{ts.on ? `${T()}: click their answer` : 'Click the answer'}</span>}
            {!shown ? <button className={mode === 'pick' ? 'cr-tx__soft' : 'cr-cm__go'} onClick={reveal}>Reveal <Kbd /></button>
              : mode === 'decode' && ts.on && judged == null ? <><button className="cr-cm__go" onClick={() => judge(true)}>✓ {T()} got it</button><button className="cr-tx__soft" onClick={() => judge(false)}>✗ Missed</button></>
                : !last ? <button className="cr-cm__go" data-swipe-next onClick={next}>Next word{ts.on ? ` · ${ts.name(ts.turnFor(i + 1))}` : ''} <Kbd /></button>
                  : ts.on ? <button className="cr-cm__go" onClick={() => ts.setStage('end')}>Finish · who won?</button> : <button className="cr-cm__go" onClick={start}>↻ New words</button>}
            {voice.on && shown && <button className="cr-tx__soft" onClick={() => speak(cur.w, { ...voice, rate: 0.75 })}><Art name="speaker" className="cr-art cr-art--xs" /> Say it</button>}
          </>}
          {mode === 'hear' && <>
            {voice.on
              ? <>
                <button className={shown || said ? 'cr-tx__soft' : 'cr-cm__go'} onClick={sayIt}><Art name="speaker" className="cr-art cr-art--xs" /> {said ? 'Say it again' : 'Say it'}</button>
                {!shown && said && <span className="cr-tx__tip">{ts.on ? `${T()}: click their answer` : 'Click the answer'}</span>}
                {!shown && said && <button className="cr-tx__soft" onClick={reveal}>Reveal <Kbd /></button>}
              </>
              : !shown && (chose
                ? <><span className="cr-sc__teach">{ts.on ? T() : 'They'} said {chose.toUpperCase()} –</span><button className="cr-cm__go" onClick={() => judge(true)}>✓ Right</button><button className="cr-tx__soft" onClick={() => judge(false)}>✗ Wrong</button></>
                : <span className="cr-sc__teach">You say one – then click the team’s answer</span>)}
            {shown && (!last ? <button className="cr-cm__go" data-swipe-next onClick={next}>Next pair{ts.on ? ` · ${ts.name(ts.turnFor(i + 1))}` : ''} <Kbd /></button>
              : ts.on ? <button className="cr-cm__go" onClick={() => ts.setStage('end')}>Finish · who won?</button> : <button className="cr-cm__go" onClick={start}>↻ New pairs</button>)}
          </>}
          <button className="cr-cm__ghost" onClick={() => { synth?.cancel(); setDeck(null) }}>Settings</button>
        </div>
      </div>
      {mode !== 'symbols' && <TeamScore ts={ts} turns doc={doc} day={day} game="Sound Code" onWin={onWin} />}
      {burst}
    </FullScreen>
  )
}

// ───────────── Writing Challenge ─────────────
// kisorsolt írásfeladat-kártya (műfaj, téma, bekezdésterv, kötelező szavak, kötőszavak, nyelvtan, Gold szinten twist),
// visszaszámláló, a végén ön- és társértékelés a szempontrendszerrel
const parseLevel = (t = '') => {
  const words = t.match(/(\d+)\s*[–-]\s*(\d+)\s*words/)
  return { words: words ? `${words[1]}–${words[2]}` : '', must: Number(t.match(/(\d+)\s*must-use/)?.[1] || 3), linkers: Number(t.match(/(\d+)\s*linkers/)?.[1] || 2), twist: /twist/i.test(t), mins: Number(t.match(/(\d+)\s*minutes/)?.[1] || 15) }
}
// „level-up” kötőszavak és fordulatok csoportonként (Silver: keverve a könyviekkel, Gold: ezekből, ha van)
const STEP_UP = {
  Positive: ['breathtaking', 'unforgettable', 'stunning', 'well worth a visit', 'one of a kind', 'packed with history'],
  Negative: ['overcrowded', 'overpriced', 'disappointing', 'a bit of a tourist trap', 'not worth the money'],
  Linkers: ['as well as', 'which is why', 'not only … but also', 'apart from', 'as a result'],
  Sequencing: ['to begin with', 'shortly afterwards', 'before long', 'eventually', 'at last', 'by the time'],
  Time: ['as soon as', 'all of a sudden', 'just as', 'out of the blue', 'meanwhile', 'the moment'],
  Opinion: ['As far as I’m concerned', 'From my point of view', 'I strongly believe that', 'To be honest', 'I’m convinced that'],
  Adding: ['Furthermore', 'Moreover', 'On top of that', 'In addition', 'Not only that, but'],
  Advice: ['If I were you, I’d …', 'It might be a good idea to …', 'Make sure you …', 'You’d better …', 'It’s definitely worth …'],
  'Opinion / experience': ['What I liked most was …', 'I was really impressed by …', 'It turned out to be …', 'I’d never seen anything like it'],
  Pronouns: ['which', 'where', 'who', 'this means that'],
  Contrast: ['whereas', 'even though', 'despite', 'in spite of', 'nevertheless', 'while it’s true that'],
  Concluding: ['On balance', 'Taking everything into account', 'In conclusion', 'All things considered'],
  Opening: ['Thanks for your last email – it was lovely to hear from you.', 'Guess what? I’ve got some exciting news!', 'You won’t believe what happened …'],
  Closing: ['Can’t wait to hear all your news!', 'Give my love to …', 'Let me know what you think.', 'Speak soon!'],
  Introduction: ['This report aims to …', 'The purpose of this report is to …'],
  Description: ['It is designed for …', 'What makes it stand out is …', 'It offers a wide range of …'],
  Reasons: ['A major advantage is that …', 'Another reason is that …', 'Not only is it …, but it is also …'],
  Conclusion: ['To conclude, …', 'All things considered, I would highly recommend …', 'It is, without doubt, …'],
  Formal: ['I would like to apply for the position of …', 'I would be grateful if you could …', 'Please find attached …', 'I am particularly interested in …', 'I believe I would be a valuable member of your team.'],
}
const linkerHu = (data, x) => data?.linkerHu?.[x] || data?.linkerHu?.[x.replace(/’/g, "'")] || data?.linkerHu?.[x.replace(/,$/, '')] || data?.linkerHu?.[x.toLowerCase()] || ''
const isUp = (label, x) => (STEP_UP[label] || []).includes(x)
const planText = (x) => x.replace(/^\d+\s*[.)]?\s*/, '')
const pickOne = (list, not = []) => { const pool = list.filter((x) => !not.includes(x)); return (pool.length ? pool : list)[Math.floor(Math.random() * (pool.length ? pool : list).length)] }
function WritingChallenge({ doc, day, onClose }) {
  const [unit, setUnit] = useUnit(doc, day)
  const [src, setSrc] = useKept('src', 'both') // a kötelező szavak forrása
  const [data] = useWordData(unit.map((u) => Math.max(1, u)), src)
  const all = useMemo(() => data?.writing || [], [data])
  const rub = data?.rubric
  const ts = useTeamScore(doc, day, { forms: ['alone', 'pairs', 'groups'] })
  const [level, setLevel] = useKept('level', 'Silver')
  const [only, setOnly] = useKept('only', false)
  const [genre, setGenre] = useKept('genre', 'random') // a műfaj egysége (unit), vagy random
  const [topic, setTopic] = useKept('topic', 'random')
  const [card, setCard] = useKept('card', null)
  const [mins, setMins] = useKept('mins', null)
  const [stage, setStage] = useKept('stage', 'card') // card | check
  // magyar jelentések: alapból kikapcsolva, bekapcsolható (a gép megjegyzi)
  const [hu, setHu] = useState(() => localStorage.getItem('cr-wc-hu2') === 'on')
  const toggleHu = () => setHu((v) => { localStorage.setItem('cr-wc-hu2', v ? 'off' : 'on'); return !v })
  const huOf = (x) => linkerHu(data, x)
  const [burst, fire] = useBurst()
  const N = Math.max(1, ...unit)
  const open = all.filter((g) => (only ? unit.includes(g.unit) : g.unit <= N))
  useOnChange(only, () => { setGenre('random'); setTopic('random') })
  useOnChange(N, () => { setGenre('random'); setTopic('random') })
  useOnChange(genre, () => setTopic('random'))
  const lv = (rub?.levels || []).find((x) => x.name === level)
  const L = parseLevel(lv?.text)
  const total = (mins || L.mins) * 60
  const clock = useCountdown(total, () => { play('alarm'); fire('yes', 'Pens down!') })
  const unitWords = useMemo(() => (data?.words || []).filter((w) => !w.x && w.w.length <= 22 && !/[/…(]/.test(w.w)), [data])
  const own = all.find((g) => g.unit === N)
  // Bronze: a könyv listája · Silver: fele „level-up” · Gold: mind „level-up”, ha a csoportnak van
  const linkersOf = (g, n, lev) => {
    const grp = pickOne(g.linkers)
    const label = grp?.label || 'Linkers'
    const book = shuffle(grp?.items || [])
    const up = shuffle(STEP_UP[label] || [])
    const nUp = lev === 'Gold' ? n : lev === 'Silver' ? Math.ceil(n / 2) : 0
    const items = [...up.slice(0, nUp), ...book].slice(0, n)
    const rest = shuffle(g.linkers.filter((x) => x !== grp).flatMap((x) => x.items))
    return { label, items: [...items, ...rest].slice(0, n) }
  }
  const draw = () => {
    const g = genre === 'random' ? pickOne(open) : open.find((x) => x.unit === genre) || pickOne(open)
    if (!g) return
    const t = topic !== 'random' && g.topics.includes(topic) ? topic : pickOne(g.topics)
    setCard({ g, topic: t, words: shuffle(unitWords).slice(0, L.must), linkers: linkersOf(g, L.linkers, level), twist: L.twist ? pickOne(rub?.twists || []) : null, level, unit: N, grammar: own?.grammar || g.grammar, also: g.unit !== N ? g.grammar : null })
    setStage('card'); clock.reset(); play('pick')
  }
  const reroll = (what, k) => {
    play('tick')
    setCard((c) => {
      if (what === 'topic') return { ...c, topic: pickOne(c.g.topics, [c.topic]) }
      if (what === 'twist') return { ...c, twist: pickOne(rub?.twists || [], [c.twist]) }
      if (what === 'word') { const nw = pickOne(unitWords.filter((w) => !c.words.some((x) => x.w === w.w))); return nw ? { ...c, words: c.words.map((w, i) => (i === k ? nw : w)) } : c }
      if (what === 'linker') {
        const grp = c.g.linkers.find((x) => x.label === c.linkers.label) || c.g.linkers[0]
        const up = STEP_UP[c.linkers.label] || []
        const base = c.level === 'Bronze' || !up.length ? grp.items : isUp(c.linkers.label, c.linkers.items[k]) || c.level === 'Gold' ? up : grp.items
        const pool = [...base, ...(c.level === 'Bronze' ? c.g.linkers.flatMap((x) => x.items) : [])].filter((x) => !c.linkers.items.includes(x))
        return pool.length ? { ...c, linkers: { ...c.linkers, items: c.linkers.items.map((x, i) => (i === k ? pickOne(pool) : x)) } } : c
      }
      return c
    })
  }
  const Re = ({ what, k, label }) => <button className="cr-wc__re" onClick={() => reroll(what, k)} aria-label={`New ${label}`} title={`New ${label}`}>↻</button>

  if (!card) {
    const gsel = genre === 'random' ? null : open.find((x) => x.unit === genre)
    return (
      <FullScreen color="#24603A" onClose={onClose} className="cr-cm cr-tx cr-wc">
        <div className="cr-cm__setup">
          <Head art="writing" title="Writing Challenge" lead="Draw a writing card, write on paper against the clock – then check your text with the rubric." />
          <Chips label="Units" items={unitItems.filter(([u]) => u > 0)} on={unit} set={setUnit} />
          <Chips label="Words" items={WORD_SRC} on={src} set={setSrc} />
          <div className="cr-wc__levels">
            {(rub?.levels || []).map((x) => (
              <button key={x.name} className={`is-${x.name.toLowerCase()}${level === x.name ? ' is-on' : ''}`} onClick={() => { setLevel(x.name); setMins(null) }}>
                <b>{x.name}</b><span>{x.text}</span>
              </button>
            ))}
          </div>
          <div className="cr-cm__row">
            <span className="cr-cm__lbl">Genre</span>
            <select className="cr-tx__select" value={genre} onChange={(e) => setGenre(e.target.value === 'random' ? 'random' : Number(e.target.value))}>
              <option value="random">Random ({open.length} unlocked)</option>
              {open.map((g) => <option key={g.unit} value={g.unit}>Unit {g.unit} · {g.genre}</option>)}
            </select>
            <button className={`cr-cm__chip${only ? ' is-on' : ''}`} onClick={() => setOnly((o) => !o)}>{unit.length > 1 ? 'Only these units' : 'Only this unit'}</button>
          </div>
          {gsel && (
            <div className="cr-cm__row">
              <span className="cr-cm__lbl">Topic</span>
              <select className="cr-tx__select" value={topic} onChange={(e) => setTopic(e.target.value)}>
                <option value="random">Random topic</option>
                {gsel.topics.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          )}
          <GameStart ts={ts} doc={doc} />
          <button className="cr-cm__go" disabled={!open.length || !rub} onClick={() => { ts.start(); draw() }}>{data ? <><Art name="pack" className="cr-art cr-art--xs" /> Draw challenge</> : 'Loading…'}</button>
        </div>
      </FullScreen>
    )
  }

  const g = card.g
  const CL = parseLevel((rub?.levels || []).find((x) => x.name === card.level)?.text)
  if (stage === 'check') {
    const peer = (rub?.peer?.[0]?.text || '').split(' | ')
    return (
      <FullScreen color="#24603A" onClose={onClose} className="cr-cm cr-tx cr-wc">
        <div className="cr-tx__play is-wide">
          <p className="cr-tx__top">Check your writing · {g.genre}</p>
          <div className="cr-wc__check">
            <section className="cr-wc__panel">
              <h3>Rubric <small>/ {(rub?.rubric || []).length * 2}</small></h3>
              <table className="cr-wc__rubric"><tbody>
                {(rub?.rubric || []).map((r) => (
                  <tr key={r.name}><th>{r.name}</th>{r.text.split(' | ').map((t, k) => <td key={k}><b>{k}</b>{t.replace(/^\d\s*[–-]\s*/, '')}</td>)}</tr>
                ))}
              </tbody></table>
            </section>
            <section className="cr-wc__panel">
              <h3>Challenge</h3>
              <ul className="cr-wc__ticks">
                {card.words.map((w) => <li key={w.w}>☐ {w.w}<LvTag w={w} /></li>)}
                {card.linkers.items.map((x) => <li key={x}>☐ {x}</li>)}
                {card.twist && <li>☐ Twist: {card.twist}</li>}
              </ul>
              <h3>{g.genre} – checklist</h3>
              <ul className="cr-wc__ticks">{g.check.map((x) => <li key={x}>☐ {x}</li>)}</ul>
            </section>
            <section className="cr-wc__panel is-peer">
              <h3>Two stars and a wish</h3>
              {peer.map((x, k) => <p key={k}><span>{k < 2 ? <Art name="star" className="cr-art cr-art--xs" /> : <Art name="wand" className="cr-art cr-art--xs" />}</span>{x.replace(/^(Star \d|Wish):\s*/, '')}</p>)}
              <small>Swap papers with your partner. Score with the rubric, then write two stars and a wish.</small>
            </section>
          </div>
          <div className="cr-cm__btns">
            <button className="cr-tx__soft" onClick={() => setStage('card')}>‹ Back to the card</button>
            <button className="cr-cm__ghost" onClick={() => { clock.pause(); setCard(null) }}>New challenge</button>
          </div>
        </div>
      </FullScreen>
    )
  }
  return (
    <FullScreen color="#24603A" onClose={onClose} className="cr-cm cr-tx cr-wc">
      <div className="cr-wc__card">
        <header className="cr-wc__head">
          <div>
            <span className={`cr-wc__lv is-${card.level.toLowerCase()}`}>{card.level}</span>
            <span className="cr-wc__genre">{g.genre}</span>
            <span className={`cr-wc__style is-${g.style}`}>{g.style}</span>
          </div>
          <h2>{card.topic}<Re what="topic" label="topic" /></h2>
          <p className="cr-wc__len">{CL.words} words · {g.plan.length} paragraphs</p>
        </header>
        <div className="cr-wc__body">
          <section>
            <h3>Paragraph plan</h3>
            <ol className="cr-wc__plan">{g.plan.map((x, k) => <li key={k}>{planText(x)}</li>)}</ol>
            <h3>Grammar to use</h3>
            <p className="cr-wc__gram">{card.grammar}</p>
            {card.also && <p className="cr-wc__also"><b>Also useful:</b> {card.also}</p>}
          </section>
          <section>
            <h3>Must-use words</h3>
            <div className="cr-wc__chips">{card.words.map((w, k) => <span key={k} className="cr-wc__w">{w.w}<LvTag w={w} />{hu && <small>{w.hu}</small>}<Re what="word" k={k} label="word" /></span>)}</div>
            <h3>{card.linkers.label}</h3>
            <div className="cr-wc__chips">{card.linkers.items.map((x, k) => <span key={k} className={`cr-wc__l${isUp(card.linkers.label, x) ? ' is-up' : ''}`}>{isUp(card.linkers.label, x) && <small>level up</small>}{x}{hu && huOf(x) && <i className="cr-wc__hu">{huOf(x)}</i>}<Re what="linker" k={k} label="linker" /></span>)}</div>
            {card.twist && (
              <motion.div className="cr-wc__twist" initial={{ rotate: -4, scale: 0.8, opacity: 0 }} animate={{ rotate: -1.5, scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 12, delay: 0.3 }}>
                <b><Art name="twist" className="cr-art cr-art--xs" /> Twist</b><span>{card.twist}</span><Re what="twist" label="twist" />
              </motion.div>
            )}
          </section>
        </div>
      </div>
      <div className="cr-wc__timer">
        <Clock left={clock.left} total={total} />
        <div>
          {clock.run ? <button className="cr-tx__soft" onClick={clock.pause}>Pause</button> : <button className="cr-cm__go" onClick={clock.start}>{clock.left === total ? `▶ Start ${total / 60} min` : clock.left === 0 ? '↻ Again' : '▶ Go on'}</button>}
          {!clock.run && clock.left === total && (
            <span className="cr-wc__mins">
              <button onClick={() => setMins(Math.max(5, total / 60 - 1))} aria-label="One minute less">−</button>
              <button onClick={() => setMins(Math.min(45, total / 60 + 1))} aria-label="One minute more">+</button>
            </span>
          )}
          {clock.left !== total && <button className="cr-cm__ghost" onClick={clock.reset}>Reset</button>}
        </div>
        <button className={`cr-wc__meanings${hu ? ' is-on' : ''}`} onClick={toggleHu} title="Hungarian meanings under the words and linkers">HU {hu ? 'Meanings on' : 'Meanings off'}</button>
        <button className="cr-tx__soft" onClick={() => setStage('check')}>✓ Check</button>
        <button className="cr-cm__ghost" onClick={() => { clock.pause(); setCard(null) }}>Settings</button>
      </div>
      {burst}
    </FullScreen>
  )
}

// ───────────── True / False race ─────────────
// állítások a lecke szövegéből: igaz = a szöveg egy mondata, hamis = ugyanaz egy kicserélt részlettel
// (nap, szám, szín, szólista-szó azonos szófajból, vagy tagadás) – a felfedésnél a szöveg mondata, a cserélt rész kiemelve
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const NUMS = ['two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']
const FAMILY = ['mum', 'dad', 'sister', 'brother', 'grandma', 'grandpa', 'aunt', 'uncle', 'cousin']
const COLOURS = ['red', 'blue', 'green', 'yellow', 'black', 'white', 'brown', 'grey', 'pink', 'orange', 'purple']
const NEG = [[/\b(is|was|are|were|can|could|should|must)\b(?! not)(?!n't)/, (m) => (m === 'can' ? 'can’t' : `${m}n’t`)],
  [/\b(is|was|are|were|could|should)n['’]t\b/, (m) => m.replace(/n['’]t$/, '')], [/\bcan['’]t\b/, () => 'can'], [/\bwon['’]t\b/, () => 'will']]
function falsify(sent, words) {
  const tries = []
  // a közeli elemre cserél (nyolc → hét / kilenc), hogy az állítás hihető maradjon
  const swapList = (list, near = false) => {
    const re = new RegExp(`\\b(${list.join('|')})(?=s?\\b)`, 'i')
    const m = sent.match(re)
    if (!m) return null
    const at = list.findIndex((x) => x.toLowerCase() === m[1].toLowerCase())
    const others = list.filter((x, k) => k !== at && (!near || Math.abs(k - at) <= 2) && !sent.toLowerCase().includes(x.toLowerCase()))
    if (!others.length) return null
    let o = others[Math.floor(Math.random() * others.length)]
    if (m[1][0] === m[1][0].toUpperCase()) o = o[0].toUpperCase() + o.slice(1)
    return { text: sent.replace(re, o), was: m[1], now: o }
  }
  tries.push(() => swapList(DAYS), () => swapList(NUMS, true), () => swapList(COLOURS), () => swapList(FAMILY))
  tries.push(() => {
    const m = sent.match(/\b(\d{1,4})\b/)
    if (!m) return null
    const n = Number(m[1]); const o = String(n >= 1900 ? n + 10 : n <= 2 ? n + 3 : Math.random() < 0.5 ? n * 2 : Math.max(1, Math.round(n / 2)))
    return o === m[1] ? null : { text: sent.replace(m[1], o), was: m[1], now: o }
  })
  tries.push(() => {
    const hits = vocabIn(sent, words).filter((h) => !h.key.includes(' '))
    for (const h of shuffle(hits)) {
      const me = words.find((w) => cleanWord(w.w).toLowerCase() === h.key)
      const pool = words.filter((w) => w.c && w.c === me?.c && !cleanWord(w.w).includes(' ') && !sent.toLowerCase().includes(cleanWord(w.w).toLowerCase()) && !/[/…(]/.test(w.w))
      if (!pool.length || h.w.toLowerCase() !== h.key) continue // csak a toldalék nélküli alak cserélhető biztonságosan
      const o = cleanWord(pool[Math.floor(Math.random() * pool.length)].w)
      return { text: sent.slice(0, h.s) + o + sent.slice(h.e), was: h.w, now: o }
    }
    return null
  })
  tries.push(() => {
    for (const [re, f] of NEG) { const m = sent.match(re); if (m) return { text: sent.replace(re, f(m[0])), was: m[0], now: f(m[0]) } }
    return null
  })
  for (const t of tries) { const r = t(); if (r && r.text !== sent) return r }
  return null
}
const cleanSent = (x) => x.replace(/^[AB]: /, '').trim()
function makeStatements(text, words, n) {
  const sents = sentencesOf(text).map(cleanSent).filter((x) => { const k = x.split(' ').length; return k >= 5 && k <= 28 && !/\?$/.test(x) })
  const out = []
  shuffle(sents).forEach((x) => {
    if (out.length >= n) return
    const wantFalse = out.filter((o) => !o.ok).length < Math.ceil(n / 2)
    const f = wantFalse ? falsify(x, words) : null
    out.push(f ? { text: f.text, ok: false, src: x, was: f.was, now: f.now } : { text: x, ok: true, src: x })
  })
  return shuffle(out)
}
// a forrásmondat, a cserélt rész kiemelve
const Marked = ({ src, was }) => {
  if (!was) return <>{src}</>
  const k = src.indexOf(was)
  return k < 0 ? <>{src}</> : <>{src.slice(0, k)}<mark>{was}</mark>{src.slice(k + was.length)}</>
}
function TrueFalseRace({ doc, day, onClose, onWin }) {
  const [unit, setUnit] = useUnit(doc, day)
  const [data, texts, sel, setSel, used, markUsed] = useTexts(unit, 'tfrace')
  const ts = useTeamScore(doc, day, { forms: ['class', 'teams'] })
  const [n, setN] = useKept('n', 8)
  const [secs, setSecs] = useKept('secs', 60)
  const [keep, setKeep] = useKept('keep', false) // a szöveg látható marad az állításoknál
  const [game, setGame] = useKept('game', null) // { t, items }
  const [stage, setStage] = useKept('stage', 'read') // read | play
  const [i, setI] = useKept('i', 0)
  const [said, setSaid] = useKept('said', null) // true | false
  const [burst, fire] = useBurst()
  const clock = useCountdown(secs || 60, () => { play('alarm'); fire('yes', 'Texts down!'); setStage('play') })
  const start = () => {
    const t = texts[sel]
    setGame({ t, items: makeStatements(t.text, data.words, n) }); setStage('read'); setI(0); setSaid(null); markUsed(t); clock.reset()
    ts.start()
  }
  const vote = (v) => {
    if (said != null || stage !== 'play') return
    const ok = v === game.items[i].ok
    setSaid(v)
    if (ts.on) ts.answer(ok)
    fire(ok ? 'yes' : 'oops', ok ? (ts.on ? `+1 ${ts.name(ts.who)}` : 'Correct!') : (game.items[i].ok ? 'It was TRUE' : 'It was FALSE'))
  }
  const next = () => { if (i < game.items.length - 1) { setI(i + 1); setSaid(null); ts.next(i + 1, game.items.length) } }
  useSpace(() => (stage === 'read' ? (clock.run ? null : secs ? clock.start() : setStage('play')) : said != null ? next() : null), !!game)
  if (!game) {
    return (
      <FullScreen color="#1E5A7A" onClose={onClose} className="cr-cm cr-tx">
        <div className="cr-cm__setup">
          <Head art="fastest" title="True / False race" lead="Read the text fast – then the text goes away. Statements come one by one: true or false? The teams take turns, a right answer scores a point." />
          <Chips label="Units" items={unitItems} on={unit} set={setUnit} />
          <TextPick texts={texts} sel={sel} set={setSel} used={used} />
          <Chips label="Reading" items={[[30, '30 s'], [60, '1 min'], [90, '1½ min'], [0, 'No timer']]} on={secs} set={setSecs} />
          <Chips label="Statements" items={[[6, '6'], [8, '8'], [10, '10']]} on={n} set={setN} />
          <Chips label="Text" items={[[false, 'Hide it'], [true, 'Keep it visible']]} on={keep} set={setKeep} />
          <GameStart ts={ts} doc={doc} />
          <button className="cr-cm__go" disabled={!texts.length || !data} onClick={start}>{data ? 'Start' : 'Loading…'}</button>
        </div>
        <TeamScore ts={ts} turns doc={doc} day={day} game="True / False race" onWin={onWin} />
      </FullScreen>
    )
  }
  const cur = game.items[i]
  return (
    <FullScreen color="#1E5A7A" onClose={onClose} className="cr-cm cr-tx">
      <div className="cr-tx__play is-wide">
        <p className="cr-tx__top">{game.t.l} · {game.t.title}</p>
        {stage === 'read' ? (
          <>
            <motion.div className="cr-tx__paper" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>{game.t.text}</motion.div>
            {secs > 0 && <Clock left={clock.left} total={secs} />}
            <div className="cr-cm__btns">
              {secs > 0 && !clock.run && clock.left === secs && <button className="cr-cm__go" onClick={clock.start}>▶ Read – {secs} seconds <Kbd /></button>}
              {secs > 0 && clock.run && <button className="cr-tx__soft" onClick={clock.pause}>Pause</button>}
              <button className={secs ? 'cr-tx__soft' : 'cr-cm__go'} onClick={() => { clock.pause(); setStage('play') }}>{secs ? 'Texts down – statements!' : 'Statements →'}</button>
              <button className="cr-cm__ghost" onClick={() => setGame(null)}>Settings</button>
            </div>
          </>
        ) : (
          <>
            <div className="cr-cm__top"><span>Statement {i + 1} of {game.items.length}</span><span className="cr-cm__dots">{game.items.map((_, k) => <i key={k} className={k < i ? 'is-done' : k === i ? 'is-now' : ''} />)}</span></div>
            <TurnBadge ts={ts} />
            <AnimatePresence mode="wait">
              <motion.p key={i} className={`cr-tf__st${said != null ? (cur.ok ? ' is-true' : ' is-false') : ''}`} initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -16 }}>
                {cur.text}
              </motion.p>
            </AnimatePresence>
            {said != null && (
              <motion.div className="cr-tf__ans" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <b>{cur.ok ? '✓ True' : '✗ False'}</b>
                {!cur.ok && <p>The text says: “<Marked src={cur.src} was={cur.was} />”</p>}
              </motion.div>
            )}
            {keep && <div className="cr-tx__paper is-small">{game.t.text}</div>}
            <div className="cr-cm__btns">
              {said == null
                ? <>
                  <button className="cr-tf__btn is-true" onClick={() => vote(true)}>✓ True</button>
                  <button className="cr-tf__btn is-false" onClick={() => vote(false)}>✗ False</button>
                </>
                : i < game.items.length - 1
                  ? <button className="cr-cm__go" data-swipe-next onClick={next}>Next statement{ts.on ? ` · ${ts.name(ts.turnFor(i + 1))}` : ''} <Kbd /></button>
                  : ts.on ? <button className="cr-cm__go" onClick={() => ts.setStage('end')}>Finish · who won?</button> : <button className="cr-cm__go" onClick={start}>↻ Again</button>}
              <button className="cr-tx__soft" onClick={() => setKeep((k) => !k)}>{keep ? 'Hide the text' : 'Show the text'}</button>
              <button className="cr-cm__ghost" onClick={() => setGame(null)}>Settings</button>
            </div>
          </>
        )}
      </div>
      <TeamScore ts={ts} turns doc={doc} day={day} game="True / False race" onWin={onWin} />
      {burst}
    </FullScreen>
  )
}

// ───────────── Scan it! ─────────────
// a szöveg végig látszik; jön egy feladvány (a szó angol meghatározása vagy magyar jelentése) – melyik csapat találja meg előbb a szövegben?
function ScanIt({ doc, day, onClose, onWin }) {
  const [unit, setUnit] = useUnit(doc, day)
  const [data, texts, sel, setSel, used, markUsed] = useTexts(unit, 'scan')
  const ts = useTeamScore(doc, day, { forms: ['class', 'teams'] })
  const [n, setN] = useKept('n', 8)
  const [secs, setSecs] = useKept('secs', 20)
  const [game, setGame] = useKept('game', null) // { t, hits, items: [hit index] }
  const [i, setI] = useKept('i', 0)
  const [found, setFound] = useKept('found', false)
  const [scored, setScored] = useKept('scored', null)
  const [burst, fire] = useBurst()
  const clock = useCountdown(secs || 20, () => { play('alarm') })
  const start = () => {
    const t = texts[sel]
    const byKey = Object.fromEntries((data.words || []).map((w) => [cleanWord(w.w).toLowerCase(), w]))
    const seen = new Set()
    const hits = vocabIn(t.text, data.words).filter((h) => { if (seen.has(h.key)) return false; seen.add(h.key); return true })
      .map((h) => ({ ...h, d: byKey[h.key]?.d || '' }))
    setGame({ t, hits, items: shuffle(hits.map((_, k) => k)).slice(0, n) }); setI(0); setFound(false); setScored(null); markUsed(t); ts.start()
    if (secs) clock.restart(); else clock.reset()
  }
  const next = () => { if (i < game.items.length - 1) { setI(i + 1); setFound(false); setScored(null); if (secs) clock.restart() } }
  const show = () => { setFound(true); clock.pause(); fire('yes', game.hits[game.items[i]].w) }
  useSpace(() => (found ? next() : show()), !!game)
  if (!game) {
    return (
      <FullScreen color="#5A3E8C" onClose={onClose} className="cr-cm cr-tx">
        <div className="cr-cm__setup">
          <Head art="question" title="Scan it!" lead="The text stays on the board. A clue comes up – a definition or a meaning. Find the word in the text! The first team to say it gets the point." />
          <Chips label="Units" items={unitItems} on={unit} set={setUnit} />
          <TextPick texts={texts} sel={sel} set={setSel} used={used} />
          <Chips label="Clues" items={[[5, '5'], [8, '8'], [10, '10']]} on={n} set={setN} />
          <Chips label="Seconds" items={[[10, '10'], [20, '20'], [30, '30'], [0, 'No timer']]} on={secs} set={setSecs} />
          <GameStart ts={ts} doc={doc} />
          <button className="cr-cm__go" disabled={!texts.length || !data} onClick={start}>{data ? 'Start' : 'Loading…'}</button>
        </div>
        <TeamScore ts={ts} doc={doc} day={day} game="Scan it!" onWin={onWin} />
      </FullScreen>
    )
  }
  if (!game.items.length) {
    return (
      <FullScreen color="#5A3E8C" onClose={onClose} className="cr-cm cr-tx">
        <div className="cr-tx__play"><p className="cr-tx__none">No word-list words in this text – pick another text.</p><button className="cr-cm__go" onClick={() => setGame(null)}>Settings</button></div>
      </FullScreen>
    )
  }
  const h = game.hits[game.items[i]]
  const doneKeys = new Set(game.items.slice(0, found ? i + 1 : i).map((k) => game.hits[k].key))
  const parts = []; let at = 0
  vocabIn(game.t.text, data?.words || []).forEach((x, k) => {
    if (!doneKeys.has(x.key)) return
    parts.push(<span key={`t${k}`}>{game.t.text.slice(at, x.s)}</span>)
    parts.push(<mark key={`m${k}`} className={x.key === h.key && found ? 'is-now' : ''}>{x.w}</mark>)
    at = x.e
  })
  parts.push(<span key="end">{game.t.text.slice(at)}</span>)
  return (
    <FullScreen color="#5A3E8C" onClose={onClose} className="cr-cm cr-tx">
      <div className="cr-tx__play is-wide">
        <div className="cr-cm__top"><span>{game.t.l} · {game.t.title}</span><span className="cr-cm__dots">{game.items.map((_, k) => <i key={k} className={k < i ? 'is-done' : k === i ? 'is-now' : ''} />)}</span></div>
        <div className="cr-scan__clue">
          <AnimatePresence mode="wait">
            <motion.div key={i} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }}>
              <span className="cr-cm__lbl">Find the word</span>
              <b>{h.d || `„${h.hu}”`}</b>
              {h.d && h.hu && <small>{h.hu}</small>}
            </motion.div>
          </AnimatePresence>
          {secs > 0 && <Clock left={clock.left} total={secs} />}
        </div>
        <div className="cr-tx__paper cr-scan__text">{parts}</div>
        <div className="cr-cm__btns">
          {!found
            ? <button className="cr-cm__go" onClick={show}>Show the word <Kbd /></button>
            : <>
              {ts.on && <span className="cr-cm__ask">Who was first?</span>}
              {ts.on && ts.split.map((_, t) => (
                <button key={t} className={`cr-tx__teamb${scored === t ? ' is-on' : ''}`} style={{ '--tc': ts.color(t) }} disabled={scored != null} onClick={() => { ts.add(t, 1); setScored(t) }}>+1 {ts.name(t)}</button>
              ))}
              {i < game.items.length - 1
                ? <button className="cr-cm__go" data-swipe-next onClick={next}>Next clue <Kbd /></button>
                : ts.on ? <button className="cr-cm__go" onClick={() => ts.setStage('end')}>Finish · who won?</button> : <button className="cr-cm__go" onClick={start}>↻ Again</button>}
            </>}
          <button className="cr-cm__ghost" onClick={() => { clock.pause(); setGame(null) }}>Settings</button>
        </div>
      </div>
      <TeamScore ts={ts} doc={doc} day={day} game="Scan it!" onWin={onWin} />
      {burst}
    </FullScreen>
  )
}

const TOOLS = { gaptext: GappedText, order: SentenceOrder, tfrace: TrueFalseRace, scan: ScanIt, dictogloss: Dictogloss, race: SentenceRace, auction: SentenceAuction, tennis: VerbTennis, stress: StressPatterns, chain: ChainStory, story3: ThreeMinuteStory, sound: SoundCode, writing: WritingChallenge }
export function TextGameTool({ mode, ...props }) {
  const T = TOOLS[mode] || GappedText
  return <T {...props} />
}
