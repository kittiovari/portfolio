// A hóráskönyv kalendáriuma: szeptember–január (2026/27. I. félév).
// Hagyományos, nyilvános tudás (régi magyar hónapnevek, csillagjegyek, a hónap
// munkája a Berry herceg hóráskönyve alapján, piros betűs és népszokásos napok),
// ezért van a kódban; a saját gyűjtemény elemei a titkosított tárhelyen vannak.

export const MONTH_IDS = ['sep', 'oct', 'nov', 'dec', 'jan']
export const MONTH_YEAR = { sep: 2026, oct: 2026, nov: 2026, dec: 2026, jan: 2027 }
const JS_MONTH = { sep: 8, oct: 9, nov: 10, dec: 11, jan: 0 }

// Az aktuális hónap (ha a félévbe esik), különben null
export function currentMonth(now = new Date()) {
  return MONTH_IDS.find((m) => JS_MONTH[m] === now.getMonth() && MONTH_YEAR[m] === now.getFullYear()) || null
}

export const CALENDARIUM = {
  hu: {
    sep: {
      name: 'Szeptember',
      oldName: 'Szent Mihály hava',
      zodiac: 'Szűz · Mérleg (szept. 23-tól)',
      labor: 'Szüret',
      laborNote: 'A Berry-hóráskönyvben szüretelők a saumuri vár alatt.',
      myth: 'Perszephoné leszállása az alvilágba – az őszi napéjegyenlőség.',
      feasts: [
        { d: '8.', n: 'Kisboldogasszony', note: 'Mária születése; a fecskék útra kelnek.' },
        { d: '23.', n: 'Őszi napéjegyenlőség', note: 'A nappal és az éjszaka egyforma hosszú.' },
        { d: '29.', n: 'Szent Mihály napja', red: true, note: 'A pásztorok behajtják a nyájat; a gazdasági év fordulója.' },
      ],
    },
    oct: {
      name: 'Október',
      oldName: 'Mindszent hava',
      zodiac: 'Mérleg · Skorpió (okt. 23-tól)',
      labor: 'Vetés',
      laborNote: 'A Berry-hóráskönyvben boronálás és vetés, háttérben a Louvre.',
      myth: 'Dionüszosz, a szőlő és a mámor istene – szüreti mulatság.',
      feasts: [
        { d: '6.', n: 'Az aradi vértanúk emléknapja', note: 'Nemzeti gyásznap.' },
        { d: '20.', n: 'Vendel napja', note: 'A pásztorok és a jószág védőszentje.' },
        { d: '23.', n: 'Nemzeti ünnep', red: true, note: 'Az 1956-os forradalom emléknapja.' },
        { d: '28.', n: 'Simon–Júdás napja', note: 'A néphit szerint ekkor kezdődik a tél.' },
      ],
    },
    nov: {
      name: 'November',
      oldName: 'Szent András hava',
      zodiac: 'Skorpió · Nyilas (nov. 22-től)',
      labor: 'Makkoltatás',
      laborNote: 'A Berry-hóráskönyvben a kanász makkot ver le a disznóknak a tölgyesben.',
      myth: 'Orpheusz és Eurüdiké – leszállás a holtak közé, visszanézés.',
      feasts: [
        { d: '1.', n: 'Mindenszentek', red: true, note: 'Gyertyagyújtás a sírokon.' },
        { d: '2.', n: 'Halottak napja', note: 'Az elhunytak emléke.' },
        { d: '11.', n: 'Márton napja', note: 'Márton-napi lúd, újbor; lámpás felvonulás.' },
        { d: '25.', n: 'Katalin napja', note: 'Időjárás-jóslás: ha Katalin kopog, karácsony locsog.' },
        { d: '29.', n: 'Advent első vasárnapja', red: true, note: 'Az első gyertya meggyújtása.' },
        { d: '30.', n: 'András napja', note: 'Leányok párjóslása (andrásolás).' },
      ],
    },
    dec: {
      name: 'December',
      oldName: 'Karácsony hava',
      zodiac: 'Nyilas · Bak (dec. 22-től)',
      labor: 'Vadászat',
      laborNote: 'A Berry-hóráskönyvben vaddisznóhajtás a vincennes-i vár előtt.',
      myth: 'A Nap újjászületése a leghosszabb éjszakán – a téli napforduló.',
      feasts: [
        { d: '6.', n: 'Miklós napja', note: 'Ajándékhozás a kitett csizmába.' },
        { d: '13.', n: 'Luca napja', note: 'Luca széke, búzaültetés, a fény visszatérésének várása.' },
        { d: '21.', n: 'Téli napforduló', note: 'A leghosszabb éjszaka.' },
        { d: '24.', n: 'Szenteste', note: 'Ádám és Éva napja; betlehemezés.' },
        { d: '25–26.', n: 'Karácsony', red: true, note: 'Jézus születése.' },
        { d: '28.', n: 'Aprószentek', note: 'Termékenységvarázsló vesszőzés.' },
      ],
    },
    jan: {
      name: 'Január',
      oldName: 'Boldogasszony hava',
      zodiac: 'Bak · Vízöntő (jan. 20-tól)',
      labor: 'Lakoma',
      laborNote: 'A Berry-hóráskönyvben a herceg újévi lakomája, ajándékozással.',
      myth: 'Janus, a kétarcú kapuisten: egyszerre néz vissza és előre.',
      feasts: [
        { d: '1.', n: 'Újév', red: true, note: 'Újévi szerencsevarázslás, jókívánság.' },
        { d: '6.', n: 'Vízkereszt', note: 'Házszentelés; a farsang kezdete.' },
        { d: '22.', n: 'Vince napja', note: 'Borjóslás: „Ha megcsordul Vince, tele lesz a pince.”' },
        { d: '25.', n: 'Pál fordulása', note: 'Fordul az idő: a tél fele elmúlt.' },
      ],
    },
  },
  en: {
    sep: {
      name: 'September',
      oldName: 'Month of Saint Michael',
      zodiac: 'Virgo · Libra (from 23 Sep)',
      labor: 'Grape harvest',
      laborNote: 'In the Très Riches Heures: harvesters below the castle of Saumur.',
      myth: 'Persephone descends to the underworld – the autumn equinox.',
      feasts: [
        { d: '8', n: 'Nativity of Mary', note: 'The swallows set off.' },
        { d: '23', n: 'Autumn equinox', note: 'Day and night of equal length.' },
        { d: '29', n: 'Michaelmas', red: true, note: 'Shepherds bring the flocks home; the turn of the farming year.' },
      ],
    },
    oct: {
      name: 'October',
      oldName: 'Month of All Saints',
      zodiac: 'Libra · Scorpio (from 23 Oct)',
      labor: 'Sowing',
      laborNote: 'In the Très Riches Heures: harrowing and sowing before the Louvre.',
      myth: 'Dionysus, god of the vine and ecstasy – the harvest feast.',
      feasts: [
        { d: '6', n: 'Day of the Martyrs of Arad', note: 'National day of mourning.' },
        { d: '20', n: "Saint Wendelin's day", note: 'Patron of shepherds and livestock.' },
        { d: '23', n: 'National holiday', red: true, note: 'Memorial of the 1956 revolution.' },
        { d: '28', n: 'Saints Simon and Jude', note: 'Folk belief: winter begins.' },
      ],
    },
    nov: {
      name: 'November',
      oldName: 'Month of Saint Andrew',
      zodiac: 'Scorpio · Sagittarius (from 22 Nov)',
      labor: 'Acorn feeding',
      laborNote: 'In the Très Riches Heures: a swineherd knocks down acorns for the pigs.',
      myth: 'Orpheus and Eurydice – descent among the dead, the look back.',
      feasts: [
        { d: '1', n: 'All Saints', red: true, note: 'Candles lit on graves.' },
        { d: '2', n: 'All Souls', note: 'Remembering the dead.' },
        { d: '11', n: 'Martinmas', note: 'Goose feast, new wine; lantern walk.' },
        { d: '25', n: "Saint Catherine's day", note: 'Weather lore for Christmas.' },
        { d: '29', n: 'First Sunday of Advent', red: true, note: 'The first candle is lit.' },
        { d: '30', n: "Saint Andrew's day", note: 'Girls’ love divination.' },
      ],
    },
    dec: {
      name: 'December',
      oldName: 'Month of Christmas',
      zodiac: 'Sagittarius · Capricorn (from 22 Dec)',
      labor: 'Hunting',
      laborNote: 'In the Très Riches Heures: a boar hunt before the castle of Vincennes.',
      myth: 'The rebirth of the Sun on the longest night – the winter solstice.',
      feasts: [
        { d: '6', n: "Saint Nicholas' day", note: 'Gifts in the boots left out.' },
        { d: '13', n: "Saint Lucy's day", note: "Lucy's chair, wheat sowing, waiting for the light." },
        { d: '21', n: 'Winter solstice', note: 'The longest night.' },
        { d: '24', n: 'Christmas Eve', note: 'Day of Adam and Eve; nativity plays.' },
        { d: '25–26', n: 'Christmas', red: true, note: 'The birth of Jesus.' },
        { d: '28', n: 'Holy Innocents', note: 'Fertility switching custom.' },
      ],
    },
    jan: {
      name: 'January',
      oldName: 'Month of Our Lady',
      zodiac: 'Capricorn · Aquarius (from 20 Jan)',
      labor: 'Feast',
      laborNote: "In the Très Riches Heures: the duke's New Year feast and gift-giving.",
      myth: 'Janus, two-faced god of doorways: looking back and ahead at once.',
      feasts: [
        { d: '1', n: "New Year's Day", red: true, note: 'Luck charms and good wishes.' },
        { d: '6', n: 'Epiphany', note: 'House blessing; carnival season begins.' },
        { d: '22', n: "Saint Vincent's day", note: 'Wine lore for the coming year.' },
        { d: '25', n: 'Conversion of Saint Paul', note: 'Half of winter has passed.' },
      ],
    },
  },
}

export const TYPE_IDS = ['artwork', 'tradition', 'myth', 'feast', 'own', 'reflection']
