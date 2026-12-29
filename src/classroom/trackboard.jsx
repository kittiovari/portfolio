import { useMemo } from 'react'
import { trackOf, trackOpts } from './track.js'
import './track.css'

/*
  A pálya közös elemei (állomások, városbélyegek, érmek) – a sávos táblához (tracklanes) és a diákoldalhoz.
    metro (9B): a csoport vonala (Central line, 15 megálló), minden célba érés egy városbélyeg az útlevélben
    run   (9D): mindenkinek saját sáv a 15 km-es pályán, minden célba érés egy érem az éremfalon
  Az avatar a megszerzett lépéseknél áll (fél lépésnél két megálló / jel között).
*/

// a csoport vonala: a Central line valódi megállói, nyugatról kelet felé (16 = indulás + 15)
// a Central line West Acton → Epping: STEPS + 1 állomás (lépésenként egy megálló)
export const STATIONS = ['West Acton', 'North Acton', 'East Acton', 'White City', "Shepherd's Bush", 'Holland Park', 'Notting Hill Gate', 'Queensway',
  'Lancaster Gate', 'Marble Arch', 'Bond Street', 'Oxford Circus', 'Tottenham Court Road', 'Holborn', 'Chancery Lane', "St Paul's", 'Bank',
  'Liverpool Street', 'Bethnal Green', 'Mile End', 'Stratford', 'Leyton', 'Leytonstone', 'Snaresbrook', 'South Woodford', 'Woodford',
  'Buckhurst Hill', 'Loughton', 'Debden', 'Theydon Bois', 'Epping']
// a városbélyegek sorrendje (futamonként egy): angol nyelvű városok metróival
export const CITIES = [
  { city: 'London', line: 'Central line', ink: '#C8372D' }, { city: 'Glasgow', line: 'Subway', ink: '#E0782F' },
  { city: 'New York', line: 'Subway', ink: '#2E5C8A' }, { city: 'Toronto', line: 'Line 1', ink: '#B58A12' },
  { city: 'Boston', line: 'Red Line', ink: '#B4443B' }, { city: 'Chicago', line: 'The L', ink: '#3E7CB1' },
  { city: 'Washington', line: 'Metro', ink: '#5B6B2E' }, { city: 'San Francisco', line: 'BART', ink: '#2F7F7A' },
  { city: 'Vancouver', line: 'SkyTrain', ink: '#3F5DA8' }, { city: 'Sydney', line: 'Metro', ink: '#1F7A64' },
  { city: 'Dublin', line: 'Luas', ink: '#7A3E9E' }, { city: 'Edinburgh', line: 'Trams', ink: '#8A2E4E' },
]
// a versenyek sorrendje (futamonként egy) és az érmeik
export const RACES = [
  { name: 'Park Run', fill: '#C98A4B', r1: '#3F7D4E', r2: '#9DB8E0' }, { name: 'City 15K', fill: '#B8C4CC', r1: '#B4443B', r2: '#FBF6EC' },
  { name: 'Cross Country', fill: '#E0B33A', r1: '#7FA88A', r2: '#241422' }, { name: 'Half Marathon', fill: '#8FD1C2', r1: '#2E5C8A', r2: '#E0B33A' },
  { name: 'Relay', fill: '#F2A7B6', r1: '#6B5A69', r2: '#FBF6EC' }, { name: 'Marathon', fill: '#E0B33A', r1: '#B4443B', r2: '#2E5C8A' },
  { name: 'Trail Run', fill: '#7FA88A', r1: '#C98A4B', r2: '#FBF6EC' }, { name: 'Mountain Race', fill: '#9DB8E0', r1: '#241422', r2: '#E8936B' },
  { name: 'Ultra', fill: '#C4A6E0', r1: '#E0B33A', r2: '#241422' }, { name: 'Champions Cup', fill: '#E0B33A', r1: '#3F7D4E', r2: '#E0B33A' },
]
export const cityOf = (run) => CITIES[(run - 1) % CITIES.length]
export const raceOf = (run) => RACES[(run - 1) % RACES.length]



export function useTrack(doc) {
  return useMemo(() => trackOf(doc?.events || [], trackOpts(doc)), [doc])
}


export function CardIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 20 26" aria-hidden="true"><rect x="2" y="2" width="16" height="22" rx="2.5" fill="#E0B33A" stroke="#241422" strokeWidth="2" /></svg>
  )
}

export function MedalIcon({ race, className = '', no }) {
  return (
    <svg className={className} viewBox="0 0 60 84" aria-hidden="true">
      <path d="M16 2h12l8 36H24z" fill={race.r1} stroke="#241422" strokeWidth="2" strokeLinejoin="round" />
      <path d="M44 2H32l-8 36h12z" fill={race.r2} stroke="#241422" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="30" cy="58" r="21" fill={race.fill} stroke="#241422" strokeWidth="3" />
      {no != null && <text x="30" y="65" textAnchor="middle" fontSize="19" fontWeight="800" fill="#241422">{no}</text>}
    </svg>
  )
}

export function Stamp({ city, small = false, date }) {
  return (
    <span className={`cr-stamp ${small ? 'is-small' : ''}`} style={{ '--ink': city.ink }}>
      <span className="cr-stamp__in">
        <b>{city.city}</b>
        {!small && <small>{city.line}</small>}
        <strong>5</strong>
        {!small && date && <small>{date}</small>}
      </span>
    </span>
  )
}
