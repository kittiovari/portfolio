// Kiváltságok a szerveren: a lista (alapértelmezésekkel) és a diák szintje.
import { workEvents } from './studentWork.mjs'
import { loadArchive } from './classroomStore.mjs'
import { levelIndex, positiveTotal } from '../../src/classroom/levels.js'
export { privilegesOf, DEFAULT_PRIVILEGES } from '../../src/classroom/privileges.js'

// a diák szintje (0 = még nincs, 1 = Explorer … 5 = Legend): a pozitív pontok összege minden tanévben
export async function levelOf(cls, doc, sid, w) {
  const past = []
  for (const y of doc.previousYears || []) {
    const a = await loadArchive(cls, y).catch(() => null)
    if (a) past.push(...(a.events || []).filter((e) => e.s === sid))
  }
  const all = [...past, ...(doc.events || []).filter((e) => e.src !== 'x'), ...workEvents(doc, sid, w)].filter((e) => e.s === sid)
  return levelIndex(positiveTotal(all))
}
