// GET /api/curriculum?unit=Unit%204 · ?games=4 · ?prep=1 – a unit tananyaga a tanári oldalnak (a tanári anyagokkal együtt); unit nélkül az összes unit vázlata
import { json, hasSession } from '../lib/security.mjs'
import { LESSON_PACKS } from '../lib/lessonpacks.mjs'
import { IRREGULAR_EXTRA } from '../lib/irregularextra.mjs'
import { IDIOMS } from '../lib/idioms.mjs'
import { practiceCards } from '../lib/cards.mjs'
import { learnAll } from '../lib/learn.mjs'
import { UNIT_SLIDES } from '../lib/unitslides.mjs'
import { unitInfo, gameData, prepData, irregularVerbs, CURRICULUM, BOOK } from '../lib/curriculum.mjs'

export default async (req) => {
  if (req.method !== 'GET') return json(405, { error: 'method' }, { Allow: 'GET' })
  if (!hasSession(req, 'teacher')) return json(401, { error: 'locked' })
  const q = new URL(req.url).searchParams
  const unit = q.get('unit') || ''
  // ?games=4 – a 4. unit szólistája, Jeopardy-kérdései és beszédtémái (a mini osztályjátékokhoz)
  // ?prep=1 – az egész könyv a tanári felkészüléshez (lecke-előkészítő, kereső)
  // ?idioms=1 – az Idiom of the day kártyabank
  // ?cards=1 – gyakorlókártyák (tanári helyzetek + a diákoknak szánt szókincs, nyelvtan, kultúra, idiómák)
  if (q.has('cards')) return json(200, { cards: practiceCards() }, { 'Cache-Control': 'private, max-age=300' })
  // ?learn=1 – a diáknak kiadható anyagok teljes listája (tanári jegyzetekkel) a kiadó panelhez
  if (q.has('learn')) return json(200, learnAll(), { 'Cache-Control': 'private, max-age=300' })
  // ?slides=1 – Unit slides (tanári jegyzettel)
  if (q.has('slides')) return json(200, { slides: UNIT_SLIDES }, { 'Cache-Control': 'private, max-age=300' })
  if (q.has('idioms')) return json(200, { idioms: IDIOMS }, { 'Cache-Control': 'private, max-age=300' })
  if (q.has('prep')) return json(200, { units: prepData(), irregular: irregularVerbs(), irregularExtra: IRREGULAR_EXTRA }, { 'Cache-Control': 'private, max-age=600' })
  if (q.has('games')) return json(200, { games: gameData(String(Number(q.get('games')))) }, { 'Cache-Control': 'private, max-age=300' })
  // unit nélkül: a teljes tanmenet vázlata (a tanmenettervezőnek) – unitok, leckék
  if (!unit) return json(200, { book: BOOK, units: Object.entries(CURRICULUM).map(([n, c]) => ({ n: Number(n), title: c.title, sections: c.sections })), packs: LESSON_PACKS }, { 'Cache-Control': 'private, max-age=300' })
  return json(200, { info: unitInfo(unit, { teacher: true }) }, { 'Cache-Control': 'private, max-age=300' })
}

export const config = { path: '/api/curriculum' }
