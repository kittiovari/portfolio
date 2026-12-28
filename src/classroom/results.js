/*
  Tesztek és felmérők eredményei (unit test, pre-check …) – a csoport titkosított adatában:
    doc.results = {
      tests:  [{ id, name, date, kind: 'unit' | 'check', parts: [{ id, skill, label, max }] }],
      scores: { [sid]: { [testId]: { [partId]: number } } },
      notes:  { [sid]: { [testId]: string } },   // a tanár rövid visszajelzése
    }
  Újraírás (Mini test retake): scores[sid]['<testId>~retake'] – ugyanígy részenként; a jobbik százalék számít (az újraírás lehet más változat, más pontszámmal).
  A diák csak a SAJÁT eredményeit kapja meg (resultsFor – a szerveren szűrve).
*/
export const SKILLS = [
  { id: 'grammar', label: 'Grammar', color: '#6A4BC4' },
  { id: 'vocabulary', label: 'Vocabulary', color: '#2B7BB9' },
  { id: 'reading', label: 'Reading', color: '#2E8B57' },
  { id: 'listening', label: 'Listening', color: '#D9822B' },
  { id: 'speaking', label: 'Speaking', color: '#C2477A' },
  { id: 'writing', label: 'Writing', color: '#8A6116' },
]
export const skillOf = (id) => SKILLS.find((k) => k.id === id) || { id, label: id || 'Other', color: '#8A7A86' }

// egy diák eredményei tesztenként (a legújabb elöl), csak a kitöltött tesztek
export function resultsFor(doc, sid) {
  const r = doc?.results
  if (!r?.tests?.length) return []
  const mine = r.scores?.[sid] || {}
  return r.tests
    .filter((t) => mine[t.id] && Object.keys(mine[t.id]).length)
    .map((t) => {
      // szárny beváltása (Quiz builder): +1 bónuszpont – külön sorként, max 0 (a készségösszesítőbe nem számít)
      const partsOf = (sc) => [...(t.parts || []).map((p) => ({ id: p.id, skill: p.skill, label: p.label || skillOf(p.skill).label, max: Number(p.max) || 0, score: sc?.[p.id] ?? null })), ...(sc?.wing ? [{ id: 'wing', skill: 'bonus', label: 'Wing bonus', max: 0, score: 1 }] : [])]
      const first = partsOf(mine[t.id])
      const re = mine[`${t.id}~retake`] && Object.keys(mine[`${t.id}~retake`]).length ? partsOf(mine[`${t.id}~retake`]) : null
      // az újraírás lehet másik változat más pontszámmal – ezért százalékot hasonlítunk
      const pct = (ps) => { const sc = ps.filter((p) => p.score != null); const max = sc.reduce((a, p) => a + p.max, 0); return max ? sc.reduce((a, p) => a + (Number(p.score) || 0), 0) / max : 0 }
      const better = re && pct(re) > pct(first)
      return {
        id: t.id, name: t.name, date: t.date || null, kind: t.kind || 'unit',
        parts: better ? re : first,
        ...(re ? { retake: { better, first: Math.round(pct(first) * 100), second: Math.round(pct(re) * 100) } } : {}),
        note: r.notes?.[sid]?.[t.id] || '',
      }
    })
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
}

// készségenként összesítve (pont / max az összes tesztből) – a leggyengébb elöl
export function skillSummary(list) {
  const by = new Map()
  for (const t of list || []) {
    for (const p of t.parts) {
      if (p.score == null || !p.max) continue
      const k = by.get(p.skill) || { skill: p.skill, score: 0, max: 0, tests: 0 }
      k.score += Number(p.score) || 0; k.max += p.max; k.tests += 1
      by.set(p.skill, k)
    }
  }
  return [...by.values()].map((k) => ({ ...k, pct: k.max ? k.score / k.max : 0 })).sort((a, b) => a.pct - b.pct)
}

// egy teszt összpontszáma
export const totalOf = (t) => t.parts.reduce((a, p) => ({ score: a.score + (Number(p.score) || 0), max: a.max + (p.score == null ? 0 : p.max) }), { score: 0, max: 0 })
