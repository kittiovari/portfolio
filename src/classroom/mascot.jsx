import { Art } from './art.jsx'

// csapatkabala: babszem a csapat színében; az arca a név mellékneve, a kezében a főnév tárgya
const MOOD = {
  cool: ['Confident', 'Spectacular', 'Brave', 'Independent', 'Incredible', 'Valuable'],
  sad: ['Miserable', 'Fed-up', 'Awful', 'Unhealthy', 'Solitary', 'Delayed', 'Pale'],
  worried: ['Worried', 'Anxious', 'Frightened', 'Stressful', 'Challenging'],
  shy: ['Embarrassed', 'Shy', 'Polite', 'Optional'],
  confused: ['Confused', 'Weird', 'Foggy', 'Artificial'],
  calm: ['Peaceful', 'Patient', 'Mild', 'Floating', 'Orbiting', 'Breathing'],
  smart: ['Academic', 'Logical', 'Formal', 'Sensible', 'Responsible', 'Organised', 'Reliable', 'Middle-aged', 'Compulsory'],
  cold: ['Freezing'],
  grumpy: ['Rude'],
}
const moodOf = (adj) => Object.keys(MOOD).find((m) => MOOD[m].includes(adj)) || 'happy'
// a kezében lévő tárgy a saját rajzolt ikonjainkból (art.jsx); ahol nincs illő rajz, üres kézzel áll
const THING = {
  Scarves: 'snow', Islands: 'holiday', Celebrities: 'star', Novels: 'reading', Suncreams: 'holiday', 'Audio Guides': 'headphones',
  Ferries: 'directions', Passengers: 'bag', Caves: 'search', Tunnels: 'directions', Pineapples: 'banana', Smoothies: 'banana',
  Broccolis: 'avocado', 'Veggie Burgers': 'avocado', Treadmills: 'shoe', Tornadoes: 'twist', Avalanches: 'snow', Rainbows: 'creative',
  Glaciers: 'snow', Hurricanes: 'twist', Blizzards: 'snow', Choirs: 'speaking', Orchestras: 'listening', Flutes: 'listening',
  Costumes: 'act', Essays: 'writing', 'Bungee Jumps': 'energy', Teenagers: 'shoe', Queues: 'ticket', Lectures: 'teacher',
  Astronauts: 'star', Asteroids: 'fire', Satellites: 'star', Thermometers: 'snow', Spaceships: 'energy', 'Shop Assistants': 'bag',
  Checkouts: 'ticket', 'Team Leaders': 'sheet', CVs: 'doc',
}
const INK = '#241422'

function Face({ mood }) {
  const eye = (x) => <circle cx={x} cy="27" r="2.6" fill={INK} />
  const eyes = <>{eye(23)}{eye(37)}</>
  switch (mood) {
    case 'cool': return <><path d="M15 23 h30 v3 q-1 6 -7 6 q-5 0 -6 -5 h-4 q-1 5 -6 5 q-6 0 -7 -6 z" fill={INK} /><path d="M24 39 q6 5 13 -1" stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" /></>
    case 'sad': return <>{eyes}<path d="M19 21 l7 2 M41 21 l-7 2" stroke={INK} strokeWidth="2" strokeLinecap="round" /><path d="M24 41 q6 -5 12 0" stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" /><path d="M38 31 q2 4 0 6 q-2 -2 0 -6" fill="#7EC8F2" /></>
    case 'worried': return <>{eyes}<path d="M19 22 l6 -3 M41 22 l-6 -3" stroke={INK} strokeWidth="2" strokeLinecap="round" /><path d="M23 40 q2.5 -3 5 0 t5 0 t5 0" stroke={INK} strokeWidth="2.2" fill="none" strokeLinecap="round" /><path d="M46 18 q2 4 0 6 q-2 -2 0 -6" fill="#7EC8F2" /></>
    case 'shy': return <><path d="M20 27 q3 -3 6 0 M34 27 q3 -3 6 0" stroke={INK} strokeWidth="2.2" fill="none" strokeLinecap="round" /><ellipse cx="18" cy="34" rx="4" ry="2.4" fill="#F59AA8" /><ellipse cx="42" cy="34" rx="4" ry="2.4" fill="#F59AA8" /><path d="M27 39 q3 2 6 0" stroke={INK} strokeWidth="2.2" fill="none" strokeLinecap="round" /></>
    case 'confused': return <><circle cx="23" cy="27" r="2.6" fill={INK} /><circle cx="37" cy="26" r="4" fill="#fff" stroke={INK} strokeWidth="1.6" /><circle cx="37" cy="26" r="1.6" fill={INK} /><path d="M24 40 l12 -2" stroke={INK} strokeWidth="2.4" strokeLinecap="round" /><text x="44" y="16" fontSize="12" fontWeight="900" fill={INK}>?</text></>
    case 'calm': return <><path d="M20 27 q3 3 6 0 M34 27 q3 3 6 0" stroke={INK} strokeWidth="2.2" fill="none" strokeLinecap="round" /><path d="M25 37 q5 4 10 0" stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" /></>
    case 'smart': return <>{eyes}<circle cx="23" cy="27" r="5.5" fill="none" stroke={INK} strokeWidth="1.8" /><circle cx="37" cy="27" r="5.5" fill="none" stroke={INK} strokeWidth="1.8" /><path d="M28.5 27 h3" stroke={INK} strokeWidth="1.8" /><path d="M26 38 q4 3 8 0" stroke={INK} strokeWidth="2.2" fill="none" strokeLinecap="round" /></>
    case 'cold': return <>{eyes}<ellipse cx="18" cy="34" rx="4" ry="2.4" fill="#9CC9F5" /><ellipse cx="42" cy="34" rx="4" ry="2.4" fill="#9CC9F5" /><path d="M23 39 h14" stroke={INK} strokeWidth="2.2" strokeLinecap="round" /><path d="M25 39 v2 M29 39 v2 M33 39 v2" stroke="#fff" strokeWidth="1.2" /></>
    case 'grumpy': return <>{eyes}<path d="M18 20 l8 4 M42 20 l-8 4" stroke={INK} strokeWidth="2.4" strokeLinecap="round" /><path d="M24 41 q6 -4 12 0" stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" /></>
    default: return <>{eyes}<path d="M23 35 q7 8 14 0 z" fill={INK} /><path d="M26 38.5 q4 2.5 8 0" fill="#F27B8B" /></>
  }
}

// a név („Confident Choirs”) → arc + tárgy; régi színnevek („Red”) → mosolygós babszem tárgy nélkül
export function Mascot({ name = '', color = '#888', size = 40, className = '' }) {
  const [adj, ...rest] = name.split(' ')
  const thing = THING[rest.join(' ')]
  return (
    <svg className={`cr-mascot ${className}`} viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <ellipse cx="30" cy="60" rx="17" ry="3" fill="rgba(0,0,0,.14)" />
      <path d="M30 6 C46 6 52 20 51 34 C50 50 42 58 30 58 C17 58 9 50 9 35 C9 19 15 6 30 6 Z" fill={color} stroke={INK} strokeWidth="2.4" />
      <path d="M20 14 q-4 5 -4 12" stroke="rgba(255,255,255,.55)" strokeWidth="3.2" fill="none" strokeLinecap="round" />
      <Face mood={rest.length ? moodOf(adj) : 'happy'} />
      {thing && <>
        <path d="M49 40 q5 1 7 5" stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <circle cx="53" cy="50" r="10.5" fill="#fff" stroke={INK} strokeWidth="1.6" />
        <Art name={thing} className="cr-mascot__thing" x="44.5" y="41.5" width="17" height="17" />
      </>}
    </svg>
  )
}
