// Az új pontrendszer („a pálya”) – a kliens ÉS a szerver is ezt használja.
//
// Szabályok:
//   • órai pont (max. 1 / óra): csillag (hibátlan munka vagy legjobb eredmény) ÉS nincs sárga lap
//   • megcsinált házi: ½ lépés · hiányzó házi: nem lép, de számít (minden 5. = naplós 1-es, félévente nullázódik)
//   • szorgalmi joker: ½ vagy 1 lépés, futamonként legfeljebb JOKER_CAP – az órai ponttól független
//   • STEPS lépés = célba érés = naplós 5-ös; a túllépés átvihető, a futam a félév végén is folytatódik
//   • nincs pontlevonás
//
// Események (doc.events), az új típusok a `tr` mezővel:
//   { tr: 'lesson', v: 1, l }   órai pont          { tr: 'hw', v: 0.5, l }   megcsinált házi
//   { tr: 'nohw', v: 0, l }     hiányzó házi       { tr: 'card', v: 0, l }   sárga lap
//   { tr: 'joker', v, xw: 1 }   kézi szorgalmi     szorgalmi beadás (src 'x', id 'xs-…'): jk = ½ | 1, ha a tanár döntött
//   { tr: 'fix', v: 0, s, slot, l | ref, val }      utólagos tanári javítás (a korábbi bejegyzést nem írjuk át):
//       slot 'lp' (l = óra): val 'point' | 'card' | 'none'
//       slot 'hw' (l = óra): val 'done' | 'perfect' | 'missing' | 'excused'
//       slot 'jk' (ref = a szorgalmi bejegyzés azonosítója, vagy új ref): val 0 | 0.5 | 1 (0 = törölve)
//       slot 'bx' (ref): kiválósági pont tanári jogon, val 0 | 0.5 (0 = törölve) – nincs korlát
//     Az új rendszerben az órai jelölés (tömeges kijelölés) is ilyen bejegyzés; az utólagos javításon ed: 1.
//
// Átállás: doc.trackFrom (ms). Az előtte keletkezett, régi pontokat egyszer, szabály szerint
// számoljuk át (legacyEntries) – így senki nem indul nulláról, és semmit nem kell átírni a tárolóban.

import { lessonTimeline, splitKey, dayKey } from './model.js'

// a pálya hossza: egy nagyon jól teljesítő diák kb. 3–4 hét alatt ér célba (heti 5–6 óra)
export const STEPS = 30
// az átállás előtt 15 lépéses volt a futam – az akkor megszerzett célba érések (és 5-ösök) érvényesek maradnak,
// az akkor futó futam lépései megmaradnak, és már a 30 lépéses pályán folytatódnak
export const OLD_STEPS = 15
export const LONG_FROM = new Date('2026-12-28T00:00:00').getTime()
export const runLength = (t) => (t < LONG_FROM ? OLD_STEPS : STEPS)
export const JOKER_CAP = 10
export const MISS_PER_ONE = 5
// minden 5. sárga lap egy félévben = naplós 1-es órai munkára
export const CARD_PER_ONE = 10
// egy órán: a 2. laptól free homework jár, a 3. lap befagyasztja az óra pontjait
export const CARDS_TO_FREE_HW = 2
export const CARDS_TO_FREEZE = 3
export const CARDS_MAX = 3
// a sárga lapok számlálója minden csoportban ettől a naptól indul (új szabályok)
export const CARDS_FROM = '2026-12-28'
// a sárga lap okai (zavaró viselkedés, késés, felszereléshiány) – mind ugyanabba a 10-es számlálóba
export const CARD_REASONS = ['Disruptive behaviour', 'Poor attitude', 'Late', 'Missing equipment']
// a kiválóság értéke (a korábban kapott ½-es kiválóságok ½-ek maradnak)
export const EXCEL_STEP = 1
// minden 5. kiválóság egy félévben = naplós 5-ös órai munkára
export const EXCEL_PER_FIVE = 5
export const HW_STEP = 0.5
// röpdolgozat-kihagyás: 10 lépésért beváltható (vagy az 5. kiválóság helyett választható)
export const QUIZ_STEPS = 15

// osztályonként választható tematika: 'metro' (útlevél + városbélyegek) | 'run' (éremfal)
export const THEMES = ['metro', 'run']
export const themeOf = (doc, cls) => (THEMES.includes(doc?.trackTheme) ? doc.trackTheme : cls === '9d' ? 'run' : 'metro')

const day = (t) => {
  const d = new Date(t)
  const z = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`
}
const keyMap = (skills) => {
  const m = new Map()
  for (const k of [...(skills?.positive || []), ...(skills?.negative || [])]) if (k?.id && k.key) m.set(k.id, k.key)
  return m
}

// ── A régi (pontos) bejegyzések átszámolása, óránként ──
// órai pont: a diák az adott órán a csoport felső harmadában volt (a teljesítménypontok alapján), és nem kapott
// „Disruptive behaviour” bejegyzést · házi: hw_done / perfect_hw = ½, no_hw = hiányzó · szorgalmi: 1 joker
const NOT_PERF = new Set(['hw_done', 'no_hw', 'perfect_hw', 'extra_hw', 'quizlet', 'late'])
export function legacyEntries(events, skills, before) {
  const keyOf = keyMap(skills)
  const out = []
  const groups = new Map()
  for (const e of events) {
    if (!e || e.tr || !(e.t < before)) continue
    if (e.redeem) continue
    const key = keyOf.get(e.k) || ''
    if (e.xw || e.src === 'x' || key === 'extra_hw') {
      // szorgalmi: a beadás (xs-) és a kézi szorgalmi pont egy-egy joker; a hibátlansági bónusz nem
      if (e.src === 'x' && !String(e.id || '').startsWith('xs-')) continue
      out.push({ s: e.s, t: e.t, kind: 'joker', v: 1, why: e.sn || e.n || 'Extra work', old: true, ref: e.id })
      continue
    }
    const g = e.l || day(e.t)
    if (!groups.has(g)) groups.set(g, [])
    groups.get(g).push({ e, key })
  }
  for (const [g, list] of groups) {
    const t = Math.max(...list.map((x) => x.e.t))
    const perf = new Map(), bad = new Set(), hw = new Set(), miss = new Set(), here = new Set()
    for (const { e, key } of list) {
      here.add(e.s)
      if (key === 'disruptive') bad.add(e.s)
      if (key === 'hw_done' || key === 'perfect_hw') hw.add(e.s)
      if (key === 'no_hw') miss.add(e.s)
      if (!NOT_PERF.has(key) && e.v > 0) perf.set(e.s, (perf.get(e.s) || 0) + e.v)
    }
    const ranked = [...here].map((s) => perf.get(s) || 0).sort((a, b) => b - a)
    const cut = ranked[Math.max(0, Math.ceil(ranked.length / 3) - 1)] || 0
    for (const s of here) {
      if ((perf.get(s) || 0) > 0 && perf.get(s) >= cut && !bad.has(s)) out.push({ s, t, kind: 'lesson', v: 1, l: g, why: `Top of the lesson (${perf.get(s)} old points)`, old: true })
      else if (bad.has(s) && (perf.get(s) || 0) >= cut && cut > 0) out.push({ s, t, kind: 'card', v: 0, l: g, why: 'Disruptive behaviour – no lesson point', old: true })
      if (hw.has(s)) out.push({ s, t, kind: 'hw', v: HW_STEP, l: g, old: true })
      else if (miss.has(s)) out.push({ s, t, kind: 'nohw', v: 0, l: g, old: true })
    }
  }
  return out
}

// ── Az új bejegyzések ──
export function newEntries(events, from) {
  const out = []
  for (const e of events) {
    if (!e) continue
    if (e.tr === 'lesson') out.push({ s: e.s, t: e.t, kind: 'lesson', v: 1, l: e.l })
    else if (e.tr === 'hw') out.push({ s: e.s, t: e.t, kind: 'hw', v: HW_STEP, l: e.l })
    else if (e.tr === 'nohw') out.push({ s: e.s, t: e.t, kind: 'nohw', v: 0, l: e.l })
    else if (e.tr === 'card') out.push({ s: e.s, t: e.t, kind: 'card', v: 0, l: e.l })
    else if (e.tr === 'joker') out.push({ s: e.s, t: e.t, kind: 'joker', v: e.v === 0.5 ? 0.5 : 1, why: e.sn || (e.n && e.n !== 'Extra work' ? e.n : '') || 'Extra work', ref: e.id })
    // szorgalmi beadás az átállás után: csak ha a tanár már eldöntette, mennyit ér (jk)
    else if (e.src === 'x' && String(e.id || '').startsWith('xs-') && (e.jk === 0.5 || e.jk === 1) && (e.jt || e.t) >= from) {
      out.push({ s: e.s, t: e.jt || e.t, kind: 'joker', v: e.jk, why: e.sn || 'Extra task', ref: e.id })
    }
  }
  return out
}

// egy óra (kulcs vagy nap) déli időpontja – az utólag hozzáadott bejegyzések ideje
export const lessonTime = (l) => {
  const d = String(l || '').slice(0, 10)
  return /^\d{4}-\d{2}-\d{2}$/.test(d) ? new Date(`${d}T12:00:00`).getTime() : Date.now()
}
// xc: az 5. kiválóság beváltása (ref = a jegy kulcsa) – val 'grade' | 'skip'
// qs: 10 lépés beváltása egy röpdolgozat-kihagyásra – val 'steps' | 0 (visszavonva)
// qu: egy kihagyás felhasználása (ref = a kihagyás kulcsa) – val 'used' | 0
// fh: a 2. / 3. sárga lappal járó „free homework” ellenőrzése (ref = fh|óra|n) – val 'done' | 'missing' | 0
const REF_SLOTS = new Set(['jk', 'bx', 'xc', 'qs', 'qu', 'fh'])
const fixKey = (f) => `${f.s}|${f.slot}|${REF_SLOTS.has(f.slot) ? f.ref : f.l}`

// a tanári javítások: egy (diák, hely) párra a legutolsó számít
export function applyFixes(entries, events) {
  const fixes = new Map()
  for (const e of events) {
    if (e?.tr !== 'fix' || !e.s || !['lp', 'hw', 'jk', 'bx', 'qs'].includes(e.slot)) continue
    const k = fixKey(e)
    if (!fixes.has(k) || fixes.get(k).t <= e.t) fixes.set(k, e)
  }
  if (!fixes.size) return entries
  const slotOf = (x) => (x.kind === 'lesson' || x.kind === 'card' ? 'lp' : x.kind === 'hw' || x.kind === 'nohw' ? 'hw' : x.kind === 'bonus' ? 'bx' : x.kind === 'spend' ? 'qs' : 'jk')
  const keyOf = (x) => `${x.s}|${slotOf(x)}|${REF_SLOTS.has(slotOf(x)) ? x.ref : x.l}`
  const was = new Map()
  const out = entries.filter((x) => { const k = keyOf(x); if (!fixes.has(k)) return true; if (!was.has(k)) was.set(k, x); return false })
  for (const [k, f] of fixes) {
    const old = was.get(k)
    const t = old?.t ?? (Number.isFinite(f.at) ? f.at : lessonTime(f.l))
    const base = { s: f.s, t, ...(f.ed ? { edited: true } : {}), fixId: f.id, ...(old ? { old: old.old } : {}) }
    if (f.slot === 'lp') {
      if (f.val === 'point') out.push({ ...base, kind: 'lesson', v: 1, l: f.l, why: f.note || (f.ed ? 'Set by the teacher' : 'Classwork') })
      else if (/^card[23]?$/.test(f.val)) {
        // egy órán több sárga lap: card (1), card2, card3 – az okok „ · ”-tal elválasztva
        const n = f.val === 'card' ? 1 : Number(f.val.slice(4))
        const why = String(f.note || '').split(' · ')
        for (let i = 1; i <= n; i++) out.push({ ...base, t: base.t + i - 1, kind: 'card', n: i, v: 0, l: f.l, why: why[i - 1] || (f.ed ? 'Set by the teacher' : '') })
      }
    } else if (f.slot === 'hw') {
      if (f.val === 'done') out.push({ ...base, kind: 'hw', v: HW_STEP, l: f.l })
      // hibátlan házi: még egy ½ jutalom (összesen +1)
      else if (f.val === 'perfect') out.push({ ...base, kind: 'hw', v: HW_STEP * 2, perfect: true, l: f.l })
      else if (f.val === 'missing') out.push({ ...base, kind: 'nohw', v: 0, l: f.l })
    } else if (f.slot === 'bx') {
      if (f.val === 0.5 || f.val === 1) out.push({ ...base, kind: 'bonus', v: f.val, ref: f.ref, l: f.l, why: f.note || '' })
      // kiválóság, amivel a diák egy sárga lapot váltott be (nincs +½)
      else if (f.val === 'cancel') out.push({ ...base, kind: 'bonus', v: 0, cancel: true, ref: f.ref, l: f.l, why: f.note || '' })
    } else if (f.slot === 'qs') {
      if (f.val === 'steps') out.push({ ...base, kind: 'spend', v: -QUIZ_STEPS, ref: f.ref, l: f.l, why: 'Mini test skip' })
    } else if (f.val === 0.5 || f.val === 1) {
      out.push({ ...base, kind: 'joker', v: f.val, ref: f.ref, l: f.l || old?.l, why: f.note || old?.why || 'Extra work' })
    }
  }
  return out
}

export const entriesOf = (events = [], { skills, from } = {}) => {
  const cut = Number.isFinite(from) ? from : Infinity
  const base = [...legacyEntries(events, skills, cut), ...newEntries(events, Number.isFinite(from) ? from : Infinity)]
  return applyFixes(base, events)
}

// a tanári javítás eseménye (v: 0 – a régi pontösszegeket nem változtatja)
// ed: utólagos javítás (a diák „edited by the teacher” jelzést lát); nélküle órai jelölés
export const fixEvent = ({ s, slot, l, ref, val, note, at, ed = false }) => ({
  id: `fx-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
  s, tr: 'fix', v: 0, t: Date.now(), slot, val,
  ...(REF_SLOTS.has(slot) ? { ref: ref || `${slot}-${Math.random().toString(36).slice(2, 10)}`, ...(l ? { l } : {}) } : { l }),
  ...(ed ? { ed: 1 } : {}),
  ...(note ? { note: String(note).slice(0, 120) } : {}),
  ...(Number.isFinite(at) ? { at } : {}),
})

// a félév határa (a második félév első napja): doc.calendar.semester, különben január 23.
export function semesterSplit(calendar, now = Date.now()) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(calendar?.semester || '')) return calendar.semester
  const d = new Date(now)
  const y = d.getMonth() >= 7 ? d.getFullYear() + 1 : d.getFullYear()
  return `${y}-01-23`
}

// ── Egy diák (vagy mindenki) állása ──
// eredmény diákonként: { total, pos, run, finishes, finishTimes[], jokers, jokerRoom, misses, ones, missesLeft, history[] }
export function trackOf(events = [], opts = {}) {
  const list = entriesOf(events, opts).sort((a, b) => a.t - b.t)
  // a legutolsó döntés (diák + kulcs) a beváltásokról
  const latest = (slot) => {
    const m = new Map()
    for (const e of events) {
      if (e?.tr !== 'fix' || e.slot !== slot || !e.s || !e.ref) continue
      const k = `${e.s}|${e.ref}`
      if (!m.has(k) || m.get(k).t <= e.t) m.set(k, e)
    }
    return m
  }
  const xc = latest('xc'), qu = latest('qu'), fh = latest('fh')
  // 3. sárga lap egy órán: az óra pontjai befagynak (házi, 👍, kiválóság)
  const frozen = new Set(list.filter((x) => x.kind === 'card' && x.n >= CARDS_TO_FREEZE).map((x) => `${x.s}|${x.l}`))
  const by = new Map()
  const get = (s) => {
    if (!by.has(s)) by.set(s, { total: 0, finishes: 0, finishTimes: [], jokers: 0, misses: 0, ones: 0, hwCards: 0, freeHw: [], missesAll: 0, cards: 0, cardsAll: 0, cardCount: 0, cardOnes: 0, cardsCancelled: 0, excels: 0, grades: [], skips: [], checks: [], history: [], runFrom: 0, carry: 0, base: 0 })
    return by.get(s)
  }
  // folytatólagos sárgalap-számláló: a CARD_PER_ONE. lapnál 1-es, és a számláló újraindul
  const addCard = (st, x) => {
    // új kezdet: az ez előtti órák sárga lapjai nem számítanak bele a 10-es egységbe (a történetben megmaradnak)
    if (String(x.l || '').slice(0, 10) < CARDS_FROM && (x.l || x.t < Date.parse(`${CARDS_FROM}T00:00:00`))) { x.before = true; return }
    st.cardsAll += 1
    st.cardCount += 1
    if (st.cardCount >= CARD_PER_ONE) {
      st.cardOnes += 1; st.cardCount = 0
      st.grades.push({ type: 'card1', grade: 1, n: st.cardOnes, t: x.t, l: x.l, key: `card1|${st.cardOnes}` })
    }
  }
  for (let x of list) {
    const st = get(x.s)
    if (x.kind === 'nohw') {
      st.missesAll += 1
      // a hiányzó házi félévente számít (minden MISS_PER_ONE. = 1-es)
      // folytatólagos számláló (a félévváltás nem nullázza): minden MISS_PER_ONE. = 1-es
      st.misses += 1
      // a hiányzó házit csak számon tartjuk: nem jár érte se sárga lap, se jegy, se levonás
      st.history.push({ ...x, gain: 0 })
      continue
    }
    if (x.kind === 'card') {
      addCard(st, x)
      // a 2. és a 3. lap egy-egy „free homework”-öt is hoz (nem jár érte semmi; ha elmarad, újabb sárga lap)
      if (x.n >= CARDS_TO_FREE_HW) {
        const key = `fh|${x.l}|${x.n}`
        const d = fh.get(`${x.s}|${key}`)
        st.freeHw.push({ key, from: x.l, n: x.n, t: x.t, ...(d?.val === 'done' || d?.val === 'missing' ? { status: d.val, at: d.l } : {}) })
      }
      st.history.push({ ...x, gain: 0 })
      continue
    }
    if (x.kind === 'bonus' && (x.v > 0 || x.cancel)) {
      st.excels += 1
      if (st.excels % EXCEL_PER_FIVE === 0) {
        const n = st.excels / EXCEL_PER_FIVE
        const key = `excel5|${n}`
        // a diák választ: naplós 5-ös VAGY egy röpdolgozat-kihagyás (döntés nélkül: 5-ös)
        if (xc.get(`${x.s}|${key}`)?.val === 'skip') st.skips.push({ key, from: 'excel', n, t: x.t, l: x.l })
        else st.grades.push({ type: 'excel5', grade: 5, n, t: x.t, l: x.l, key, choosable: true })
      }
      // a diák döntése: a kiválósággal kiüt egy (még 1-esbe nem számított) sárga lapot – ilyenkor nincs +½
      if (x.cancel && st.cardCount > 0) { st.cardCount -= 1; st.cardsCancelled += 1; x = { ...x, cancels: true } }
    }
    if (x.kind === 'spend') {
      // 10 lépés beváltása az aktuális futamból (a célba érés nem vész el). A megtörtént beváltás mindig érvényes:
      // ha egy utólagos javítás miatt a beváltás idején már kevesebb lépés volt a futamban, csak annyi vonódik le,
      // és a tanár a To-do panelen jelzést kap (short).
      const take = Math.max(0, Math.min(QUIZ_STEPS, st.total - st.base))
      const short = QUIZ_STEPS - take
      st.total -= take
      st.history.push({ ...x, gain: -take, ...(short ? { short } : {}) })
      st.skips.push({ key: `steps|${x.ref}`, from: 'steps', t: x.t, l: x.l, fixId: x.fixId, ...(short ? { short } : {}) })
      if (short) st.checks.push({ type: 'short', short, take, t: x.t, l: x.l, key: `short|${x.ref}|${take}` })
      continue
    }
    let gain = x.v
    if ((x.kind === 'hw' || x.kind === 'lesson' || x.kind === 'bonus') && frozen.has(`${x.s}|${x.l}`)) { st.history.push({ ...x, gain: 0, frozen: true }); continue }
    if (x.kind === 'joker') { gain = Math.max(0, Math.min(x.v, JOKER_CAP - st.jokers)); st.jokers += gain }
    if (!gain) { st.history.push({ ...x, gain: 0 }); continue }
    st.total += gain
    st.history.push({ ...x, gain })
    while (st.total - st.base >= runLength(x.t)) {
      st.base += runLength(x.t)
      st.finishes += 1
      st.finishTimes.push(x.t)
      st.grades.push({ type: 'finish', grade: 5, n: st.finishes, t: x.t, l: x.l, key: `finish|${st.finishes}` })
      st.jokers = 0 // új futam: újra jár a joker
      st.runFrom = st.history.length // az aktuális futam bejegyzései innen kezdődnek
      st.carry = st.total - st.base // a célba érő bejegyzésből átvitt rész
    }
  }
  for (const [s, st] of by) {
    st.skips = st.skips.map((k) => { const u = qu.get(`${s}|${k.key}`); return u?.val === 'used' ? { ...k, used: u.t, usedL: u.l } : k })
    st.skipsLeft = st.skips.filter((k) => !k.used).length
    st.pos = st.total - st.base
    st.run = st.finishes + 1
    st.jokerRoom = JOKER_CAP - st.jokers
    st.ones = 0 // a hiányzó házi már nem 1-es, hanem sárga lap
    st.missesLeft = MISS_PER_ONE - (st.misses % MISS_PER_ONE)
    st.cards = st.cardOnes * CARD_PER_ONE + st.cardCount // a kiütött lapok nélkül
    st.excelFives = Math.floor(st.excels / EXCEL_PER_FIVE)
    st.freeDue = st.freeHw.filter((k) => !k.status)
  }
  return by
}

export const emptyTrack = () => ({ total: 0, pos: 0, run: 1, finishes: 0, finishTimes: [], jokers: 0, jokerRoom: JOKER_CAP, misses: 0, ones: 0, hwCards: 0, freeHw: [], freeDue: [], missesLeft: MISS_PER_ONE, missesAll: 0, cards: 0, cardsAll: 0, cardCount: 0, cardOnes: 0, cardsCancelled: 0, excels: 0, excelFives: 0, grades: [], skips: [], checks: [], skipsLeft: 0, history: [], runFrom: 0, carry: 0, base: 0 })
export const trackFor = (map, sid) => map.get(sid) || emptyTrack()
// be van-e kapcsolva az új rendszer a csoportnál: trackLive (az eddigi pontbejegyzésekből számolva)
// vagy trackFrom (onnantól az új, órai értékelés bejegyzései számítanak)
export const trackIsOn = (doc) => Number.isFinite(doc?.trackFrom) || doc?.trackLive === true
export const trackOpts = (doc) => ({ skills: doc?.skills, from: Number.isFinite(doc?.trackFrom) ? doc.trackFrom : undefined, calendar: doc?.calendar })

// az órai jelöléshez: a mai órák (kulcs) és az épp tartó / legutóbbi mai óra
export function todaysLessons(doc, now = new Date()) {
  const today = dayKey(now)
  return lessonTimeline(doc).filter((k) => splitKey(k).date === today)
}
export function currentLesson(doc, now = new Date()) {
  const list = todaysLessons(doc, now)
  if (!list.length) return dayKey(now)
  const hm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  const started = list.filter((k) => (splitKey(k).time || '00:00') <= hm)
  return started.length ? started[started.length - 1] : list[0]
}

// a szint (avatar-elemek, kiváltságok): a célba érések száma, legfeljebb 5
export const levelFromTrack = (st) => Math.min(5, st?.finishes || 0)

// tört lépés kiírása: 7.5 → „7½”
export const fmtSteps = (n) => {
  const w = Math.floor(n + 1e-9)
  const half = n - w >= 0.5 - 1e-9
  return half ? (w ? `${w}½` : '½') : String(w)
}

// Tempó: a legjobb diák óránként 1½ lépést gyűjt (👍 + házi); jokerből futamonként legfeljebb JOKER_CAP jön.
// Ebből: hány óra / hét egy 5-ös, és hány 5-ös szerezhető még a tanévben (a kiválóság-5-ösök nélkül).
export const BEST_PER_LESSON = 1.5
export function paceOf(perWeek = 5, left = null) {
  const plain = Math.ceil(STEPS / BEST_PER_LESSON)
  const joker = Math.ceil((STEPS - JOKER_CAP) / BEST_PER_LESSON)
  const wk = (n) => Math.round((n / Math.max(1, perWeek)) * 2) / 2
  const max = left == null ? null : Math.floor((left * BEST_PER_LESSON) / (STEPS - JOKER_CAP))
  return { plain, joker, plainWeeks: wk(plain), jokerWeeks: wk(joker), max }
}

// hátralévő órák a tanév végéig (az órarend szerint)
export function lessonsLeftOf(doc) {
  const today = dayKey()
  const end = doc?.calendar?.end
  if (!end) return null
  return lessonTimeline(doc).filter((k) => { const d = splitKey(k).date; return d >= today && d <= end }).length
}

// A közös (osztályjelszavas) diáknézet pályája: CSAK a pozíció, a célba érések és a futambeli jokerek –
// hiányzó házi, sárga lap és előzmények nem kerülnek ki.
export function publicTrack(doc, events) {
  const map = trackOf(events, trackOpts(doc))
  const riders = {}
  for (const s of doc?.students || []) {
    const st = trackFor(map, s.id)
    riders[s.id] = { pos: st.pos, finishes: st.finishes, jokers: st.jokers, ...(st.finishTimes.length ? { last: st.finishTimes[st.finishTimes.length - 1] } : {}) }
  }
  return { left: lessonsLeftOf(doc), riders }
}

// a publicTrack eredményéből a pályarajzhoz szükséges forma (diák → állás)
export function trackFromPublic(pub) {
  const map = new Map()
  for (const [sid, r] of Object.entries(pub?.riders || {})) {
    map.set(sid, { ...emptyTrack(), pos: r.pos || 0, finishes: r.finishes || 0, jokers: r.jokers || 0, finishTimes: r.last ? [r.last] : [] })
  }
  return map
}

// szintenként más metróvonal-szín (mint a valódi metróvonalaknál): 1 piros, 2 kék, 3 zöld, 4 sárga, 5 lila, 6 narancs…
export const LEVEL_LINES = ['#D7322B', '#1F6FC5', '#2E9A4E', '#E0A820', '#8A4FB8', '#EE7A1A', '#1AA3A3', '#C94A8B']
export const lineOf = (level) => LEVEL_LINES[(Math.max(1, level) - 1) % LEVEL_LINES.length]
