/*
  Nyilvános mini osztályjelenetek a belépőablakba (a tanári osztályválasztó mintájára).
  Általános, kitalált figurák: belépés előtt a diákok avatárjai nem jelenhetnek meg.
*/
import Avatar from '../classroom/Avatar.jsx'

const INK = '#241422'

// diákfigura – az osztályoldal avatarrajzolójával (kitalált beállítások, nem valódi diákok)
const LOOKS = [
  { c: 3, b: 1, e: 0, m: 1, x: 0, h: 2, hc: 0 }, { c: 0, b: 0, e: 4, m: 0, x: 2 }, { c: 4, b: 6, e: 1, m: 3, x: 0 },
  { c: 6, b: 7, e: 5, m: 0, x: 3, h: 11, hc: 1 }, { c: 2, b: 2, e: 0, m: 2, x: 1 }, { c: 5, b: 4, e: 3, m: 1, x: 0, h: 7, hc: 3 },
  { c: 1, b: 8, e: 0, m: 4, x: 0 }, { c: 7, b: 3, e: 2, m: 0, x: 2 },
]
function Bean({ x, y, h = 30, tilt = 0, k = 0 }) {
  const w = h * 1.3
  return (
    <g className="cs-bean" style={{ '--k': k }} transform={`translate(${x} ${y}) rotate(${tilt})`}>
      <g className="cs-bean__in">
        <Avatar a={LOOKS[k % LOOKS.length]} theme="monsters" className="" x={-w / 2} y={-w * 1.12 * 0.95} width={w} height={w * 1.12} />
      </g>
    </g>
  )
}

export function PisaScene() {
  const left = [[70, -14], [54, -10], [40, -8]]
  const right = [[130, 14], [146, 10], [160, 8]]
  return (
    <svg viewBox="0 0 200 124" className="cs cs--pisa" aria-hidden="true">
      <ellipse cx="100" cy="116" rx="86" ry="5" fill="rgba(36,20,34,.08)" />
      <g className="cs-tower" transform="rotate(5 100 116)">
        <g fill="#FFFDF8" stroke={INK} strokeWidth="1.8" strokeLinejoin="round">
          <path d="M86 116V34h28v82z" />
          <path d="M83 34h34M84 50h32M84 66h32M84 82h32M84 98h32" />
          <path d="M90 22h20v12H90z" /><path d="M94 22v-5h12v5" />
          <path d="M94 104v12M106 104v12" opacity=".0" />
          <path d="M95 116v-8a5 5 0 0 1 10 0v8" />
        </g>
        <path d="M92 40v5M100 40v5M108 40v5M92 56v5M100 56v5M108 56v5M92 72v5M100 72v5M108 72v5M92 88v5M100 88v5M108 88v5" stroke={INK} strokeWidth="1.4" opacity=".45" />
      </g>
      {left.map(([x, t], i) => <Bean key={`l${i}`} x={x} y={116} h={28 + (i % 2) * 4} tilt={t} k={i} />)}
      {right.map(([x, t], i) => <Bean key={`r${i}`} x={x} y={116} h={30 - (i % 2) * 3} tilt={t} k={i + 3} />)}
    </svg>
  )
}

export function CourtScene() {
  const kids = [[30, 112], [52, 92], [74, 112], [96, 92], [118, 112], [140, 92]]
  return (
    <svg viewBox="0 0 200 124" className="cs cs--court" aria-hidden="true">
      <rect x="8" y="78" width="184" height="40" rx="9" fill="#F3DDBA" stroke="#fff" strokeWidth="2" />
      <ellipse cx="100" cy="98" rx="16" ry="7" fill="none" stroke="#fff" strokeWidth="1.6" />
      <path d="M100 79v38" stroke="#fff" strokeWidth="1.6" />
      <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round">
        <path d="M182 110V34" stroke="#8C7A86" strokeWidth="3.5" strokeLinecap="round" />
        <rect x="170" y="26" width="24" height="18" rx="2" fill="#fff" />
        <path d="M160 46h14" stroke="#E0603D" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M161 47l3 9M173 47l-3 9M164 56h6M166 47v9" strokeWidth="1" opacity=".55" />
      </g>
      {kids.map(([x, y], i) => <Bean key={i} x={x} y={y} h={27 + (i % 3) * 2} k={i} />)}
      <g className="cs-ball">
        <circle r="6" fill="#F6A05A" stroke={INK} strokeWidth="1.4" />
        <path d="M-6 0h12M0-6v12M-4-4c3 3 3 5 0 8M4-4c-3 3-3 5 0 8" fill="none" stroke={INK} strokeWidth="1" />
      </g>
    </svg>
  )
}

export const sceneOf = (area) => (area === 'language-9d' ? CourtScene : PisaScene)

