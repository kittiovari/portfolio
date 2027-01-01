// Saját illusztráció-készlet (emoji helyett) – a CalendarArt / OrgIcon stílusában:
// 40×40, sötét körvonal, pasztell kitöltés, arany kiemelés.
const INK = '#241422'
const C = {
  gold: '#E0B33A', cream: '#FBF4DC', butter: '#FBE7A1', rose: '#F2C4C0', red: '#D9675F', sage: '#BFD8C2', green: '#7FA88A',
  sky: '#C7DDF0', blue: '#6E9CCB', lilac: '#D9CBE6', peach: '#F6D2B5', silver: '#DCDAE0', bronze: '#DDA97C', paper: '#FFFDF8',
}
const Dot = (p) => <circle r="1.2" fill={INK} stroke="none" {...p} />

const medal = (fill, n) => (
  <>
    <path d="M13 4l5 11M27 4l-5 11" strokeWidth="1.6" />
    <path d="M11 4h6l4 9h-2zM29 4h-6l-4 9h2z" fill={C.sky} strokeWidth="1.2" />
    <circle cx="20" cy="25" r="10" fill={fill} />
    <circle cx="20" cy="25" r="6.8" strokeWidth="1.1" opacity=".5" />
    <text x="20" y="29.2" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={INK} stroke="none" fontFamily="system-ui, sans-serif">{n}</text>
  </>
)
const page = (tab, lines = true) => (
  <>
    <path d="M10 5h14l7 7v22a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z" fill={C.paper} />
    <path d="M24 5v7h7" />
    {lines && <path d="M13 18h11M13 22.5h13M13 27h9" strokeWidth="1.3" opacity=".5" />}
    {tab && <rect x="5" y="24" width="15" height="8" rx="2" fill={tab} strokeWidth="1.3" />}
  </>
)

export const ART = {
  // ── pontkategóriák ──
  active: (
    <>
      <path d="M20 7a9.5 9.5 0 0 0-5.6 17.2c1.3 1 1.8 2.3 1.8 3.8h7.6c0-1.5.5-2.8 1.8-3.8A9.5 9.5 0 0 0 20 7z" fill={C.butter} />
      <path d="M16.5 31.5h7M17.5 35h5" />
      <path d="M20 27.5v-6.5M17.5 18.5l2.5 2.5 2.5-2.5" strokeWidth="1.3" />
      <path d="M20 2.5v1.8M6.5 8l1.4 1.2M33.5 8l-1.4 1.2M3.5 18h1.8M34.7 18h1.8" strokeWidth="1.5" stroke={C.gold} />
    </>
  ),
  question: (
    <>
      <path d="M8 8h24a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H19l-6.5 5.5V28H8a3 3 0 0 1-3-3V11a3 3 0 0 1 3-3z" fill={C.sky} />
      <path d="M16.5 15a3.6 3.6 0 1 1 5.4 3.1c-1.1.7-1.9 1.4-1.9 2.9" />
      <Dot cx="20" cy="24.3" />
    </>
  ),
  perfect_task: (
    <>
      <circle cx="18" cy="22" r="13" fill={C.rose} />
      <circle cx="18" cy="22" r="8.5" fill={C.paper} />
      <circle cx="18" cy="22" r="4" fill={C.red} />
      <path d="M18 22L33 7" />
      <path d="M29 6l4 1 1 4M31 4l2 3" strokeWidth="1.4" />
    </>
  ),
  team1: medal(C.gold, 1),
  team2: medal(C.silver, 2),
  team3: medal(C.bronze, 3),
  creative: (
    <>
      <path d="M20 5C11 5 4.5 11.5 4.5 19.5S11 34 18.5 34c2.5 0 3.2-1.6 2.6-3.2-.7-1.9.4-3.5 2.6-3.5h4.3c4.2 0 7.5-3.1 7.5-7.6C35.5 11.3 28.6 5 20 5z" fill={C.cream} />
      <circle cx="12" cy="17" r="2.6" fill={C.red} strokeWidth="1.2" />
      <circle cx="18.5" cy="11.5" r="2.6" fill={C.gold} strokeWidth="1.2" />
      <circle cx="26.5" cy="12.5" r="2.6" fill={C.blue} strokeWidth="1.2" />
      <circle cx="11.5" cy="25" r="2.6" fill={C.green} strokeWidth="1.2" />
    </>
  ),
  fastest: (
    <>
      <path d="M23 3L10 22h9l-3 15 14-21h-9z" fill={C.butter} />
      <path d="M4 14h5M2.5 20h5M5 26h4" strokeWidth="1.5" opacity=".55" />
    </>
  ),
  hw_done: (
    <>
      <rect x="8" y="5" width="23" height="30" rx="3" fill={C.sage} />
      <path d="M13 5v30" strokeWidth="1.3" />
      <circle cx="22" cy="20" r="7" fill={C.paper} strokeWidth="1.4" />
      <path d="M18.8 20.2l2.3 2.3 4.2-4.6" />
    </>
  ),
  perfect_hw: (
    <>
      <path d="M5 11a2 2 0 0 1 2-2h8l3 3h15a2 2 0 0 1 2 2v17a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" fill={C.peach} />
      <path d="M5 16h30" strokeWidth="1.3" />
      <path d="M20 19.5l1.9 3.8 4.2.6-3 3 .7 4.2-3.8-2-3.8 2 .7-4.2-3-3 4.2-.6z" fill={C.gold} strokeWidth="1.3" />
    </>
  ),
  extra_hw: (
    <>
      <path d="M18 6l3.6 7.4 8.1 1.2-5.9 5.7 1.4 8.1-7.2-3.8-7.2 3.8 1.4-8.1-5.9-5.7 8.1-1.2z" fill={C.gold} />
      <path d="M32 26v7M28.5 29.5h7M31 4v4M29 6h4" strokeWidth="1.5" />
    </>
  ),
  disruptive: (
    <>
      <path d="M20 4l3.2 6.5 7-2.4-1.6 7.2 7 2.7-6 4.4 3.6 6.4-7.3-.6-1 7.3L20 30l-4.9 5.5-1-7.3-7.3.6 3.6-6.4-6-4.4 7-2.7-1.6-7.2 7 2.4z" fill={C.rose} />
      <path d="M15.5 17.5l3 2-3 2M24.5 17.5l-3 2 3 2" strokeWidth="1.5" />
    </>
  ),
  passivity: (
    <>
      <path d="M11 31a7 7 0 0 1-.6-14 9.5 9.5 0 0 1 18.3-1.6A7.8 7.8 0 1 1 29.5 31z" fill={C.lilac} />
      <path d="M14 23.5q2 1.6 4 0M22 23.5q2 1.6 4 0" strokeWidth="1.4" />
      <path d="M29 5h4l-4 4h4M34 10.5h2.5l-2.5 2.5h2.5" strokeWidth="1.3" />
    </>
  ),
  missing_eq: (
    <>
      <path d="M11 13h18a4 4 0 0 1 4 4v15a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3V17a4 4 0 0 1 4-4z" fill={C.peach} />
      <path d="M15 13V9a5 5 0 0 1 10 0v4" />
      <rect x="13" y="21" width="14" height="8" rx="2" fill={C.paper} strokeDasharray="2.2 2" strokeWidth="1.3" />
      <path d="M18.3 23.4a1.9 1.9 0 1 1 2.5 1.8c-.5.2-.8.5-.8 1" strokeWidth="1.2" />
    </>
  ),
  late: (
    <>
      <circle cx="20" cy="22" r="12" fill={C.cream} />
      <path d="M20 15v7l4.5 3" />
      <path d="M8.5 9.5l4-3.5M31.5 9.5l-4-3.5M13 33l-2 3M27 33l2 3" />
      <path d="M8 6.5a4 4 0 0 1 4.5-1.5M32 6.5a4 4 0 0 0-4.5-1.5" stroke={C.red} />
    </>
  ),
  no_hw: (
    <>
      <rect x="8" y="5" width="23" height="30" rx="3" fill={C.paper} />
      <path d="M13 5v30" strokeWidth="1.3" />
      <circle cx="22" cy="20" r="7" fill={C.rose} strokeWidth="1.4" />
      <path d="M19.4 17.4l5.2 5.2M24.6 17.4l-5.2 5.2" />
    </>
  ),
  // ── óralépések ──
  warmup: (
    <>
      <path d="M7 34C12 28 28 28 33 34Z" fill="#D9CBE6" />
      <path d="M20 10C26 10 28 16 28 21C28 27 25 30 20 30C15 30 12 27 12 21C12 16 14 10 20 10Z" fill="#FBF4DC" />
      <path d="M13 24C9 26 8 29 12 31M27 24C31 26 32 29 28 31" />
      <path d="M17 19q1.5 1.3 3 0M21.5 19q1.5 1.3 3 0" strokeWidth="1.3" />
      <path d="M18 24q2 1.6 4 0" strokeWidth="1.3" />
      <path d="M20 3v2.4M9 8l1.6 1.6M31 8l-1.6 1.6M5 17h2.2M33 17h2.2" stroke="#B59CD9" strokeWidth="1.6" />
    </>
  ),
  // felkészülés (Prep): babszem-figura két kézzel a feje fölé emel egy súlyzót
  prep: (
    <>
      <path d="M8.5 9.5L13.5 23.5M31.5 9.5L26.5 23.5" />
      <path d="M13 36.5C12.4 26 14.6 17 20 17C25.4 17 27.6 26 27 36.5Z" fill="#FBF4DC" />
      <path d="M6 9.5H34" strokeWidth="2.2" />
      <rect x="2.6" y="4.6" width="4.2" height="9.8" rx="1.3" fill="#D9CBE6" />
      <rect x="33.2" y="4.6" width="4.2" height="9.8" rx="1.3" fill="#D9CBE6" />
      <circle cx="8.5" cy="9.5" r="1.6" fill="#FBF4DC" strokeWidth="1.3" />
      <circle cx="31.5" cy="9.5" r="1.6" fill="#FBF4DC" strokeWidth="1.3" />
      <path d="M16.3 24.6q1.2-1.4 2.4 0M21.3 24.6q1.2-1.4 2.4 0" strokeWidth="1.3" />
      <path d="M18 28.2q2 1.9 4 0" strokeWidth="1.3" />
      <circle cx="15.6" cy="27.4" r="1.2" fill="#F2C4C0" stroke="none" />
      <circle cx="24.4" cy="27.4" r="1.2" fill="#F2C4C0" stroke="none" />
      <path d="M30.2 19.2q1.2 1.9 0 2.9q-1.2-1 0-2.9Z" fill="#C7DDF0" strokeWidth="0.9" />
      <path d="M17 2.6l0.6 1.6M23 2.6l-0.6 1.6M20 1.8v1.8" stroke="#E0B33A" strokeWidth="1.3" />
      <path d="M15 36.5h3.4M21.6 36.5H25" strokeWidth="1.6" />
    </>
  ),
  // ötletek (Ideas / Method bank): mosolygó agy, fölötte villanó ötletszikra
  brain: (
    <>
      <path d="M20 10.5C17.6 8.4 13.6 8.6 12.2 11.6C8.8 11.4 6.4 14.6 7.6 17.8C5 19.6 5.2 23.8 8 25.4C7.6 28.8 10.6 31.6 14 30.8C15.6 33.4 18.6 33.8 20 32Z" fill="#F2C4C0" />
      <path d="M20 10.5C22.4 8.4 26.4 8.6 27.8 11.6C31.2 11.4 33.6 14.6 32.4 17.8C35 19.6 34.8 23.8 32 25.4C32.4 28.8 29.4 31.6 26 30.8C24.4 33.4 21.4 33.8 20 32Z" fill="#F2C4C0" />
      <path d="M20 10.5V20.6M20 30.2V32" strokeWidth="1.5" />
      <path d="M12.2 11.6C13.2 13.6 15.4 14.2 16.8 13.4M7.6 17.8C9.4 19 11.6 18.6 12.6 17.2M8 25.4C9.6 24.4 10.4 22.8 10 21.2M27.8 11.6C26.8 13.6 24.6 14.2 23.2 13.4M32.4 17.8C30.6 19 28.4 18.6 27.4 17.2M32 25.4C30.4 24.4 29.6 22.8 30 21.2" strokeWidth="1.3" />
      <path d="M14.6 22.6q1.2-1.2 2.4 0M23 22.6q1.2-1.2 2.4 0" strokeWidth="1.3" />
      <path d="M18 26.4q2 1.8 4 0" strokeWidth="1.3" />
      <path d="M20 2.4v2.6M13.4 4.4l1.2 2M26.6 4.4l-1.2 2" stroke="#E0B33A" strokeWidth="1.5" />
    </>
  ),
  attendance: (
    <>
      <rect x="8" y="7" width="24" height="29" rx="3" fill={C.paper} />
      <rect x="14" y="4" width="12" height="6" rx="2" fill={C.sky} />
      <circle cx="16" cy="19" r="3" fill={C.sage} strokeWidth="1.3" />
      <path d="M11.5 28.5c.8-3 2.4-4.5 4.5-4.5s3.7 1.5 4.5 4.5" strokeWidth="1.3" />
      <path d="M23 21l2 2 4-4.5" stroke={C.green} strokeWidth="2" />
    </>
  ),
  reflection: (
    <>
      <ellipse cx="20" cy="17" rx="11" ry="13" fill={C.lilac} />
      <ellipse cx="20" cy="17" rx="7.5" ry="9.5" fill={C.paper} strokeWidth="1.3" />
      <path d="M20 30v6M14 36h12" />
      <path d="M20 21.5l-3-3a2 2 0 0 1 3-2.6 2 2 0 0 1 3 2.6z" fill={C.red} strokeWidth="1.1" />
    </>
  ),
  reading: (
    <>
      <path d="M4 10c6-2.5 11-2.5 16 1 5-3.5 10-3.5 16-1v22c-6-2.5-11-2.5-16 1-5-3.5-10-3.5-16-1z" fill={C.sky} />
      <path d="M20 11v22" />
      <path d="M8 16c3-.8 6-.8 8.5.4M8 21c3-.8 6-.8 8.5.4M23.5 16.4c2.5-1.2 5.5-1.2 8.5-.4M23.5 21.4c2.5-1.2 5.5-1.2 8.5-.4" strokeWidth="1.2" opacity=".55" />
    </>
  ),
  writing: (
    <>
      <rect x="6" y="7" width="20" height="27" rx="3" fill={C.paper} />
      <path d="M10 14h12M10 19h9M10 24h7" strokeWidth="1.3" opacity=".55" />
      <path d="M31 9l3 3-12 12-4.5 1.5 1.5-4.5z" fill={C.sage} />
    </>
  ),
  speaking: (
    <>
      <path d="M6 9h18a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H14l-5 4v-4H6a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3z" fill={C.peach} />
      <path d="M30 16h4a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-1v4l-5-4h-6a3 3 0 0 1-3-3v-1" fill={C.sky} />
      <path d="M9 15h12M9 19h8" strokeWidth="1.3" opacity=".55" />
    </>
  ),
  listening: (
    <>
      <path d="M7 24v-4a13 13 0 0 1 26 0v4" />
      <rect x="5" y="22" width="7" height="11" rx="3" fill={C.lilac} />
      <rect x="28" y="22" width="7" height="11" rx="3" fill={C.lilac} />
      <path d="M17 17v6M20 14v12M23 17v6" stroke={C.gold} strokeWidth="1.6" />
    </>
  ),
  grammar: (
    <>
      <path d="M7 13h8a3 3 0 1 1 6 0h8v8a3 3 0 1 0 0 6v8H7v-8a3 3 0 1 1 0-6z" fill={C.rose} />
      <path d="M13 25h6M16 22v6" strokeWidth="1.4" opacity=".6" />
    </>
  ),
  vocabulary: (
    <>
      <rect x="5" y="10" width="17" height="21" rx="3" fill={C.butter} transform="rotate(-8 13 20)" />
      <rect x="18" y="9" width="17" height="21" rx="3" fill={C.lilac} transform="rotate(7 26 20)" />
      <text x="13.5" y="25" textAnchor="middle" fontSize="11" fontWeight="800" fill={INK} stroke="none" fontFamily="system-ui, sans-serif" transform="rotate(-8 13 20)">A</text>
      <text x="26.5" y="24" textAnchor="middle" fontSize="11" fontWeight="800" fill={INK} stroke="none" fontFamily="system-ui, sans-serif" transform="rotate(7 26 20)">b</text>
    </>
  ),
  pronunciation: (
    <>
      <path d="M8 16a12 12 0 0 1 24 0c0 6-4 8-4 12a5 5 0 0 1-9 2" fill={C.peach} />
      <path d="M16 17a4 4 0 0 1 8 0c0 2.5-2 3.5-2 5.5" strokeWidth="1.4" />
      <path d="M34 22q3 3 0 6M37 19q5 6 0 12" stroke={C.gold} strokeWidth="1.5" />
    </>
  ),
  // ── felület ──
  homework: (
    <>
      <rect x="6" y="6" width="22" height="29" rx="3" fill={C.sky} />
      <path d="M11 6v29" strokeWidth="1.3" />
      <path d="M15.5 14h8M15.5 19h6" strokeWidth="1.4" opacity=".6" />
      <path d="M33.5 12.5l2.5 2.5-12 12-4 1.5 1.5-4z" fill={C.gold} />
      <path d="M31 15l2.5 2.5" strokeWidth="1.3" />
    </>
  ),
  calendar: (
    <>
      <rect x="5" y="8" width="30" height="27" rx="5" fill={C.cream} />
      <path d="M5 16h30M12 5v6M20 5v6M28 5v6" />
      <g opacity=".55"><Dot cx="12" cy="22" /><Dot cx="20" cy="22" /><Dot cx="12" cy="29" /><Dot cx="20" cy="29" /><Dot cx="28" cy="29" /></g>
      <circle cx="28" cy="22" r="3.6" fill={C.gold} />
    </>
  ),
  directions: (
    <>
      <rect x="8" y="7" width="24" height="29" rx="3" fill={C.paper} />
      <rect x="14" y="4" width="12" height="6" rx="2" fill={C.gold} />
      <path d="M17 17h10M17 23h10M17 29h7" strokeWidth="1.4" />
      <g fill={C.green} stroke="none"><circle cx="13" cy="17" r="1.5" /><circle cx="13" cy="23" r="1.5" /><circle cx="13" cy="29" r="1.5" /></g>
    </>
  ),
  headphones: (
    <>
      <path d="M7 24v-4a13 13 0 0 1 26 0v4" />
      <rect x="5" y="22" width="7" height="11" rx="3" fill={C.lilac} />
      <rect x="28" y="22" width="7" height="11" rx="3" fill={C.lilac} />
    </>
  ),
  file: page(null),
  pdf: page(C.red),
  doc: page(C.blue),
  slides: page('#E0915A'),
  sheet: page(C.green),
  // szókártyák (Quizlet-felelős): két egymásra tett kártya, az elsőn egy szó és a fordítása
  quizlet: (
    <>
      <rect x="11" y="7" width="22" height="16" rx="3" fill={C.sky} transform="rotate(8 22 15)" />
      <rect x="7" y="13" width="24" height="18" rx="3" fill={C.paper} />
      <path d="M12 20h9M12 25h13" strokeWidth="1.6" />
      <path d="M27 19.5l1.6 1.6 3-3.4" stroke={C.green} strokeWidth="1.8" />
    </>
  ),
  // két egymásra tett lap – óraterv másolása
  copy: (
    <>
      <rect x="8" y="12" width="17" height="21" rx="3" fill={C.paper} />
      <rect x="15" y="6" width="17" height="21" rx="3" fill={C.butter} />
      <path d="M19 13h9M19 17h9M19 21h6" strokeWidth="1.5" />
      <path d="M12 27h6" strokeWidth="1.5" opacity=".5" />
    </>
  ),
  link: (
    <>
      <path d="M17 23l6-6" />
      <path d="M14.5 19.5l-3 3a5 5 0 0 0 7 7l3-3" fill="none" />
      <path d="M25.5 20.5l3-3a5 5 0 0 0-7-7l-3 3" fill="none" />
      <circle cx="30" cy="30" r="4" fill={C.sky} strokeWidth="1.3" />
    </>
  ),
  holiday: (
    <>
      <path d="M20 9v26" />
      <path d="M5 18a15 11 0 0 1 30 0q-3.7-2.8-7.5 0-3.7-2.8-7.5 0-3.7-2.8-7.5 0-3.7-2.8-7.5 0z" fill={C.rose} />
      <path d="M4 35h32" />
      <circle cx="32" cy="7" r="3" fill={C.gold} stroke="none" />
    </>
  ),
  lock: (
    <>
      <rect x="9" y="17" width="22" height="18" rx="4" fill={C.butter} />
      <path d="M14 17v-4a6 6 0 0 1 12 0v4" />
      <path d="M20 24v4" />
    </>
  ),
  clip: <path d="M26 13l-10 10a3 3 0 0 0 4.2 4.2l11-11a5.5 5.5 0 0 0-7.8-7.8L12.2 19.6a8 8 0 0 0 11.3 11.3L32 22.5" />,
  bag: (
    <>
      <path d="M11 13h18a4 4 0 0 1 4 4v15a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3V17a4 4 0 0 1 4-4z" fill={C.sage} />
      <path d="M15 13V9a5 5 0 0 1 10 0v4" />
      <rect x="13" y="22" width="14" height="7" rx="2" fill={C.paper} strokeWidth="1.3" />
    </>
  ),
  trophy: (
    <>
      <path d="M12 6h16v8a8 8 0 0 1-16 0z" fill={C.gold} />
      <path d="M12 9H7a5 5 0 0 0 5 6M28 9h5a5 5 0 0 1-5 6" />
      <path d="M20 22v6M14 34h12l-1.5-6h-9z" fill={C.cream} />
    </>
  ),
  relax: (
    <>
      <path d="M8 32C8 18 18 8 33 7c0 15-10 25-25 25z" fill={C.sage} />
      <path d="M8 32L24 16M15 25h6M19 21v-5" strokeWidth="1.4" />
    </>
  ),
  energy: (
    <>
      <circle cx="20" cy="20" r="15" fill={C.peach} />
      <path d="M22 8l-8 13h6l-2 11 8-13h-6z" fill={C.butter} />
    </>
  ),
  bulb: (
    <>
      <path d="M20 5c-6 0-10.5 4.5-10.5 10.2 0 3.6 1.8 6.2 4 8.2 1.3 1.2 2 2.4 2 4.1V29h9v-1.5c0-1.7.7-2.9 2-4.1 2.2-2 4-4.6 4-8.2C30.5 9.5 26 5 20 5z" fill={C.butter} />
      <path d="M16 32.5h8M17.5 36h5" />
      <path d="M17 20.5l3 3 3-3M20 23.5V29" strokeWidth="1.4" />
      <path d="M13.5 13.5c.8-2.6 3-4.4 5.5-4.7" stroke={C.paper} strokeWidth="2" />
    </>
  ),
  dice: (
    <>
      <rect x="7" y="7" width="26" height="26" rx="6" fill={C.paper} transform="rotate(-8 20 20)" />
      <Dot cx="14" cy="15" r="2.2" /><Dot cx="20.5" cy="20" r="2.2" /><Dot cx="27" cy="25" r="2.2" /><Dot cx="26" cy="14" r="2.2" /><Dot cx="14.5" cy="26" r="2.2" />
    </>
  ),
  speaker: (
    <>
      <path d="M7 16h6l8-7v22l-8-7H7z" fill={C.sky} />
      <path d="M26 15c2 2.8 2 7.2 0 10M30 11c4 5 4 13 0 18" />
    </>
  ),
  snow: (
    <>
      <circle cx="20" cy="20" r="15" fill={C.sky} stroke="none" />
      <path d="M20 8v24M9.6 14l20.8 12M9.6 26l20.8-12" />
      <path d="M17 10l3 3 3-3M17 30l3-3 3 3M10.5 18l4 1-1 4M29.5 22l-4-1 1-4M10.5 22l4-1-1-4M29.5 18l-4 1 1 4" strokeWidth="1.4" />
    </>
  ),
  medal: (
    <>
      <path d="M13 4l5 13M27 4l-5 13" strokeWidth="4" stroke={C.red} />
      <circle cx="20" cy="25" r="10" fill={C.gold} />
      <circle cx="20" cy="25" r="5.5" fill={C.butter} strokeWidth="1.3" />
    </>
  ),
  party: (
    <>
      <path d="M8 34l6-20 12 12z" fill={C.butter} />
      <path d="M11 24l6 6M13 18l8 8" strokeWidth="1.3" />
      <path d="M24 8c1 3 4 3 5 1M30 16c3-1 5 1 5 3M20 6l1 3" stroke={C.red} />
      <circle cx="31" cy="8" r="1.6" fill={C.blue} strokeWidth="1" /><circle cx="34" cy="26" r="1.6" fill={C.green} strokeWidth="1" /><circle cx="26" cy="5" r="1.2" fill={C.gold} strokeWidth="1" />
    </>
  ),
  clap: (
    <>
      <path d="M11 33c-4-4-4-9-1-13l6-8c1-1.4 3-1 3 .8L18 19l7-9c1.2-1.5 3.4-.2 2.6 1.6l-4 7 5-4.5c1.3-1.2 3.2.4 2.2 1.9l-6 8c-3 4-8 7-13.8 9z" fill={C.peach} />
      <path d="M8 10l-2-3M12 7l-.5-3.5M5 15l-3.5-1" stroke={C.gold} />
    </>
  ),
  fire: (
    <>
      <path d="M20 35c-7 0-11-4.5-11-10.5 0-5 3-8 5-11 .5 3 2 4.5 3.5 5 0-6 3-11 7-13.5-.5 4 1.5 7 4 9.5 2.5 2.5 3.5 5.5 3.5 9.5C32 30.5 27 35 20 35z" fill={C.peach} />
      <path d="M20 35c-3 0-5-2-5-5 0-3 2.5-4.5 3.5-7 1.5 2 5 3.5 5 7.5 0 2.5-1.5 4.5-3.5 4.5z" fill={C.butter} strokeWidth="1.4" />
    </>
  ),
  wing: (
    <>
      <path d="M6 28c2-10 10-18 28-20-2 5-5 7-9 8 3 0 5 0 7-1-2 4-5 6-10 7 2 .5 4 .5 6 0-4 5-11 7-22 6z" fill={C.paper} />
      <path d="M12 24c5-4 11-7 17-9M14 27c4-1.5 8-3 11-5" strokeWidth="1.2" opacity=".6" />
    </>
  ),
  chat: (
    <>
      <path d="M6 9h28v17H18l-7 6v-6H6z" fill={C.lilac} />
      <path d="M11 15h18M11 20h12" strokeWidth="1.4" />
    </>
  ),
  teacher: (
    <>
      <rect x="4" y="6" width="32" height="18" rx="2" fill={C.sage} />
      <path d="M8 11h10M8 15.5h7" stroke={C.paper} strokeWidth="1.6" />
      <circle cx="27" cy="20" r="5" fill={C.peach} />
      <path d="M18 35c1-5 4.5-8 9-8s8 3 9 8z" fill={C.blue} />
      <path d="M24 19.5h2M28 19.5h2" strokeWidth="1.2" />
    </>
  ),
  banana: (
    <>
      <path d="M8 12c-1 11 7 21 22 20 2 0 3-2 1-3-10-1-16-8-17-17z" fill={C.butter} />
      <path d="M8 12l-1-3M30 32l2 1.5" strokeWidth="2.2" />
    </>
  ),
  avocado: (
    <>
      <path d="M20 4c-4 0-5 5-7 10-2 4-5 7-5 12 0 6 5 10 12 10s12-4 12-10c0-5-3-8-5-12-2-5-3-10-7-10z" fill={C.green} />
      <path d="M20 9c-3 0-4 4-5.5 8-1.5 3-3.5 5.5-3.5 9 0 4.5 4 7 9 7s9-2.5 9-7c0-3.5-2-6-3.5-9C24 13 23 9 20 9z" fill={C.cream} strokeWidth="1.2" />
      <circle cx="20" cy="25" r="5" fill={C.bronze} />
    </>
  ),
  wand: (
    <>
      <path d="M8 34l17-17" strokeWidth="3.4" />
      <path d="M8 34l17-17" stroke={C.lilac} strokeWidth="1.6" />
      <path d="M29 5l1.6 4.2 4.4.4-3.4 2.9 1 4.3L29 14.5l-3.6 2.3 1-4.3-3.4-2.9 4.4-.4z" fill={C.gold} strokeWidth="1.3" />
    </>
  ),
  twist: (
    <>
      <circle cx="20" cy="20" r="15" fill={C.lilac} stroke="none" />
      <path d="M20 20c0-2 2-3 3.5-2s1.5 4-1 5.5-6.5 0-7-3.5 2.5-8 7-8 9 4 8.5 9-5.5 10-11 9.5" />
    </>
  ),
  shoe: (
    <>
      <path d="M5 30v-6l6-10h6l2 5c4 1 9 2 12 4 3 2 4 4 4 7z" fill={C.sky} />
      <path d="M5 30h30" strokeWidth="3" />
      <path d="M12 19l3 1M11 22.5l3 1" strokeWidth="1.3" />
    </>
  ),
  flag: (
    <>
      <path d="M9 36V5" strokeWidth="2.4" />
      <path d="M9 6h24v16H9z" fill={C.paper} />
      <path d="M9 6h6v5.3H9zM21 6h6v5.3h-6zM15 11.3h6v5.3h-6zM27 11.3h6v5.3h-6zM9 16.6h6V22H9zM21 16.6h6V22h-6z" fill={INK} strokeWidth="0" />
    </>
  ),
  video: (
    <>
      <rect x="6" y="15" width="28" height="19" rx="2" fill={C.peach} />
      <path d="M6 9.5l27-4 1 6-27 4z" fill={C.paper} />
      <path d="M12 8.6l3 5.2M19 7.6l3 5.2M26 6.6l3 5.2" strokeWidth="1.3" />
      <path d="M17 20v8l7-4z" fill={C.paper} strokeWidth="1.3" />
    </>
  ),
  happy: (
    <>
      <circle cx="20" cy="20" r="15" fill={C.butter} />
      <Dot cx="15" cy="17" /><Dot cx="25" cy="17" />
      <path d="M13.5 23c3.5 5 9.5 5 13 0" />
    </>
  ),
  sad: (
    <>
      <circle cx="20" cy="20" r="15" fill={C.sky} />
      <Dot cx="15" cy="17" /><Dot cx="25" cy="17" />
      <path d="M14 28c3.5-4.5 8.5-4.5 12 0" />
    </>
  ),
  blush: (
    <>
      <circle cx="20" cy="20" r="15" fill={C.butter} />
      <path d="M12 17c1.5-1.5 3.5-1.5 5 0M23 17c1.5-1.5 3.5-1.5 5 0" />
      <ellipse cx="12.5" cy="22.5" rx="3" ry="1.8" fill={C.rose} stroke="none" /><ellipse cx="27.5" cy="22.5" rx="3" ry="1.8" fill={C.rose} stroke="none" />
      <path d="M16.5 25.5c2 2 5 2 7 0" />
    </>
  ),
  thumb: (
    <>
      <path d="M14 17l5.5-10c.5-1 1.6-1.4 2.6-1 2 .7 3.2 2.8 2.7 4.9l-1 4.1h7.4c2.2 0 3.8 2 3.3 4.2l-2.6 11c-.4 1.6-1.8 2.8-3.4 2.8H14z" fill={C.butter} />
      <rect x="5" y="16.5" width="7" height="17" rx="2" fill={C.gold} />
    </>
  ),
  star: <path d="M20 5l4.4 9 9.9 1.4-7.2 7 1.7 9.8L20 27.6l-8.8 4.6 1.7-9.8-7.2-7 9.9-1.4z" fill={C.gold} />,
  warning: (
    <>
      <path d="M20 5l16 28H4z" fill={C.butter} />
      <path d="M20 15v8" /><Dot cx="20" cy="28" />
    </>
  ),
  // ── kiváltságok ──
  ticket: (
    <>
      <path d="M6 12h28v5a3 3 0 0 0 0 6v5H6v-5a3 3 0 0 0 0-6z" fill={C.butter} />
      <path d="M26 12v16" strokeDasharray="2 2.4" strokeWidth="1.3" />
      <path d="M12 18h9M12 22.5h6" strokeWidth="1.4" />
      <path d="M30 18.5l.9 1.8 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" fill={C.gold} strokeWidth="0.9" />
    </>
  ),
  // Lesson pack: csomag szalaggal és címkével
  pack: (
    <>
      <path d="M6 15l14-5 14 5v15l-14 5-14-5z" fill={C.peach} />
      <path d="M6 15l14 5 14-5M20 20v15" />
      <path d="M13 12.5l14 5v6" stroke={C.red} strokeWidth="2.2" />
      <path d="M24 6c-2-3-6-2-4 2 1 1.6 3 2 4 2 1 0 3-.4 4-2 2-4-2-5-4-2z" fill={C.butter} strokeWidth="1.5" />
      <circle cx="12" cy="26" r="1.2" fill={INK} stroke="none" />
      <path d="M10 22.5l4 1.4" strokeWidth="1.3" opacity=".55" />
    </>
  ),
  // Quiz builder: dolgozatlap pipákkal, ceruzával és csillaggal
  quiz: (
    <>
      <rect x="5" y="6" width="22" height="29" rx="3" fill={C.paper} />
      <path d="M9 13l1.8 1.8L14 11.5M9 20l1.8 1.8L14 18.5" stroke={C.green} strokeWidth="2" />
      <path d="M17 13.4h6M17 20.4h5" strokeWidth="1.3" opacity=".55" />
      <path d="M9.6 26.4l3 3M12.6 26.4l-3 3" stroke={C.red} strokeWidth="1.8" />
      <path d="M17 28h4" strokeWidth="1.3" opacity=".55" />
      <path d="M31.5 13.5l3 3-10.5 10.5-4.2 1.2 1.2-4.2z" fill={C.butter} />
      <path d="M29.4 15.6l3 3" />
      <path d="M33 4.2l.9 2 2.1.3-1.5 1.5.4 2.1-1.9-1-1.9 1 .4-2.1-1.5-1.5 2.1-.3z" fill={C.gold} strokeWidth="1.2" />
    </>
  ),
  // Word search: betűrács nagyítóval
  search: (
    <>
      <rect x="4" y="5" width="24" height="24" rx="3" fill={C.paper} />
      <path d="M4 13h24M4 21h24M12 5v24M20 5v24" strokeWidth="1" opacity=".35" />
      <rect x="5.5" y="14.5" width="21" height="5" rx="2.5" fill={C.butter} strokeWidth="1.3" />
      <circle cx="26" cy="25" r="6.5" fill="#E7F0FA" />
      <path d="M30.8 29.8l4.4 4.4" strokeWidth="3" />
    </>
  ),
  // Act it out: két színházi maszk (vidám és szomorú)
  act: (
    <>
      <path d="M17 8.5C21.5 6 27 6 32 7.5C34 14 33 22 28.5 26C25.5 28.6 21.6 28 19.4 25C16.6 21 16 14 17 8.5Z" fill="#D9CBE6" />
      <path d="M21.6 14.4q1.6-1 3 .2M27.4 13.6q1.6-.6 2.8.8" strokeWidth="1.3" />
      <path d="M22.6 22.2q3.2-2.4 6.2-.4" strokeWidth="1.4" />
      <path d="M5.6 12.5C10.5 10 16 10 21 12C22.6 19 21 27 16.4 30.6C13.2 33 9.4 32 7.4 28.8C5 24.6 4.6 18 5.6 12.5Z" fill="#FBE7A1" />
      <path d="M9.4 18.2q1.5 1.2 3 0M15.4 18.6q1.5 1.2 3 0" strokeWidth="1.3" />
      <path d="M10.6 24q3 3 6.2 .2" strokeWidth="1.4" />
      <circle cx="9" cy="22" r="1.1" fill="#F2C4C0" stroke="none" />
      <circle cx="18.6" cy="22.4" r="1.1" fill="#F2C4C0" stroke="none" />
      <path d="M21 12c2 2.8 3.6 4.4 6.6 5.6M7 30.8c-1 2.6-1.2 4.4-.4 6" stroke="#D9675F" strokeWidth="1.5" />
    </>
  ),
  seat: (
    <>
      <path d="M11 6h16a2 2 0 0 1 2 2v12H9V8a2 2 0 0 1 2-2z" fill={C.sky} />
      <path d="M7 20h26v5H7z" fill={C.blue} />
      <path d="M10 25l-2 10M30 25l2 10M14 25v6M26 25v6" />
      <path d="M33 5l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.3-2.4 1.3.5-2.6-1.9-1.8 2.6-.4z" fill={C.gold} strokeWidth="1" />
    </>
  ),
  hwpass: (
    <>
      <path d="M8 6h18l6 6v22H8z" fill={C.paper} />
      <path d="M26 6v6h6" />
      <path d="M12 17h12M12 21.5h9" strokeWidth="1.3" opacity=".5" />
      <circle cx="26" cy="28" r="7" fill={C.sage} />
      <path d="M22.8 28.2l2.2 2.2 4-4.4" strokeWidth="1.7" />
    </>
  ),
}


export function Art({ name, className = 'cr-art', title, ...rest }) {
  const g = ART[name]
  if (!g) return null
  return (
    <svg {...rest} className={className} viewBox="0 0 40 40" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" role={title ? 'img' : undefined} aria-hidden={title ? undefined : 'true'} aria-label={title}>
      {g}
    </svg>
  )
}

export function fileArt(mime = '') {
  return mime.includes('pdf') ? 'pdf' : /word|opendocument\.text/.test(mime) ? 'doc' : /presentation|powerpoint/.test(mime) ? 'slides' : /sheet|excel/.test(mime) ? 'sheet' : 'file'
}
// Egy óralépés illusztrációja: a fix lépés szerepe, különben az első címke
const STEP_ART = { attendance: 'attendance', warmer: 'warmup', hwreview: 'hw_done', homework: 'homework', extra: 'extra_hw', reflection: 'reflection', reading: 'reading', listening: 'listening', speaking: 'speaking', writing: 'writing', grammar: 'grammar', vocabulary: 'vocabulary', pronunciation: 'pronunciation' }
export function stepArt(it) {
  if (it.role && STEP_ART[it.role]) return STEP_ART[it.role]
  if (it.auto === 'hwreview') return 'hw_done'
  const t = (it.tags || []).find((x) => STEP_ART[x])
  return t ? STEP_ART[t] : 'directions'
}
