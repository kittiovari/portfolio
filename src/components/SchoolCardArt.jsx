import Avatar from '../classroom/Avatar.jsx'

/*
  A főoldali IV. Béla-kártya jelenete: a rókás tanári avatar (ugyanaz a rajz, mint az idiómaképeken)
  és néhány diákfigura – pontosan az osztályoldal avatarrajzolójával, kitalált (nem valódi diák) beállításokkal.
  Külön csomagban töltődik, hogy a nyitóoldal első betöltése kicsi maradjon.
*/
const INK = '#241422'
const KIDS = [
  { a: { c: 3, b: 1, e: 0, m: 1, x: 0, h: 2, hc: 0 }, x: 2, y: 86, w: 52, k: 0 },
  { a: { c: 0, b: 0, e: 4, m: 0, x: 2, h: 0 }, x: 44, y: 96, w: 46, k: 1 },
  { a: { c: 4, b: 6, e: 1, m: 3, x: 0, h: 0 }, x: 148, y: 98, w: 44, k: 2 },
  { a: { c: 6, b: 7, e: 5, m: 0, x: 3, h: 11, hc: 1 }, x: 184, y: 90, w: 50, k: 3 },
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
      <g transform="translate(70 16) rotate(18)"><path d="M0 0L-11 -7L-11 7Z" fill="#F28BA8" /><path d="M0 0L11 -7L11 7Z" fill="#F28BA8" /><circle r="3.4" fill="#F28BA8" /></g>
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
      <ellipse cx="118" cy="160" rx="110" ry="6" fill="rgba(36,20,34,.07)" />
      {KIDS.map(({ a, x, y, w, k }) => (
        <g key={k} className="sca-kid" style={{ '--k': k }}>
          <Avatar a={a} theme="monsters" className="" x={x} y={y - w * 1.12 + 62} width={w} height={w * 1.12} />
        </g>
      ))}
      <svg x="70" y="30" width="96" height="108" viewBox="0 0 100 112" overflow="visible"><TeacherFox /></svg>
      <g className="cs-bubble cs-bubble--1">
        <path d="M138 8h52a8 8 0 0 1 8 8v14a8 8 0 0 1-8 8h-34l-10 8 2-8h-10a8 8 0 0 1-8-8V16a8 8 0 0 1 8-8z" fill="#fff" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
        <text x="164" y="28" textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight="900" fontSize="14" fill={INK}>Hello!</text>
      </g>
      <g className="cs-bubble cs-bubble--2">
        <path d="M8 44h44a7 7 0 0 1 7 7v12a7 7 0 0 1-7 7H40l2 7-9-7H8a7 7 0 0 1-7-7V51a7 7 0 0 1 7-7z" fill="#fff" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
        <text x="30" y="61" textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight="900" fontSize="12" fill={INK}>¡Hola!</text>
      </g>
    </svg>
  )
}
