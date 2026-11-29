// Holdnaptár – számított adatok, Budapest (Europe/Budapest, CET/CEST) szerint.
// A fő holdfázisok (újhold, első negyed, telihold, utolsó negyed) időpontja
// Jean Meeus: Astronomical Algorithms, 49. fejezet szerint (pontosság ~1 perc;
// a kis bolygóperturbációs tagok elhagyva). Külső forrás nem kell hozzá.

const TZ = 'Europe/Budapest'
const DEG = Math.PI / 180
const DELTA_T_DAYS = 69 / 86400 // TT – UT ≈ 69 s (2026–27)
const sin = (d) => Math.sin(d * DEG)
const cos = (d) => Math.cos(d * DEG)

// k: holdhónap-sorszám (2000. jan. 6. újholdja = 0); q: 0 újhold, .25 első negyed, .5 telihold, .75 utolsó negyed
function phaseJDE(k) {
  const q = ((k % 1) + 1) % 1
  const T = k / 1236.85
  const T2 = T * T, T3 = T2 * T, T4 = T3 * T
  let jde = 2451550.09766 + 29.530588861 * k + 0.00015437 * T2 - 0.00000015 * T3 + 0.00000000073 * T4
  const E = 1 - 0.002516 * T - 0.0000074 * T2
  const M = 2.5534 + 29.1053567 * k - 0.0000014 * T2 - 0.00000011 * T3
  const Mp = 201.5643 + 385.81693528 * k + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4
  const F = 160.7108 + 390.67050284 * k - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4
  const O = 124.7746 - 1.56375588 * k + 0.0020672 * T2 + 0.00000215 * T3

  if (q < 0.01 || Math.abs(q - 0.5) < 0.01) {
    const full = Math.abs(q - 0.5) < 0.01
    jde +=
      (full ? -0.40614 : -0.4072) * sin(Mp) +
      (full ? 0.17302 : 0.17241) * E * sin(M) +
      (full ? 0.01614 : 0.01608) * sin(2 * Mp) +
      (full ? 0.01043 : 0.01039) * sin(2 * F) +
      (full ? 0.00734 : 0.00739) * E * sin(Mp - M) -
      (full ? 0.00515 : 0.00514) * E * sin(Mp + M) +
      (full ? 0.00209 : 0.00208) * E * E * sin(2 * M) -
      0.00111 * sin(Mp - 2 * F) - 0.00057 * sin(Mp + 2 * F) +
      0.00056 * E * sin(2 * Mp + M) - 0.00042 * sin(3 * Mp) +
      0.00042 * E * sin(M + 2 * F) + 0.00038 * E * sin(M - 2 * F) -
      0.00024 * E * sin(2 * Mp - M) - 0.00017 * sin(O) -
      0.00007 * sin(Mp + 2 * M) + 0.00004 * sin(2 * Mp - 2 * F) +
      0.00004 * sin(3 * M) + 0.00003 * sin(Mp + M - 2 * F) +
      0.00003 * sin(2 * Mp + 2 * F) - 0.00003 * sin(Mp + M + 2 * F) +
      0.00003 * sin(Mp - M + 2 * F) - 0.00002 * sin(Mp - M - 2 * F) -
      0.00002 * sin(3 * Mp + M) + 0.00002 * sin(4 * Mp)
  } else {
    jde +=
      -0.62801 * sin(Mp) + 0.17172 * E * sin(M) - 0.01183 * E * sin(Mp + M) +
      0.00862 * sin(2 * Mp) + 0.00804 * sin(2 * F) + 0.00454 * E * sin(Mp - M) +
      0.00204 * E * E * sin(2 * M) - 0.0018 * sin(Mp - 2 * F) - 0.0007 * sin(Mp + 2 * F) -
      0.0004 * sin(3 * Mp) - 0.00034 * E * sin(2 * Mp - M) + 0.00032 * E * sin(M + 2 * F) +
      0.00032 * E * sin(M - 2 * F) - 0.00028 * E * E * sin(Mp + 2 * M) +
      0.00027 * E * sin(2 * Mp + M) - 0.00017 * sin(O) - 0.00005 * sin(Mp - M - 2 * F) +
      0.00004 * sin(2 * Mp + 2 * F) - 0.00004 * sin(Mp + M + 2 * F) + 0.00004 * sin(Mp - 2 * M) +
      0.00003 * sin(Mp + M - 2 * F) + 0.00003 * sin(3 * M) + 0.00002 * sin(2 * Mp - 2 * F) +
      0.00002 * sin(Mp - M + 2 * F) - 0.00002 * sin(3 * Mp + M)
    const W = 0.00306 - 0.00038 * E * cos(M) + 0.00026 * cos(Mp) - 0.00002 * cos(Mp - M) + 0.00002 * cos(Mp + M) + 0.00002 * cos(2 * F)
    jde += q < 0.5 ? W : -W
  }
  return jde
}

const jdToDate = (jd) => new Date((jd - DELTA_T_DAYS - 2440587.5) * 86400000)

// Budapesti naptári dátum (év, hónap 0–11, nap)
const partsFmt = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric' })
export function budapestYMD(date) {
  const p = Object.fromEntries(partsFmt.formatToParts(date).map((x) => [x.type, x.value]))
  return { y: Number(p.year), m: Number(p.month) - 1, d: Number(p.day) }
}

export const PHASES = ['new', 'first', 'full', 'last']

// A hónap fő holdfázisai budapesti idő szerint: [{ type, date, day }]
export function monthPhases(y, m) {
  const k0 = Math.floor((y + (m + 0.5) / 12 - 2000) * 12.3685) - 2
  const out = []
  for (let k = k0; k < k0 + 5; k++) {
    PHASES.forEach((type, i) => {
      const date = jdToDate(phaseJDE(k + i / 4))
      const b = budapestYMD(date)
      if (b.y === y && b.m === m) out.push({ type, date, day: b.d })
    })
  }
  return out.sort((a, b) => a.date - b.date)
}

// A Hold fázisa egy adott pillanatban (0 = újhold, 0.5 = telihold) és megvilágítottsága
export function phaseAt(date) {
  const t = date.getTime()
  const kGuess = Math.floor((t / 86400000 + 2440587.5 - 2451550.09766) / 29.530588861)
  let prev = null, next = null
  for (let k = kGuess - 1; k <= kGuess + 2; k++) {
    const nm = jdToDate(phaseJDE(k)).getTime()
    if (nm <= t) prev = nm
    else if (next === null) next = nm
  }
  const phase = (t - prev) / (next - prev)
  return { phase, illumination: (1 - Math.cos(2 * Math.PI * phase)) / 2 }
}

// Napi adat a naptárrácshoz: budapesti dél (11:00 UTC télen / 10:00 UTC nyáron ≈ elég pontos)
export function dayPhase(y, m, d) {
  return phaseAt(new Date(Date.UTC(y, m, d, 11)))
}

const timeFmt = {}
export function formatPhaseTime(date, lang) {
  const key = lang === 'en' ? 'en-GB' : 'hu-HU'
  timeFmt[key] ||= new Intl.DateTimeFormat(key, { timeZone: TZ, month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  return timeFmt[key].format(date)
}
