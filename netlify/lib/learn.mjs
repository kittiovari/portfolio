// A diáknak kiadható anyagok (önismereti tesztek, BuJo, videófeladatok, olvasmányok, unit diák).
// A diák SEMMIT nem lát magától: a tanár adja ki ("Share with class") – doc.share.items[key] – és a szerver csak a kiadott elemet adja ki.
// Kulcsok: slides:<unit> · test:<quiz id> · bujo (alapok: key, setup, gyűjtemények, heti reflexió, sablonok) · bujo:<unit> (a unit BuJo-feladata)
//          video:<id> · read:<id> (pl. read:R3A-B1 – a két szint külön kiadható)
import { UNIT_SLIDES } from './unitslides.mjs'
import { SELF_TESTS } from './selftests.mjs'
import { BUJO } from './bujo.mjs'
import { VIDEO_TASKS } from './videotasks.mjs'
import { READING_PACK } from './readingpack.mjs'

const noNote = ({ note, ...x }) => x

export function learnAll() {
  return { slides: UNIT_SLIDES, tests: SELF_TESTS, bujo: BUJO, videos: VIDEO_TASKS, reading: READING_PACK }
}

// a kulcshoz tartozó cím (a diák listájához) – csak ha létező elem
export function learnTitle(key) {
  const [kind, id] = String(key).split(':')
  if (kind === 'slides') return UNIT_SLIDES.some((s) => s.unit === Number(id)) ? { kind, id, unit: Number(id), title: `Unit ${id} slides` } : null
  if (kind === 'test') { const t = SELF_TESTS.find((x) => x.id === id); return t ? { kind, id, unit: t.unit, title: t.title, fun: !/validated/i.test(t.kind) } : null }
  if (kind === 'bujo' && !id) return { kind, id: '', unit: null, title: 'My English bullet journal' }
  if (kind === 'bujo') { const p = BUJO.find((x) => x.sec === 'unit prompt' && x.unit === Number(id)); return p ? { kind, id, unit: Number(id), title: `BuJo · Unit ${id}: ${p.title}` } : null }
  if (kind === 'video') { const v = VIDEO_TASKS.find((x) => x.id === id); return v ? { kind, id, unit: v.unit, title: v.title } : null }
  if (kind === 'read') { const r = READING_PACK.find((x) => x.id === id); return r ? { kind, id, unit: r.unit, title: r.title, level: r.level } : null }
  return null
}

// a diáknak kiadott elem tartalma – tanári jegyzet nélkül
export function learnItem(key) {
  const [kind, id] = String(key).split(':')
  if (kind === 'slides') return { slides: UNIT_SLIDES.filter((s) => s.unit === Number(id)).map(noNote) }
  if (kind === 'test') { const t = SELF_TESTS.find((x) => x.id === id); return t ? { test: t } : null }
  if (kind === 'bujo' && !id) return { bujo: BUJO.filter((x) => x.sec !== 'unit prompt').map(noNote) }
  if (kind === 'bujo') return { bujo: BUJO.filter((x) => x.sec === 'unit prompt' && x.unit === Number(id)).map(noNote) }
  if (kind === 'video') { const v = VIDEO_TASKS.find((x) => x.id === id); return v ? { video: noNote(v) } : null }
  if (kind === 'read') { const r = READING_PACK.find((x) => x.id === id); if (!r) return null; const { sources, use, ...rest } = r; return { reading: rest } }
  return null
}

export const sharedKeys = (doc) => Object.keys(doc?.share?.items || {}).filter((k) => learnTitle(k))
