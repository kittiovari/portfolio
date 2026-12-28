import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FullScreen, play } from './ui.jsx'
import { Art } from './art.jsx'
import Avatar from './Avatar.jsx'
import { unitOn } from './quizlet.js'
import { useGameData } from './teamgame.jsx'
import { TeamScore } from './teamscore.jsx'
import { Finale, useBurst } from './celebrate.jsx'
import { useKept, useOnChange } from './gamesave.jsx'
import { isAbsent, makeGroupsByCount, projName, sortStudents } from './model.js'
import './textgames.css'

// Szöveges és csapatjátékok a kivetítőre (nyomtatás nélkül):
// Gapped text, Sentence order, Dictogloss, Sentence race, Sentence auction, Verb tennis, Stress patterns, Chain story, 3-minute story.
// Az adatok (leckeszövegek, mondatbank, szólista, rendhagyó igék) a szerverről jönnek (/api/curriculum?games=n).

const UNITS = [0, 1, 2, 3, 4, 5, 6, 7, 8]
const unitNo = (name) => { const m = String(name || '').match(/(\d{1,2})/); return m ? Number(m[1]) : null }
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
      if (!hits.some((h) => s < h.e && e > h.s)) hits.push({ s, e, w: m[0], hu: hu[w] })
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
  if (!v.has) return <p className="cr-tx__none">No British voice on this computer – you read it aloud.</p>
  const cur = v.list.find((x) => x.name === v.name) || v.list.find((x) => /female|libby|sonia|serena|kate/i.test(x.name)) || v.list[0]
  return (
    <>
      <Chips label="Reader" items={[[true, '🔊 Browser voice'], [false, '🧑‍🏫 I’ll read it']]} on={v.on} set={(on) => v.set({ on })} />
      {v.on && (
        <div className="cr-cm__row">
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
function Clock({ left, total, size = 'md' }) {
  const r = 46, c = 2 * Math.PI * r
  const low = left <= Math.max(3, total * 0.2)
  return (
    <span className={`cr-tx__clock is-${size}${low ? ' is-low' : ''}${left === 0 ? ' is-up' : ''}`}>
      <svg viewBox="0 0 100 100" aria-hidden><circle cx="50" cy="50" r={r} className="bg" /><circle cx="50" cy="50" r={r} className="fg" style={{ strokeDasharray: c, strokeDashoffset: c * (1 - left / total) }} /></svg>
      <b>{total >= 60 ? mmss(left) : left}</b>
    </span>
  )
}

function useUnit(doc, day) {
  const now = unitNo(unitOn(doc, day)?.name)
  return useKept('unit', now != null && now >= 0 && now <= 8 ? now : 1)
}
function Chips({ label, items, on, set, wide }) {
  return (
    <div className={`cr-cm__row${wide ? ' cr-tx__wide' : ''}`}>
      {label && <span className="cr-cm__lbl">{label}</span>}
      {items.map(([v, t]) => <button key={String(v)} className={`cr-cm__chip${(Array.isArray(on) ? on.includes(v) : on === v) ? ' is-on' : ''}`} onClick={() => set(v)}>{t}</button>)}
    </div>
  )
}
const unitItems = UNITS.map((u) => [u, u === 0 ? 'Intro' : String(u)])
function Head({ art, title, lead }) {
  return (
    <>
      <motion.span className="cr-tx__art" initial={{ scale: 0.5, rotate: -14 }} animate={{ scale: 1, rotate: -6 }} transition={{ type: 'spring', stiffness: 260, damping: 13 }}><Art name={art} className="cr-art" /></motion.span>
      <p className="cr-full__kicker">{title}</p>
      {lead && <p className="cr-cm__lead">{lead}</p>}
    </>
  )
}
// a unit szövegei (leckénként 1–2 változat)
function TextPick({ texts, sel, set }) {
  if (!texts.length) return <p className="cr-tx__none">No texts for this unit yet – pick another unit.</p>
  return <Chips label="Text" wide items={texts.map((t, k) => [k, `${t.l} · ${t.title}`])} on={sel} set={set} />
}
function useTexts(unit) {
  const [data] = useGameData(unit)
  const texts = useMemo(() => data?.texts || [], [data])
  const [sel, setSel] = useKept('sel', 0)
  useOnChange(unit, () => setSel(0))
  return [data, texts, Math.min(sel, Math.max(0, texts.length - 1)), setSel]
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
  const [data, texts, sel, setSel] = useTexts(unit)
  const [n, setN] = useKept('n', 8)
  const [game, setGame] = useKept('game', null) // { t, parts, answers }
  const [shown, setShown] = useKept('shown', 0)
  const [hints, setHints] = useKept('hints', false)
  const [bank, setBank] = useKept('bank', [])
  const [burst, fire] = useBurst()
  const start = () => {
    const t = texts[sel]; const g = makeGaps(t.text, data.words, n)
    setGame({ t, ...g }); setBank(shuffle(g.answers)); setShown(0); setHints(false)
  }
  const next = () => {
    if (!game || shown >= game.answers.length) return
    const k = shown + 1; setShown(k)
    if (k === game.answers.length) fire('yes', 'All done!')
  }
  useSpace(next, !!game)
  if (!game) {
    return (
      <FullScreen color="#24557F" onClose={onClose} className="cr-cm cr-tx">
        <div className="cr-cm__setup">
          <Head art="reading" title="Gapped text" lead="A short text with missing words. Teams fill in the gaps – then we check them one by one." />
          <Chips label="Unit" items={unitItems} on={unit} set={setUnit} />
          <TextPick texts={texts} sel={sel} set={setSel} />
          <Chips label="Gaps" items={[[5, '5'], [8, '8'], [10, '10']]} on={n} set={setN} />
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
          {!all && <button className="cr-cm__go" onClick={next}>Show answer {shown + 1} <Kbd /></button>}
          {!all && <button className="cr-tx__soft" onClick={() => { setShown(game.answers.length); fire('yes', 'All answers') }}>Show all answers</button>}
          <button className="cr-tx__soft" onClick={() => setHints((h) => !h)}>{hints ? 'Hide hints' : 'Show hints'}</button>
          {all && <button className="cr-cm__go" onClick={start}>↻ New gaps</button>}
          <button className="cr-cm__ghost" onClick={() => setGame(null)}>Settings</button>
        </div>
      </div>
      <TeamScore doc={doc} day={day} game="Gapped text" onWin={onWin} />
      {burst}
    </FullScreen>
  )
}

// ───────────── Sentence order ─────────────
function SentenceOrder({ doc, day, onClose, onWin }) {
  const [unit, setUnit] = useUnit(doc, day)
  const [data, texts, sel, setSel] = useTexts(unit)
  const [game, setGame] = useKept('game', null) // { t, sents: [{ k, s, letter }] }
  const [shown, setShown] = useKept('shown', 0)
  const [burst, fire] = useBurst()
  const start = () => {
    const t = texts[sel]
    const sents = sentencesOf(t.text).map((s, k) => ({ k, s }))
    let mixed = shuffle(sents)
    if (sents.length > 1) while (mixed.every((x, i) => x.k === i)) mixed = shuffle(sents)
    setGame({ t, sents, mixed: mixed.map((x, i) => ({ ...x, letter: String.fromCharCode(65 + i) })) }); setShown(0)
  }
  const next = () => {
    if (!game || shown >= game.sents.length) return
    const k = shown + 1; setShown(k)
    if (k === game.sents.length) fire('yes', 'In order!')
  }
  useSpace(next, !!game)
  if (!game) {
    return (
      <FullScreen color="#2C4C70" onClose={onClose} className="cr-cm cr-tx">
        <div className="cr-cm__setup">
          <Head art="reading" title="Sentence order" lead="The sentences of a text are mixed up. Teams write the right order (e.g. C – A – D…), then we build the text step by step." />
          <Chips label="Unit" items={unitItems} on={unit} set={setUnit} />
          <TextPick texts={texts} sel={sel} set={setSel} />
          <button className="cr-cm__go" disabled={!texts.length} onClick={start}>{data ? 'Start' : 'Loading…'}</button>
        </div>
      </FullScreen>
    )
  }
  const placed = game.mixed.filter((x) => x.k < shown).sort((a, b) => a.k - b.k)
  const left = game.mixed.filter((x) => x.k >= shown)
  const all = shown >= game.sents.length
  return (
    <FullScreen color="#2C4C70" onClose={onClose} className="cr-cm cr-tx">
      <div className="cr-tx__play is-wide">
        <p className="cr-tx__top">{game.t.l} · {game.t.title}</p>
        <div className="cr-tx__order">
          <ol className="cr-tx__mixed">
            {left.map((x) => (
              <motion.li key={x.k} layoutId={`so-${x.k}`} transition={{ type: 'spring', stiffness: 260, damping: 26 }}>
                <i>{x.letter}</i><span>{x.s}</span>
              </motion.li>
            ))}
            {!left.length && <li className="cr-tx__done">✓</li>}
          </ol>
          <ol className="cr-tx__built">
            {placed.map((x) => (
              <motion.li key={x.k} layoutId={`so-${x.k}`} transition={{ type: 'spring', stiffness: 260, damping: 26 }}>
                <em>{x.k + 1}</em><i>{x.letter}</i><span>{x.s}</span>
              </motion.li>
            ))}
            {!placed.length && <li className="cr-tx__ph">The text in order appears here</li>}
          </ol>
        </div>
        <div className="cr-cm__btns">
          {!all && <button className="cr-cm__go" onClick={next}>Show sentence {shown + 1} <Kbd /></button>}
          {!all && <button className="cr-tx__soft" onClick={() => { setShown(game.sents.length); fire('yes', 'In order!') }}>Show all answers</button>}
          {all && <p className="cr-tx__key">{game.sents.map((s) => game.mixed.find((x) => x.k === s.k).letter).join(' – ')}</p>}
          <button className="cr-cm__ghost" onClick={() => setGame(null)}>Settings</button>
        </div>
      </div>
      <TeamScore doc={doc} day={day} game="Sentence order" onWin={onWin} />
      {burst}
    </FullScreen>
  )
}

// ───────────── Dictogloss ─────────────
function Dictogloss({ doc, day, onClose, onWin }) {
  const [unit, setUnit] = useUnit(doc, day)
  const [data, texts, sel, setSel] = useTexts(unit)
  const voice = useVoice()
  const [t, setT] = useKept('t', null)
  const [reads, setReads] = useKept('reads', 0)
  const [talking, setTalking] = useState(false)
  const [keys, setKeys] = useKept('keys', false)
  const [open, setOpen] = useKept('open', false)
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
          <Chips label="Unit" items={unitItems} on={unit} set={setUnit} />
          <TextPick texts={texts} sel={sel} set={setSel} />
          <VoicePick v={voice} sample={texts[sel] ? sentencesOf(texts[sel].text)[0] : 'Hello! This is how I sound when I read the text.'} />
          <button className="cr-cm__go" disabled={!texts.length} onClick={() => { setT(texts[sel]); setReads(0); setKeys(false); setOpen(false) }}>{data ? 'Start' : 'Loading…'}</button>
        </div>
      </FullScreen>
    )
  }
  const steps = ['Just listen – no pens!', 'Listen again – write key words.', 'In groups: rebuild the text.']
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
      <TeamScore doc={doc} day={day} game="Dictogloss" onWin={onWin} />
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
function SentenceRace({ doc, day, onClose, onWin }) {
  const [unit, setUnit] = useUnit(doc, day)
  const [data] = useGameData(unit)
  const bank = useMemo(() => data?.grammar || [], [data])
  const [count, setCount] = useKept('count', 10)
  const [deck, setDeck] = useKept('deck', null)
  const [i, setI] = useKept('i', 0)
  const [shown, setShown] = useKept('shown', false)
  const [burst, fire] = useBurst()
  const start = () => { setDeck(shuffle(bank).slice(0, count).map((g) => ({ g, ...scramble(g.ok) }))); setI(0); setShown(false) }
  const step = () => {
    if (!deck) return
    if (!shown) { setShown(true); fire('yes', 'Who was first?'); return }
    if (i < deck.length - 1) { setI(i + 1); setShown(false) }
  }
  useSpace(step, !!deck)
  if (!deck) {
    return (
      <FullScreen color="#7E2E57" onClose={onClose} className="cr-cm cr-tx">
        <div className="cr-cm__setup">
          <Head art="fastest" title="Sentence race" lead="The words of a sentence are mixed up. The first team to say the right sentence gets the point!" />
          <Chips label="Unit" items={unitItems.filter(([u]) => u > 0)} on={unit} set={setUnit} />
          <Chips label="Sentences" items={[[5, '5'], [10, '10'], [15, '15']]} on={count} set={setCount} />
          <button className="cr-cm__go" disabled={!bank.length} onClick={start}>{data ? (bank.length ? 'Start' : 'No sentences for this unit') : 'Loading…'}</button>
        </div>
      </FullScreen>
    )
  }
  const cur = deck[i]
  const order = shown ? cur.toks : cur.mix
  return (
    <FullScreen color="#7E2E57" onClose={onClose} className="cr-cm cr-tx">
      <div className="cr-tx__play">
        <div className="cr-cm__top"><span>Unit {unit} · {cur.g.pt}</span><span className="cr-cm__dots">{deck.map((_, k) => <i key={k} className={k < i ? 'is-done' : k === i ? 'is-now' : ''} />)}</span></div>
        <div className={`cr-tx__tiles${shown ? ' is-shown' : ''}`} key={i}>
          {order.map((x) => <motion.span key={x.k} layout transition={{ type: 'spring', stiffness: 300, damping: 24 }}>{shown ? x.real : x.w}</motion.span>)}
          {cur.end && <motion.span layout className="is-end">{cur.end}</motion.span>}
        </div>
        <div className="cr-cm__btns">
          {!shown
            ? <button className="cr-cm__go" onClick={step}>Show answer <Kbd /></button>
            : i < deck.length - 1
              ? <button className="cr-cm__go" onClick={step}>Next sentence <Kbd /></button>
              : <button className="cr-cm__go" onClick={() => setDeck(null)}>Finish</button>}
          <button className="cr-cm__ghost" onClick={() => setDeck(null)}>Settings</button>
        </div>
      </div>
      <TeamScore doc={doc} day={day} game="Sentence race" onWin={onWin} />
      {burst}
    </FullScreen>
  )
}

// ───────────── csapatok (aukció, igetenisz) ─────────────
const TEAM_COLORS = [['Team A', '#D2483E'], ['Team B', '#3D6FC4'], ['Team C', '#2E9A5B'], ['Team D', '#C98A12']]
function useTeams(doc, day, n) {
  const present = useMemo(() => sortStudents(doc.students || []).filter((s) => !isAbsent(doc, s.id, day)), [doc, day])
  const byId = useMemo(() => Object.fromEntries(present.map((s) => [s.id, s])), [present])
  const [split, setSplit] = useKept('split', () => makeGroupsByCount(present.map((s) => s.id), n))
  useEffect(() => { setSplit(makeGroupsByCount(present.map((s) => s.id), n)) }, [n, present])
  return { byId, split, draw: () => setSplit(makeGroupsByCount(present.map((s) => s.id), n)) }
}
function TeamsBox({ split, byId, doc, onShuffle }) {
  return (
    <div className="cr-tx__teams">
      {split.map((ids, t) => (
        <div key={t} style={{ '--tc': TEAM_COLORS[t][1] }}>
          <b>{TEAM_COLORS[t][0]}</b>
          <span>{ids.filter((id) => byId[id]).map((id) => <span key={id} title={projName(byId[id], doc.students)}><Avatar a={byId[id].avatar} /></span>)}</span>
        </div>
      ))}
      <button className="cr-cm__ghost" onClick={onShuffle}>↻ Shuffle teams</button>
    </div>
  )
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
  const [nTeams, setNTeams] = useKept('nTeams', 2)
  const [count, setCount] = useKept('count', 8)
  const { byId, split, draw } = useTeams(doc, day, nTeams)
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
    setDeck(pool.map((g, k) => ({ g, wrong: flags[k], buyer: null, price: 0 }))); setI(0); setTeam(null); setStage('bid'); setShown(0)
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
          <Chips label="Unit" items={unitItems.filter(([u]) => u > 0)} on={unit} set={setUnit} />
          <Chips label="Teams" items={[[2, '2'], [3, '3'], [4, '4']]} on={nTeams} set={setNTeams} />
          <Chips label="Sentences" items={[[6, '6'], [8, '8'], [10, '10']]} on={count} set={setCount} />
          <TeamsBox split={split} byId={byId} doc={doc} onShuffle={draw} />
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
                {d.buyer != null ? <span className="who" style={{ '--tc': TEAM_COLORS[d.buyer][1] }}>{TEAM_COLORS[d.buyer][0].replace('Team ', '')} · {d.price}</span> : <span className="who is-none">not sold</span>}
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
  const { byId, split, draw } = useTeams(doc, day, 2)
  const [deck, setDeck] = useKept('deck', null)
  const [i, setI] = useKept('i', 0)
  const [serve, setServe] = useKept('serve', 0)
  const [score, setScore] = useKept('score', [0, 0])
  const [stage, setStage] = useKept('stage', 'ready') // ready | rally | point | end
  const [burst, fire] = useBurst()
  const finale = useFinale(doc, byId, split, 'Verb tennis', onWin, onClose)
  const point = (t, why) => {
    setScore((s) => s.map((v, k) => (k === t ? v + 1 : v)))
    setStage('point')
    fire(t === serve ? 'yes' : 'oops', why || `Point ${TEAM_COLORS[t][0]}!`)
  }
  const clock = useCountdown(secs, () => point(1 - serve, 'Time!'))
  const go = () => { setStage('rally'); clock.restart() }
  const next = () => { setI((k) => (k + 1) % deck.length); setServe((s) => 1 - s); setStage('ready'); clock.reset() }
  useSpace(() => (stage === 'ready' ? go() : stage === 'point' ? next() : null), !!deck && stage !== 'end')
  if (!deck) {
    return (
      <FullScreen color="#1C6848" onClose={onClose} className="cr-cm cr-tx">
        <div className="cr-cm__setup">
          <Head art="fastest" title="Verb tennis" lead="A verb comes up. The serving team says the past simple and the past participle before the time runs out. Miss it – the point goes to the other team!" />
          <Chips label="Seconds" items={[[3, '3'], [5, '5'], [8, '8'], [10, '10']]} on={secs} set={setSecs} />
          <TeamsBox split={split} byId={byId} doc={doc} onShuffle={draw} />
          <button className="cr-cm__go" disabled={!verbs.length} onClick={() => { setDeck(shuffle(verbs)); setI(0); setServe(0); setScore([0, 0]); setStage('ready') }}>{data ? 'Play!' : 'Loading…'}</button>
        </div>
      </FullScreen>
    )
  }
  if (stage === 'end') return finale(score, { onBack: () => setStage('ready'), onNew: () => setDeck(null) })
  const v = deck[i]
  return (
    <FullScreen color="#1C6848" onClose={onClose} className="cr-cm cr-tx">
      <div className="cr-tx__play">
        <div className="cr-tx__court">
          {[0, 1].map((t) => (
            <div key={t} className={serve === t ? 'is-serve' : ''} style={{ '--tc': TEAM_COLORS[t][1] }}>
              <b>{TEAM_COLORS[t][0]}</b><em>{score[t]}</em>
              {serve === t && <motion.span className="ball" layoutId="ball" transition={{ type: 'spring', stiffness: 200, damping: 14 }} />}
            </div>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={i} className="cr-tx__verb" initial={{ x: serve ? 120 : -120, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ opacity: 0 }}>
            <b>{v.v}</b>
            {stage === 'point' && <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>{v.ps} <span>·</span> {v.pp}</motion.p>}
          </motion.div>
        </AnimatePresence>
        {stage === 'rally' && <Clock left={clock.left} total={secs} />}
        <div className="cr-cm__btns">
          {stage === 'ready' && <button className="cr-cm__go" onClick={go}>Serve · {TEAM_COLORS[serve][0]} <Kbd /></button>}
          {stage === 'rally' && <><button className="cr-cm__go" onClick={() => { clock.pause(); point(serve, 'Ace!') }}>✓ Right</button><button className="cr-tx__soft" onClick={() => { clock.pause(); point(1 - serve, 'Out!') }}>✗ Out</button></>}
          {stage === 'point' && <button className="cr-cm__go" onClick={next}>Next verb <Kbd /></button>}
          <button className="cr-cm__ghost" onClick={() => { clock.pause(); setStage('end') }}>Finish</button>
        </div>
      </div>
      {burst}
    </FullScreen>
  )
}

// ───────────── Stress patterns ─────────────
const Dots = ({ p }) => <span className="cr-tx__dots">{p.split('').map((c, k) => <i key={k} className={c === 'O' ? 'is-big' : ''} />)}</span>
function StressPatterns({ doc, day, onClose, onWin }) {
  const [unit, setUnit] = useUnit(doc, day)
  const [data] = useGameData(unit)
  const words = useMemo(() => (data?.words || []).filter((w) => w.s), [data])
  const voice = useVoice()
  const [syl, setSyl] = useKept('syl', [2, 3])
  const [count, setCount] = useKept('count', 12)
  const [deck, setDeck] = useKept('deck', null)
  const [i, setI] = useKept('i', 0)
  const [shown, setShown] = useKept('shown', false)
  const [burst, fire] = useBurst()
  const pool = words.filter((w) => syl.includes(w.s.length))
  const start = () => {
    // minden mintából kerüljön bele, ha lehet
    const by = {}; shuffle(pool).forEach((w) => { (by[w.s] = by[w.s] || []).push(w) })
    const out = []; const keys = Object.keys(by)
    while (out.length < Math.min(count, pool.length)) for (const k of keys) { const w = by[k].shift(); if (w && out.length < count) out.push(w) }
    setDeck(shuffle(out)); setI(0); setShown(false)
  }
  const step = () => {
    if (!deck) return
    if (!shown) { setShown(true); fire('yes', deck[i].s.replace(/O/g, '●').replace(/o/g, '○')); return }
    if (i < deck.length - 1) { setI(i + 1); setShown(false) }
  }
  useSpace(step, !!deck)
  if (!deck) {
    return (
      <FullScreen color="#6E2A62" onClose={onClose} className="cr-cm cr-tx">
        <div className="cr-cm__setup">
          <Head art="pronunciation" title="Stress patterns" lead="Say the word. Where is the stress? Show the pattern with your fingers or on the board – then the word jumps into its box." />
          <Chips label="Unit" items={unitItems} on={unit} set={setUnit} />
          <Chips label="Syllables" items={[[2, '2 syllables'], [3, '3 syllables']]} on={syl} set={(v) => setSyl((s) => (s.includes(v) ? (s.length > 1 ? s.filter((x) => x !== v) : s) : [...s, v]))} />
          <Chips label="Words" items={[[8, '8'], [12, '12'], [16, '16']]} on={count} set={setCount} />
          <VoicePick v={voice} sample="canteen, pottery, computer" />
          <button className="cr-cm__go" disabled={!pool.length} onClick={start}>{data ? (pool.length ? `Start · ${Math.min(count, pool.length)} words` : 'No words with stress marks') : 'Loading…'}</button>
        </div>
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
        {!(shown && i === deck.length - 1) && (
          <div className="cr-tx__word">
            {!shown && <motion.b layoutId={`st-${i}`} className="cr-tx__wcard">{cur.w}<small>{cur.hu}</small></motion.b>}
            {voice.on && <button className="cr-tx__say" onClick={() => speak(cur.w, voice)} aria-label="Say it">🔊</button>}
          </div>
        )}
        <div className="cr-tx__cols" style={{ '--n': pats.length }}>
          {pats.map((p) => (
            <div key={p}>
              <Dots p={p} />
              <ul>{done.map((w, k) => (w.s === p ? <motion.li key={k} layoutId={`st-${k}`} transition={{ type: 'spring', stiffness: 260, damping: 22 }}>{w.w}<small>{w.hu}</small></motion.li> : null))}</ul>
            </div>
          ))}
        </div>
        <div className="cr-cm__btns">
          {!shown
            ? <button className="cr-cm__go" onClick={step}>Show answer <Kbd /></button>
            : i < deck.length - 1
              ? <button className="cr-cm__go" onClick={step}>Next word <Kbd /></button>
              : <button className="cr-cm__go" onClick={start}>↻ New words</button>}
          <button className="cr-cm__ghost" onClick={() => setDeck(null)}>Settings</button>
        </div>
      </div>
      <TeamScore doc={doc} day={day} game="Stress patterns" onWin={onWin} />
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
const pickWords = (words, n) => shuffle(words.filter((w) => !w.x && w.w.length <= 18 && !/[/…(]/.test(w.w))).slice(0, n)
function ChainStory({ doc, day, onClose, onWin }) {
  const [unit, setUnit] = useUnit(doc, day)
  const [data] = useGameData(unit)
  const present = useMemo(() => sortStudents(doc.students || []).filter((s) => !isAbsent(doc, s.id, day)), [doc, day])
  const [tense, setTense] = useKept('tense', 0)
  const [secs, setSecs] = useKept('secs', 30)
  const [on, setOn] = useKept('on', false)
  const [words, setWords] = useKept('words', [])
  const [used, setUsed] = useKept('used', [])
  const [spoke, setSpoke] = useKept('spoke', [])
  const [who, setWho] = useKept('who', null)
  const [burst, fire] = useBurst()
  const clock = useCountdown(secs, () => { play('alarm'); fire('oops', 'Time’s up!') })
  const nextSpeaker = () => {
    let pool = present.filter((s) => !spoke.includes(s.id))
    if (!pool.length) { pool = present; setSpoke([]) }
    const s = pool[Math.floor(Math.random() * pool.length)]
    if (s) { setWho(s); setSpoke((x) => [...x, s.id]); play('pick') }
    clock.restart()
  }
  useSpace(nextSpeaker, on)
  if (!on) {
    return (
      <FullScreen color="#9A4426" onClose={onClose} className="cr-cm cr-tx">
        <div className="cr-cm__setup">
          <Head art="speaking" title="Chain story" lead="One story, one sentence each. Keep the tense and try to use the words – the next speaker continues the story!" />
          <Chips label="Unit" items={unitItems} on={unit} set={setUnit} />
          <Chips label="Tense" wide items={TENSES.map(([t], k) => [k, t])} on={tense} set={setTense} />
          <Chips label="Seconds" items={[[20, '20'], [30, '30'], [45, '45'], [60, '60']]} on={secs} set={setSecs} />
          <button className="cr-cm__go" disabled={!data} onClick={() => { setWords(pickWords(data.words, 5)); setUsed([]); setSpoke([]); setWho(null); setOn(true); clock.reset() }}>{data ? 'Start the story' : 'Loading…'}</button>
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
            <motion.button key={w.w} className={used.includes(k) ? 'is-used' : ''} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: k * 0.06 }}
              onClick={() => { const was = used.includes(k); setUsed((u) => (was ? u.filter((x) => x !== k) : [...u, k])); if (!was) fire('yes', `“${w.w}” ✓`) }}>
              {w.w}<small>{w.hu}</small>
            </motion.button>
          ))}
        </div>
        <div className="cr-tx__turn">
          <AnimatePresence mode="wait">
            {who
              ? <motion.span key={who.id} className="cr-tx__who" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }}><Avatar a={who.avatar} /><b>{projName(who, doc.students)}</b></motion.span>
              : <span className="cr-tx__who is-empty">Who starts?</span>}
          </AnimatePresence>
          <Clock left={clock.left} total={secs} size="lg" />
        </div>
        <div className="cr-cm__btns">
          <button className="cr-cm__go" onClick={nextSpeaker}>Next speaker! <Kbd /></button>
          {clock.run ? <button className="cr-tx__soft" onClick={clock.pause}>Pause</button> : who && clock.left > 0 && <button className="cr-tx__soft" onClick={clock.start}>Go on</button>}
          <button className="cr-tx__soft" onClick={() => { setWords(pickWords(data.words, 5)); setUsed([]) }}>↻ New words</button>
          <button className="cr-cm__ghost" onClick={() => { clock.pause(); setOn(false) }}>Settings</button>
        </div>
      </div>
      <TeamScore doc={doc} day={day} game="Chain story" onWin={onWin} />
      {burst}
    </FullScreen>
  )
}

// ───────────── 3-minute story ─────────────
function ThreeMinuteStory({ doc, day, onClose }) {
  const [unit, setUnit] = useUnit(doc, day)
  const [data] = useGameData(unit)
  const lessons = useMemo(() => [...new Set((data?.words || []).map((w) => w.l))].sort((a, b) => parseFloat(a) - parseFloat(b) || a.localeCompare(b)), [data])
  const [lesson, setLesson] = useKept('lesson', 'all')
  useOnChange(unit, () => setLesson('all'))
  const [words, setWords] = useKept('words', null)
  const [burst, fire] = useBurst()
  const clock = useCountdown(180, () => { play('alarm'); fire('yes', 'Pens down!') })
  const draw = () => setWords(pickWords((data?.words || []).filter((w) => lesson === 'all' || w.l === lesson), 3))
  if (!words) {
    return (
      <FullScreen color="#2C6A3E" onClose={onClose} className="cr-cm cr-tx">
        <div className="cr-cm__setup">
          <Head art="writing" title="3-minute story" lead="Three words, three minutes. Write a short story in pairs on paper – use all three words!" />
          <Chips label="Unit" items={unitItems} on={unit} set={setUnit} />
          {lessons.length > 0 && <Chips label="Lesson" wide items={[['all', 'All'], ...lessons.map((l) => [l, l])]} on={lesson} set={setLesson} />}
          <button className="cr-cm__go" disabled={!data} onClick={() => { draw(); clock.reset() }}>{data ? 'Give us three words!' : 'Loading…'}</button>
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
              <i>{k + 1}</i><b>{w.w}</b><small>{w.hu}</small>
            </motion.div>
          ))}
        </div>
        <Clock left={clock.left} total={180} size="lg" />
        <div className="cr-cm__btns">
          {clock.run
            ? <button className="cr-tx__soft" onClick={clock.pause}>Pause</button>
            : <button className="cr-cm__go" onClick={clock.start}>{clock.left === 180 ? '▶ Start 3 minutes' : clock.left === 0 ? '↻ Again' : '▶ Go on'}</button>}
          <button className="cr-tx__soft" onClick={() => { draw(); clock.reset() }}>↻ New words</button>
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
  const [burst, fire] = useBurst()
  const lvl = levels.find((x) => x.lv === lv)
  const hearPool = pairs.filter((x) => x.lv <= lv)
  const start = () => {
    let d = []
    if (mode === 'symbols') {
      const words = all.filter((w) => w.lv === lv)
      d = (lvl?.new || '').split(/\s+/).filter(Boolean).map((sym) => ({ sym, ex: words.find((w) => w.ipa.includes(sym)) || words[0] }))
    } else if (mode === 'hear') d = shuffle(hearPool).slice(0, count)
    else {
      d = levelDeck(all, lv, count)
      if (mode === 'pick') d = d.map((w) => ({ ...w, opts: shuffle([{ ipa: w.ipa, ok: true }, ...w.x.filter(Boolean).map((ipa) => ({ ipa, ok: false }))]) }))
    }
    setDeck(d); setI(0); setShown(false); setSaid(null)
  }
  const reveal = () => {
    if (shown) return
    setShown(true)
    if (mode === 'decode') fire('yes', deck[i].w)
    if (mode === 'pick') fire('yes', String.fromCharCode(65 + deck[i].opts.findIndex((o) => o.ok)))
    if (mode === 'hear' && said) fire('yes', said.toUpperCase())
  }
  const next = () => { if (i < deck.length - 1) { setI(i + 1); setShown(false); setSaid(null) } }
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
          </div>
          <Chips label="Game" wide items={SC_MODES.map(([id, t]) => [id, t])} on={mode} set={setMode} />
          <p className="cr-tx__none">{SC_MODES.find((m) => m[0] === mode)[2]}</p>
          {mode !== 'symbols' && <Chips label={mode === 'hear' ? 'Pairs' : 'Words'} items={[[8, '8'], [10, '10'], [15, '15']]} on={count} set={setCount} />}
          {mode === 'hear' && <VoicePick v={voice} sample="ship, sheep" />}
          <button className="cr-cm__go" disabled={!data || (mode === 'hear' && !hearPool.length)} onClick={start}>
            {!data ? 'Loading…' : mode === 'hear' && !hearPool.length ? 'Pairs start at level 2' : 'Start'}
          </button>
        </div>
      </FullScreen>
    )
  }
  const cur = deck[i]
  const last = i >= deck.length - 1
  return (
    <FullScreen color="#5C2A78" onClose={onClose} className="cr-cm cr-tx cr-sc">
      <div className="cr-tx__play">
        <div className="cr-cm__top"><span>Level {lv} · {SC_MODES.find((m) => m[0] === mode)[1]}</span><span className="cr-cm__dots">{deck.map((_, k) => <i key={k} className={k < i ? 'is-done' : k === i ? 'is-now' : ''} />)}</span></div>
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
                    <div key={k} className={shown ? (o.ok ? 'is-ok' : 'is-off') : ''}><i>{String.fromCharCode(65 + k)}</i><Ipa>{o.ipa}</Ipa></div>
                  ))}
                </div>
              </>
            )}
            {mode === 'hear' && (
              <>
                <p className="cr-cm__ask">Which one did you hear? <span className="cr-sc__c"><Ipa>{cur.c}</Ipa></span></p>
                <div className="cr-sc__pair">
                  {['a', 'b'].map((side) => (
                    <div key={side} className={shown ? (said === side ? 'is-ok' : 'is-off') : ''}>
                      <i>{side.toUpperCase()}</i><b>{cur[side]}</b><Ipa>{cur[side === 'a' ? 'ia' : 'ib']}</Ipa>
                    </div>
                  ))}
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
        <div className="cr-cm__btns">
          {mode === 'symbols' && <>
            {i > 0 && <button className="cr-tx__soft" onClick={() => setI(i - 1)}>‹ Back</button>}
            {!last ? <button className="cr-cm__go" onClick={next}>Next sound <Kbd /></button> : <button className="cr-cm__go" onClick={() => setDeck(null)}>Done</button>}
            {voice.on && cur.ex && <button className="cr-tx__soft" onClick={() => speak(cur.ex.w, { ...voice, rate: 0.75 })}>🔊 Say it</button>}
          </>}
          {(mode === 'decode' || mode === 'pick') && <>
            {!shown ? <button className="cr-cm__go" onClick={reveal}>Reveal <Kbd /></button> : !last ? <button className="cr-cm__go" onClick={next}>Next word <Kbd /></button> : <button className="cr-cm__go" onClick={start}>↻ New words</button>}
            {voice.on && shown && <button className="cr-tx__soft" onClick={() => speak(cur.w, { ...voice, rate: 0.75 })}>🔊 Say it</button>}
          </>}
          {mode === 'hear' && <>
            {voice.on
              ? <>
                <button className={shown ? 'cr-tx__soft' : 'cr-cm__go'} onClick={sayIt}>🔊 {said ? 'Say it again' : 'Say it'}</button>
                {!shown && said && <button className="cr-cm__go" onClick={reveal}>Reveal <Kbd /></button>}
              </>
              : !shown && <>
                <span className="cr-sc__teach">You say one – then:</span>
                {['a', 'b'].map((side) => <button key={side} className="cr-cm__go" onClick={() => { setSaid(side); setShown(true); fire('yes', side.toUpperCase()) }}>It was {side.toUpperCase()}</button>)}
              </>}
            {shown && (!last ? <button className="cr-cm__go" onClick={next}>Next pair <Kbd /></button> : <button className="cr-cm__go" onClick={start}>↻ New pairs</button>)}
          </>}
          <button className="cr-cm__ghost" onClick={() => { synth?.cancel(); setDeck(null) }}>Settings</button>
        </div>
      </div>
      {mode !== 'symbols' && <TeamScore doc={doc} day={day} game="Sound Code" onWin={onWin} />}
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
const isUp = (label, x) => (STEP_UP[label] || []).includes(x)
const planText = (x) => x.replace(/^\d+\s*[.)]?\s*/, '')
const pickOne = (list, not = []) => { const pool = list.filter((x) => !not.includes(x)); return (pool.length ? pool : list)[Math.floor(Math.random() * (pool.length ? pool : list).length)] }
function WritingChallenge({ doc, day, onClose }) {
  const [unit, setUnit] = useUnit(doc, day)
  const [data] = useGameData(Math.max(1, unit))
  const all = useMemo(() => data?.writing || [], [data])
  const rub = data?.rubric
  const [level, setLevel] = useKept('level', 'Silver')
  const [only, setOnly] = useKept('only', false)
  const [genre, setGenre] = useKept('genre', 'random') // a műfaj egysége (unit), vagy random
  const [topic, setTopic] = useKept('topic', 'random')
  const [card, setCard] = useKept('card', null)
  const [mins, setMins] = useKept('mins', null)
  const [stage, setStage] = useKept('stage', 'card') // card | check
  // magyar jelentések: otthoni felkészüléshez bekapcsolva, órán kikapcsolható (a gép megjegyzi)
  const [hu, setHu] = useState(() => localStorage.getItem('cr-wc-hu') !== 'off')
  const toggleHu = () => setHu((v) => { localStorage.setItem('cr-wc-hu', v ? 'off' : 'on'); return !v })
  const huOf = (x) => data?.linkerHu?.[x] || data?.linkerHu?.[x.replace(/’/g, "'")] || ''
  const [burst, fire] = useBurst()
  const N = Math.max(1, unit)
  const open = all.filter((g) => (only ? g.unit === N : g.unit <= N))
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
          <Chips label="Unit" items={unitItems.filter(([u]) => u > 0)} on={N} set={setUnit} />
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
              <option value="random">🎲 Random ({open.length} unlocked)</option>
              {open.map((g) => <option key={g.unit} value={g.unit}>Unit {g.unit} · {g.genre}</option>)}
            </select>
            <button className={`cr-cm__chip${only ? ' is-on' : ''}`} onClick={() => setOnly((o) => !o)}>Only this unit</button>
          </div>
          {gsel && (
            <div className="cr-cm__row">
              <span className="cr-cm__lbl">Topic</span>
              <select className="cr-tx__select" value={topic} onChange={(e) => setTopic(e.target.value)}>
                <option value="random">🎲 Random topic</option>
                {gsel.topics.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          )}
          <button className="cr-cm__go" disabled={!open.length || !rub} onClick={draw}>{data ? '🎴 Draw challenge' : 'Loading…'}</button>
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
                {card.words.map((w) => <li key={w.w}>☐ {w.w}</li>)}
                {card.linkers.items.map((x) => <li key={x}>☐ {x}</li>)}
                {card.twist && <li>☐ Twist: {card.twist}</li>}
              </ul>
              <h3>{g.genre} – checklist</h3>
              <ul className="cr-wc__ticks">{g.check.map((x) => <li key={x}>☐ {x}</li>)}</ul>
            </section>
            <section className="cr-wc__panel is-peer">
              <h3>Two stars and a wish</h3>
              {peer.map((x, k) => <p key={k}><span>{k < 2 ? '⭐' : '🪄'}</span>{x.replace(/^(Star \d|Wish):\s*/, '')}</p>)}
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
            <div className="cr-wc__chips">{card.words.map((w, k) => <span key={k} className="cr-wc__w">{w.w}{hu && <small>{w.hu}</small>}<Re what="word" k={k} label="word" /></span>)}</div>
            <h3>{card.linkers.label}</h3>
            <div className="cr-wc__chips">{card.linkers.items.map((x, k) => <span key={k} className={`cr-wc__l${isUp(card.linkers.label, x) ? ' is-up' : ''}`}>{isUp(card.linkers.label, x) && <small>level up</small>}{x}{hu && huOf(x) && <i className="cr-wc__hu">{huOf(x)}</i>}<Re what="linker" k={k} label="linker" /></span>)}</div>
            {card.twist && (
              <motion.div className="cr-wc__twist" initial={{ rotate: -4, scale: 0.8, opacity: 0 }} animate={{ rotate: -1.5, scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 12, delay: 0.3 }}>
                <b>🌀 Twist</b><span>{card.twist}</span><Re what="twist" label="twist" />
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

const TOOLS = { gaptext: GappedText, order: SentenceOrder, dictogloss: Dictogloss, race: SentenceRace, auction: SentenceAuction, tennis: VerbTennis, stress: StressPatterns, chain: ChainStory, story3: ThreeMinuteStory, sound: SoundCode, writing: WritingChallenge }
export function TextGameTool({ mode, ...props }) {
  const T = TOOLS[mode] || GappedText
  return <T {...props} />
}
