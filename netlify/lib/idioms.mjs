// Idiom of the day – a kártyabank (a 24_idiom_of_the_day.tsv oszlopai szerint). Csak tanári belépéssel érhető el.
// A képek: /idioms/<id>.svg (előre megrajzolt, animált SVG-k a public/idioms mappában).
// A három „sample” kártya csak a stílus jóváhagyásához kell; a végleges tartalom a TSV-ből jön.
export const IDIOMS = [
  {
    id: 'elephant-in-the-room', unit: 5, week: 1, expression: 'the elephant in the room', level: 'C1',
    meaning: 'a big problem that everybody knows about but nobody wants to talk about',
    example: 'Nobody mentioned the test results – they were the elephant in the room.',
    hu: 'kínos téma, amiről mindenki hallgat', literal: false,
    scene: 'A huge, friendly elephant stands in a living room; the mascot looks away and whistles.',
    animation: 'the elephant’s ear flaps, a sweat drop falls, a music note floats up',
    cast: 'mascot', sample: true,
  },
  {
    id: 'break-the-ice', unit: 5, week: 2, expression: 'break the ice', level: 'B2',
    meaning: 'to say or do something that helps people relax and start talking',
    example: 'Our teacher told a joke to break the ice on the first day.',
    hu: 'megtöri a jeget', literal: true,
    scene: 'The mascot taps a block of ice with a little hammer; a speech bubble saying “Hi!” is frozen inside.',
    animation: 'the hammer taps, a crack grows, ice chips fly',
    cast: 'mascot', sample: true,
  },
  {
    id: 'bite-off-more-than-you-can-chew', unit: 5, week: 3, expression: 'bite off more than you can chew', level: 'C1',
    meaning: 'to try to do more than you are able to do',
    example: 'I joined three clubs and the school play – I bit off more than I could chew.',
    hu: 'többet vállal, mint amennyit elbír', literal: false,
    scene: 'The mascot holds a sandwich bigger than itself, cheeks full.',
    animation: 'the mascot chews, crumbs fall, a sweat drop falls',
    cast: 'mascot', sample: true,
  },
]
