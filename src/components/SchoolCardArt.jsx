import Avatar from '../classroom/Avatar.jsx'

/*
  A főoldali IV. Béla-kártya jelenete: a rókás tanári avatar (ugyanaz a rajz, mint az idiómaképeken, masni nélkül)
  és néhány diákfigura – pontosan az osztályoldal avatarrajzolójával, kitalált (nem valódi diák) beállításokkal.
  Külön csomagban töltődik, hogy a nyitóoldal első betöltése kicsi maradjon.
*/
const INK = '#241422'
// óra közben: a diákok (tinédzserek, a tanárral egy méretben) padban ülnek, beszélgetnek, papírrepülőt indítanak
const KIDS = [
  { a: { c: 3, b: 1, e: 0, m: 1, x: 0, h: 2, hc: 0 }, x: 0, w: 60, k: 0 },
  { a: { c: 6, b: 7, e: 5, m: 0, x: 3, h: 11, hc: 1 }, x: 52, w: 60, k: 1 },
  { a: { c: 4, b: 6, e: 4, m: 1, x: 0, h: 5, hc: 2 }, x: 104, w: 60, k: 2 },
]

function TeacherFox() {
  return (
    <g className="sca-fox" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="50" cy="106" rx="28" ry="3.5" fill="rgba(36,20,34,.12)" stroke="none" />
      <path className="sca-fox__tail" d="M70 96C96 98 104 66 90 50C92 66 86 80 72 84Z" fill="#F2A25A" />
      <path className="sca-fox__tail" d="M90 50C98 58 99 68 97 74C93 70 90 62 90 50Z" fill="#FFF6EA" />
      <path d="M36 100v5h9v-5" fill="#F2A25A" /><path d="M55 100v5h9v-5" fill="#F2A25A" />
      <path d="M29 38L30 6L48 26Z" fill="#F2A25A" /><path d="M33 30L33 15L42 25Z" fill="#7A4A3A" stroke="none" />
      <path d="M71 38L70 6L52 26Z" fill="#F2A25A" /><path d="M67 30L67 15L58 25Z" fill="#7A4A3A" stroke="none" />
      <path d="M24 100C20 64 24 26 50 22C76 26 80 64 76 100Z" fill="#F2A25A" />
      <path d="M27 58C33 62 42 60 50 66C58 60 67 62 73 58C74 76 64 86 50 86C36 86 26 76 27 58Z" fill="#FFF6EA" stroke="none" />
      <path d="M27 72C18 78 18 84 25 88" />
      <path className="sca-fox__wave" d="M73 72C84 66 88 58 86 50" />
      <circle cx="29" cy="64" r="3.6" fill="#F08A9B" stroke="none" opacity=".5" /><circle cx="71" cy="64" r="3.6" fill="#F08A9B" stroke="none" opacity=".5" />
      <g className="sca-fox__eyes">
        <circle cx="40" cy="50" r="6" fill="#fff" /><circle cx="41" cy="50.4" r="3.4" fill={INK} stroke="none" /><circle cx="42.2" cy="48.9" r="1.1" fill="#fff" stroke="none" />
        <circle cx="60" cy="50" r="6" fill="#fff" /><circle cx="61" cy="50.4" r="3.4" fill={INK} stroke="none" /><circle cx="62.2" cy="48.9" r="1.1" fill="#fff" stroke="none" />
      </g>
      <g stroke="#7A4A3A" strokeWidth="1.8"><circle cx="39" cy="50" r="10.5" fill="none" /><circle cx="61" cy="50" r="10.5" fill="none" /><path d="M49.5 48q.5 -2 1 0M28.5 48l-4 -2M71.5 48l4 -2" /></g>
      <path d="M46 60h8l-4 4z" fill={INK} strokeWidth="1.6" />
      <path d="M43 70q7 7 14 0" strokeWidth="2.2" />
    </g>
  )
}

export default function SchoolCardArt() {
  return (
    <svg viewBox="0 0 236 170" className="cs sca" aria-hidden="true">
      {/* tábla */}
      <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round">
        <rect x="14" y="4" width="112" height="48" rx="5" fill="#3F6B55" />
        <path d="M20 52h100" strokeWidth="3" stroke="#C9A27E" />
      </g>
      <text x="70" y="24" textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight="900" fontSize="13" fill="#F4F1E6">Hello!</text>
      <text x="70" y="42" textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight="800" fontSize="11" fill="#F4F1E6" opacity=".8">¡Hola!</text>
      <path d="M100 38q6 -6 12 0" stroke="#F4F1E6" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity=".7" />
      {/* a tanár a tábla mellett */}
      <svg x="146" y="50" width="86" height="97" viewBox="0 0 100 112" overflow="visible"><TeacherFox /></svg>
      <ellipse cx="190" cy="152" rx="34" ry="4" fill="rgba(36,20,34,.08)" />
      {/* diákok a pad mögött */}
      {KIDS.map(({ a, x, w, k }) => (
        <g key={k} className="sca-kid" style={{ '--k': k }}>
          <Avatar a={a} theme="monsters" className="" x={x} y={142 - w * 1.12} width={w} height={w * 1.12} />
        </g>
      ))}
      {/* pad */}
      <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round">
        <rect x="2" y="128" width="160" height="10" rx="3" fill="#E9B872" />
        <path d="M12 138v26M152 138v26" strokeWidth="2.4" />
        <rect x="26" y="122" width="16" height="6" rx="1" fill="#fff" /><rect x="120" y="123" width="14" height="5" rx="1" fill="#9FD3E8" />
      </g>
      {/* beszélgetés: pötyögő buborék a két diák között */}
      <g className="sca-chat">
        <path d="M42 50h30a8 8 0 0 1 8 8v8a8 8 0 0 1-8 8H60l-6 7 0-7h-12a8 8 0 0 1-8-8v-8a8 8 0 0 1 8-8z" transform="translate(12 6)" fill="#fff" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
        <circle className="sca-dot" cx="60" cy="68" r="2.4" fill={INK} /><circle className="sca-dot" cx="69" cy="68" r="2.4" fill={INK} /><circle className="sca-dot" cx="78" cy="68" r="2.4" fill={INK} />
      </g>
      {/* papírrepülő a harmadik diáktól a tábla felé */}
      <g className="sca-plane">
        <path d="M0 0L18 -6L6 2Z" fill="#fff" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M6 2L8 7L10 -1" fill="#E6E9F2" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
      </g>
    </svg>
  )
}
