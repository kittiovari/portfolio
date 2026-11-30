// A hóráskönyv évköre: 2026. szeptember – 2027. augusztus (12 hónap).
// A félév (AFMMT, szept.–jan.) hónapjai ki vannak emelve.
//
// A naptár adatai (jeles napok, csillagjegyek) forrásokból: kalendarium-data.js

import { KALENDARIUM } from './kalendarium-data.js'
import { JANKOVICS, JK_NEW_DAYS, JK_DAYS } from './forras-jankovics.js'

export const MONTHS = [
  { id: '2026-09', y: 2026, m: 8, season: 'autumn', semester: true },
  { id: '2026-10', y: 2026, m: 9, season: 'autumn', semester: true },
  { id: '2026-11', y: 2026, m: 10, season: 'autumn', semester: true },
  { id: '2026-12', y: 2026, m: 11, season: 'winter', semester: true },
  { id: '2027-01', y: 2027, m: 0, season: 'winter', semester: true },
  { id: '2027-02', y: 2027, m: 1, season: 'winter' },
  { id: '2027-03', y: 2027, m: 2, season: 'spring' },
  { id: '2027-04', y: 2027, m: 3, season: 'spring' },
  { id: '2027-05', y: 2027, m: 4, season: 'spring' },
  { id: '2027-06', y: 2027, m: 5, season: 'summer' },
  { id: '2027-07', y: 2027, m: 6, season: 'summer' },
  { id: '2027-08', y: 2027, m: 7, season: 'summer' },
]
export const MONTH_IDS = MONTHS.map((x) => x.id)
export const monthById = (id) => MONTHS.find((x) => x.id === id) || null

export const MONTH_NAMES = {
  hu: ['Január', 'Február', 'Március', 'Április', 'Május', 'Június', 'Július', 'Augusztus', 'Szeptember', 'Október', 'November', 'December'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
}
export const WEEKDAYS = {
  hu: ['H', 'K', 'Sze', 'Cs', 'P', 'Szo', 'V'],
  en: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
}

// Az aktuális hónap azonosítója, ha az évkörbe esik
export function currentMonthId(now = new Date()) {
  return MONTHS.find((x) => x.y === now.getFullYear() && x.m === now.getMonth())?.id || null
}

export const KINDS = ['folk', 'religious', 'astro', 'symbol']

// Hónaponkénti naptáradatok – még üresek (forrásból töltjük fel)
export const CALENDAR = Object.fromEntries(MONTH_IDS.map((id) => {
  const base = { oldName: '', intro: '', zodiac: [], days: [], ...(KALENDARIUM[id] || {}) }
  // Jankovics Jelkép-kalendáriumának olyan napjai, amelyek a népi kalendáriumban nem szerepelnek
  const extra = (JK_NEW_DAYS[id] || []).map((d) => {
    JK_DAYS[`${id}|${d.day}|${d.name}`] ||= [{ title: d.title, text: d.text, page: d.page }]
    return { day: d.day, kinds: ['symbol'], name: d.name, source: JANKOVICS }
  })
  return [id, { ...base, days: [...(base.days || []), ...extra] }]
}))

export const TYPE_IDS = ['artwork', 'tradition', 'myth', 'feast', 'own', 'reflection']
