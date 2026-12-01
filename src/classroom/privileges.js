// Kiváltság-menü – a kliens ÉS a szerver is ezt használja (netlify/lib/privileges.mjs).
// A kiváltságok SZINTENKÉNT nyílnak meg (nincs pontbeváltás): ha a diák elérte a szintet, kérheti,
// a tanár jóváhagyja – a pontjai nem csökkennek. A jóváhagyás egy 0 pontos „redeem” esemény
// (a DJ-zenéhez kell), ami az E-Kréta-szövegbe sem kerül.
// level: 1 = Explorer … 5 = Legend (levels.js)
export const MAX_PRIV_LEVEL = 5
export const DEFAULT_PRIVILEGES = [
  { id: 'dj', name: 'Choose the warmer music (DJ)', level: 1, art: 'headphones', dj: true },
  { id: 'seat', name: 'Sit anywhere for a lesson', level: 2, art: 'seat' },
  { id: 'hwpass', name: 'Homework pass', level: 3, art: 'hwpass' },
]
export const PRIV_ARTS = ['headphones', 'hwpass', 'seat', 'ticket', 'star', 'trophy', 'relax', 'energy']

export function privilegesOf(doc) {
  const list = Array.isArray(doc?.privileges) ? doc.privileges : DEFAULT_PRIVILEGES
  return list.filter((p) => p && typeof p.id === 'string' && p.name).slice(0, 20).map((p) => ({
    id: String(p.id).slice(0, 24), name: String(p.name).slice(0, 60),
    // régi (áras) listánál: az alapértelmezett szint az azonosító szerint, különben 1
    level: Math.max(1, Math.min(MAX_PRIV_LEVEL, Math.round(Number(p.level) || DEFAULT_PRIVILEGES.find((d) => d.id === p.id)?.level || 1))),
    art: PRIV_ARTS.includes(p.art) ? p.art : 'ticket', ...(p.dj ? { dj: true } : {}),
  }))
}
