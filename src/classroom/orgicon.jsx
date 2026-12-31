// munkaforma-ikonok (krumpli-figurák): frontal · individual · pairs · groups – a tervkártyán és a játékok „Play as” választóján
const beanPath = (cx, base, w, h) => {
  const l = cx - w / 2, r = cx + w / 2, t = base - h
  return `M${l} ${base}C${l - 0.3} ${base - h * 0.6} ${l + w * 0.06} ${t + h * 0.12} ${cx} ${t}C${r - w * 0.06} ${t + h * 0.12} ${r + 0.3} ${base - h * 0.6} ${r} ${base}Z`
}
const Bean = ({ cx, base, w, h, fill }) => {
  const ey = base - h * 0.6
  return (
    <g>
      <path d={beanPath(cx, base, w, h)} fill={fill || 'var(--bean, #F3E3C8)'} />
      <circle cx={cx - w * 0.17} cy={ey} r="1.15" fill="currentColor" stroke="none" />
      <circle cx={cx + w * 0.17} cy={ey} r="1.15" fill="currentColor" stroke="none" />
      <path d={`M${cx - w * 0.15} ${ey + h * 0.16}q${w * 0.15} ${h * 0.09} ${w * 0.3} 0`} strokeWidth="1.3" />
    </g>
  )
}
export function OrgIcon({ id, className = 'cr-orgicon' }) {
  const figures = {
    frontal: (
      <>
        <rect x="2.5" y="3" width="15" height="11" rx="1.5" fill="#fff" />
        <path d="M5.5 7h8M5.5 10.5h5.5" strokeWidth="1.3" opacity=".6" />
        <path d="M19.5 17.5L15 12" strokeWidth="1.5" />
        <Bean cx={27} base={29} w={13} h={22} />
      </>
    ),
    individual: <Bean cx={20} base={29} w={14} h={24} />,
    pairs: (<><Bean cx={13.5} base={29} w={12} h={21} /><Bean cx={26.5} base={29} w={12} h={23} /></>),
    // csapatok: két kis csapat, piros és kék
    teams: (<><Bean cx={7.5} base={29} w={9} h={17} fill="#F4A9A1" /><Bean cx={15} base={29} w={9} h={19} fill="#F4A9A1" /><Bean cx={25} base={29} w={9} h={19} fill="#A9C2EE" /><Bean cx={32.5} base={29} w={9} h={17} fill="#A9C2EE" /></>),
    groups: (<><Bean cx={9} base={29} w={10.5} h={17} /><Bean cx={20} base={29} w={11} h={21} /><Bean cx={31} base={29} w={10.5} h={17} /></>),
  }
  return (
    <svg className={className} viewBox="0 0 40 31" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {figures[id]}
    </svg>
  )
}
