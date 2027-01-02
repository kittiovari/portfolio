/*
  Nyilvános mini osztályjelenetek a belépőablakba (a tanári osztályválasztó mintájára).
  Általános, kitalált figurák: belépés előtt a diákok avatárjai nem jelenhetnek meg.
*/
const INK = '#241422'
const COLORS = ['#F4A7B9', '#FFD25A', '#A8D8C4', '#B9A7E8', '#F6A05A', '#9CC7EE', '#E9A9D8', '#C9E29B']

// egyszerű, kerek tetejű babfigura; az (x, y) a talppont
export function Bean({ x, y, c, h = 30, tilt = 0, face = 0, k = 0 }) {
  const w = h * 0.62
  return (
    <g className="cs-bean" style={{ '--k': k }} transform={`translate(${x} ${y}) rotate(${tilt})`}>
      <g className="cs-bean__in">
        <path d={`M${-w / 2} 0 V${-h + w / 2} a${w / 2} ${w / 2} 0 0 1 ${w} 0 V0 z`} fill={c} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx={-w * 0.18} cy={-h * 0.62} r="1.4" fill={INK} />
        <circle cx={w * 0.18} cy={-h * 0.62} r="1.4" fill={INK} />
        {face % 3 === 0 && <path d={`M${-w * 0.16} ${-h * 0.46} q${w * 0.16} ${h * 0.1} ${w * 0.32} 0`} fill="none" stroke={INK} strokeWidth="1.3" strokeLinecap="round" />}
        {face % 3 === 1 && <ellipse cx="0" cy={-h * 0.44} rx="1.8" ry="2.2" fill={INK} />}
        {face % 3 === 2 && <path d={`M${-w * 0.14} ${-h * 0.45} h${w * 0.28}`} stroke={INK} strokeWidth="1.3" strokeLinecap="round" />}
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
      {left.map(([x, t], i) => <Bean key={`l${i}`} x={x} y={116} c={COLORS[i]} h={28 + (i % 2) * 4} tilt={t} face={i} k={i} />)}
      {right.map(([x, t], i) => <Bean key={`r${i}`} x={x} y={116} c={COLORS[i + 3]} h={30 - (i % 2) * 3} tilt={t} face={i + 1} k={i + 3} />)}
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
      {kids.map(([x, y], i) => <Bean key={i} x={x} y={y} c={COLORS[(i + 2) % COLORS.length]} h={27 + (i % 3) * 2} face={i} k={i} />)}
      <g className="cs-ball">
        <circle r="6" fill="#F6A05A" stroke={INK} strokeWidth="1.4" />
        <path d="M-6 0h12M0-6v12M-4-4c3 3 3 5 0 8M4-4c-3 3-3 5 0 8" fill="none" stroke={INK} strokeWidth="1" />
      </g>
    </svg>
  )
}

export const sceneOf = (area) => (area === 'language-9d' ? CourtScene : PisaScene)

// A főoldali IV. Béla-kártya: két babfigura köszön (Hello! / ¡Hola!), mögöttük a torony és a palánk
export function HelloScene() {
  return (
    <svg viewBox="0 0 200 170" className="cs cs--hello" aria-hidden="true">
      <g opacity=".35" stroke={INK} strokeWidth="1.4" fill="#fff" strokeLinejoin="round">
        <path d="M18 150V96h16v54z" transform="rotate(5 26 150)" /><path d="M16 96h20M20 88h12v8H20z" transform="rotate(5 26 150)" />
        <path d="M184 150V98" stroke="#8C7A86" strokeWidth="2.6" fill="none" /><rect x="174" y="92" width="18" height="13" rx="2" />
      </g>
      <ellipse cx="100" cy="152" rx="80" ry="6" fill="rgba(36,20,34,.08)" />
      <Bean x={78} y={152} c="#F4A7B9" h={92} face={0} k={0} />
      <Bean x={136} y={152} c="#FFD25A" h={58} face={1} k={2} />
      <g className="cs-bubble cs-bubble--1">
        <path d="M96 20h52a8 8 0 0 1 8 8v16a8 8 0 0 1-8 8h-34l-10 9 2-9h-10a8 8 0 0 1-8-8V28a8 8 0 0 1 8-8z" fill="#fff" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
        <text x="122" y="41" textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight="900" fontSize="15" fill={INK}>Hello!</text>
      </g>
      <g className="cs-bubble cs-bubble--2">
        <path d="M130 62h44a7 7 0 0 1 7 7v13a7 7 0 0 1-7 7h-26l-8 8 1-8h-11a7 7 0 0 1-7-7V69a7 7 0 0 1 7-7z" fill="#fff" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
        <text x="152" y="80" textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight="900" fontSize="12.5" fill={INK}>¡Hola!</text>
      </g>
    </svg>
  )
}
