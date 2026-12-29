// A tankönyv (Life Vision Pre-Intermediate) unitjainak tartalma a tanmenet alapján – szerveroldalon,
// hogy ne kerüljön a nyilvános kódba. A csoport Units beállításában megadott név („Unit 4 …”) számához tartozik.
// materials: kapcsolódó anyagok; a teacher: true jelűek csak a tanári oldalon látszanak.
import { BOOK_DATA, IRREGULAR, PHONEMIC, MINIMAL_PAIRS, WRITING_CHALLENGES, WRITING_RUBRIC, EXTRA_BANK } from './bookdata.mjs'
import { VIDEO_TASKS } from './videotasks.mjs'
import { LINKER_HU } from './linkershu.mjs'
import { B1B2_WORDS } from './b1b2words.mjs'
import { WORD_IPA } from './wordipa.mjs'

const S = (code, skill, title) => ({ code, skill, title })

export const BOOK = 'Life Vision Pre-Intermediate'

// a saját tanmenet (2–8. unit) leckecímei; a hiányzó leckéket és a fókuszt a könyv tartalomjegyzéke (BOOK_DATA) adja
const OWN = {
  2: {
    title: 'Home sweet home',
    sections: [
      S('2.7', 'Reading', 'Skimming a story · Past Simple and Past Continuous · sequencing words'),
      S('2.8', 'Speaking', 'Polite requests (Can you…? / Would you mind…?)'),
      S('2.9', 'Writing', 'A forum post'),
      S('2.10', 'Review', 'Revision'),
      S('2.11', 'Exam skills', 'Use of English · listening'),
    ],
    test: ['Past Simple and Past Continuous', 'Housework, traditional homes', 'Phrasal verbs'],
    materials: [
      { title: 'Documentary – Homes on wheels', kind: 'video' },
      { title: 'Unit Test 2', url: 'https://claude.ai/artifact/2qo6EgzxGKm4abvdiopdrG', kind: 'test', teacher: true },
    ],
  },
  3: {
    title: 'Staying healthy',
    sections: [
      S('3.1', 'Vocabulary', 'Food and healthy living'),
      S('3.2', 'Grammar', 'Quantifiers: much, many, a lot of, a few, a little, too much / too many'),
      S('3.3', 'Listening', 'Facts and opinions'),
      S('3.4', 'Global skills', 'Building healthy habits'),
      S('3.5', 'Vocabulary', 'Sport and fitness'),
      S('3.6', 'Grammar', 'Obligation: have to, don\u2019t have to, need to, needn\u2019t, must, mustn\u2019t'),
      S('3.7', 'Reading', 'The benefits of walking · compound nouns'),
      S('3.8', 'Speaking', 'Giving and responding to advice'),
      S('3.9', 'Writing', 'An opinion blog post'),
      S('3.10', 'Review', 'Revision'),
      S('3.11', 'Exam skills', 'Exam task types'),
    ],
    test: ['Quantifiers', 'Modals of obligation', 'Food, sport'],
    materials: [
      { title: 'Vision 360° – Presenting a sport (podcast in pairs)', kind: 'project' },
      { title: 'Noughts and crosses – Unit 3', url: 'https://claude.ai/artifact/JguEG9T4vGLDjJcJEauAfm', kind: 'game', teacher: true },
    ],
  },
  4: {
    title: 'The world around us',
    sections: [
      S('4.1', 'Vocabulary', 'Weather'),
      S('4.2', 'Grammar', 'Comparatives, (not) as … as · the schwa sound'),
      S('4.3', 'Reading', 'Getting water in dry places · predicting'),
      S('4.4', 'Global skills', 'Solving problems in five steps'),
      S('4.5', 'Vocabulary', 'Natural disasters'),
      S('4.6', 'Grammar', 'Superlatives, too and enough'),
      S('4.7', 'Listening', 'A podcast about an exhibition · key words'),
      S('4.8', 'Speaking', 'Good and bad news, reacting · sentence stress'),
      S('4.9', 'Writing', 'Replying to an online post · pronouns'),
      S('4.10', 'Review', 'Revision'),
      S('4.11', 'Exam skills', 'Use of English · listening (true / false / not given)'),
    ],
    test: ['Comparatives, superlatives, too / enough', 'Weather, natural disasters'],
    materials: [
      { title: 'Noughts and crosses – Unit 4', url: 'https://claude.ai/artifact/GiG1ECUQwV37T877qjAQ5M', kind: 'game' },
      { title: 'Documentary – Storm chasers', kind: 'video' },
      { title: 'Communication worksheet 4 – guess the natural disaster', kind: 'worksheet' },
      { title: 'Lesson plan – 4.1 Weather (double lesson)', url: 'https://claude.ai/artifact/VmTUpdrkEmBWygaLjSdZde', kind: 'plan', teacher: true },
    ],
  },
  5: {
    title: 'Time for school',
    sections: [
      S('5.1', 'Vocabulary', 'School, a school day'),
      S('5.2', 'Grammar', 'Will, be going to, Present Continuous for the future'),
      S('5.3', 'Listening', 'Note-taking, matching'),
      S('5.4', 'Global skills', 'Learning on your own'),
      S('5.5', 'Vocabulary', 'After-school activities'),
      S('5.6', 'Grammar', 'Zero and first conditional'),
      S('5.7', 'Reading', 'Learning styles · guessing unknown words'),
      S('5.8', 'Speaking', 'Making and responding to suggestions'),
      S('5.9', 'Writing', 'A for-and-against blog post · contrast linkers'),
      S('5.10', 'Review', 'Revision'),
      S('5.11', 'Exam skills', 'Exam task types · comparing pictures'),
    ],
    test: ['Future forms', 'Zero and first conditional', 'School, after-school activities'],
    materials: [{ title: 'Vision 360° – A community garden', kind: 'project' }],
  },
  6: {
    title: 'Living your own life',
    sections: [
      S('6.1', 'Vocabulary', 'Life goals, growing up'),
      S('6.2', 'Grammar', 'Present Perfect · stress in two-syllable words'),
      S('6.3', 'Reading', 'Jigsaw reading'),
      S('6.4', 'Global skills', 'Cultural differences'),
      S('6.5', 'Vocabulary', 'Family, stages of life'),
      S('6.6', 'Grammar', 'Present Perfect and Past Simple'),
      S('6.7', 'Listening', 'Getting the gist · multiple choice'),
      S('6.8', 'Speaking', 'Describing a photo, childhood memories'),
      S('6.9', 'Writing', 'An informal email with news'),
      S('6.10', 'Review', 'Revision'),
      S('6.11', 'Exam skills', 'Use of English (word formation) · listening'),
    ],
    test: ['Present Perfect', 'Present Perfect and Past Simple', 'Stages of life, family'],
    materials: [{ title: 'Documentary – Welcome refugees', kind: 'video' }, { title: 'Audiobook project – story writing', kind: 'project' }],
  },
  7: {
    title: 'Out of this world',
    sections: [
      S('7.1', 'Vocabulary', 'Space exploration'),
      S('7.2', 'Grammar', 'Second conditional, unless'),
      S('7.3', 'Listening', 'An interview · telling speakers apart'),
      S('7.4', 'Global skills', 'Being a good team player'),
      S('7.5', 'Vocabulary', 'Inventors and inventions, describing objects'),
      S('7.6', 'Grammar', 'Present and Past Simple Passive'),
      S('7.7', 'Reading', 'Scientists\u2019 lives · paraphrasing'),
      S('7.8', 'Speaking', 'Giving and asking for instructions'),
      S('7.9', 'Writing', 'A report recommending a TV show or website'),
      S('7.10', 'Review', 'Revision'),
      S('7.11', 'Exam skills', 'Exam task types'),
    ],
    test: ['Second conditional, unless', 'The passive', 'Space, inventions'],
    materials: [{ title: 'Vision 360° – Presenting a planet', kind: 'project' }],
  },
  8: {
    title: 'Making money',
    sections: [
      S('8.1', 'Vocabulary', 'Earning money, part-time jobs'),
      S('8.2', 'Grammar', 'Past Perfect'),
      S('8.3', 'Listening', 'Work in the past · using visual information'),
      S('8.4', 'Global skills', 'Your strengths'),
      S('8.5', 'Vocabulary', 'Phrasal verbs (putting things off)'),
      S('8.6', 'Grammar', 'Reported speech'),
      S('8.7', 'Reading', 'Unusual jobs · the writer\u2019s purpose'),
      S('8.8', 'Speaking', 'Comparing photos, paraphrasing, fillers'),
      S('8.9', 'Writing', 'A job application email · style'),
      S('8.10', 'Review', 'Revision'),
      S('8.11', 'Exam skills', 'Exam task types'),
    ],
    test: ['Past Perfect', 'Reported speech', 'Jobs, phrasal verbs'],
    materials: [{ title: 'Documentary – Ant Man', kind: 'video' }],
  },
}

// unitonként a teljes leckesor: a könyv sorrendje, a saját tanmenet címeivel (ha van), és a nyelvtani / szókincs fókusszal
export const CURRICULUM = Object.fromEntries(Object.entries(BOOK_DATA).map(([n, b]) => {
  const own = OWN[n] || { title: b.title, sections: [], test: [], materials: [] }
  const mine = new Map(own.sections.map((x) => [x.code, x]))
  const sections = b.toc.map((t) => ({ ...(mine.get(t.code) || S(t.code, t.skill, t.title)), ...(t.focus ? { focus: t.focus } : {}) }))
  for (const x of own.sections) if (!b.toc.some((t) => t.code === x.code)) sections.push(x)
  return [n, { ...own, sections }]
}))

// a tanári felkészüléshez: minden unit leckéi, szavai, nyelvtani mondatpárjai és Jeopardy-válaszai (kereséshez)
export const irregularVerbs = () => IRREGULAR
export function prepData() {
  return Object.entries(BOOK_DATA).map(([n, b]) => ({ n: Number(n), title: b.title, toc: b.toc, words: b.words.map((w) => (WORD_IPA[w.w] ? { ...w, ipa: `/${WORD_IPA[w.w]}/` } : w)), grammar: b.grammar, jeopardy: b.jeopardy, notes: b.notes || [], ext: B1B2_WORDS[n] || [] }))
}

// a mini osztályjátékok adatai egy unithoz: szólista, Jeopardy-kérdések, beszédtémák, nyelvtani mondatpárok
export function gameData(n) {
  const b = BOOK_DATA[n]
  return b ? { n: Number(n), title: b.title, words: b.words, ext: B1B2_WORDS[n] || [], jeopardy: b.jeopardy, topics: b.topics, grammar: b.grammar, texts: b.texts || [], toc: b.toc, irregular: IRREGULAR, phonemic: PHONEMIC, pairs: MINIMAL_PAIRS, writing: WRITING_CHALLENGES, rubric: WRITING_RUBRIC, linkerHu: LINKER_HU, extraBank: [...EXTRA_BANK.filter((x) => x.unit === Number(n)), ...videoExtras(Number(n))] } : null
}

// a unit neve alapján („Unit 4 – …”, „U4”, „4”) a tartalma; teacher: a tanári anyagok is
export function unitInfo(name, { teacher = false } = {}) {
  const n = Number(String(name || '').match(/(?:unit|u)?\s*(\d{1,2})/i)?.[1])
  const c = CURRICULUM[n]
  if (!c) return null
  return { n, book: BOOK, title: c.title, sections: c.sections, test: c.test, materials: c.materials.filter((m) => teacher || !m.teacher).map(({ teacher: t, ...m }) => (teacher ? { ...m, ...(t ? { teacher: true } : {}) } : m)) }
}

// a videófeladatok otthoni extra feladata is a szorgalmi-bankba kerül (listening, M méret)
function videoExtras(n) {
  return VIDEO_TASKS.filter((v) => v.unit === n && v.extra).map((v) => ({ unit: n, skill: 'listening', title: `Video: ${v.title}`, task: `Watch “${v.title}” (${v.by}): ${v.link}\n${v.extra}`, hand: 'Teams', type: 'video', size: 'M', gain: 1 }))
}
