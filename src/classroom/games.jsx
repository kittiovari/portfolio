import { motion } from 'framer-motion'
import { FullScreen } from './ui.jsx'
import { Art } from './art.jsx'
import { tagOf } from './model.js'
import './games.css'

// Osztályjátékok: először a fejlesztett terület (az óratervező címkéi), utána teljes képernyőn a terület játékai.
// tool: melyik eszköz nyílik, mode: a kezdő mód (szójátékok / beszédidő)
export const GAMES = [
  { id: 'jeopardy', label: 'Team game', note: 'Jeopardy with the unit’s questions – the winners get +½', art: 'trophy', tool: 'game', skills: ['vocabulary', 'grammar'] },
  { id: 'correct', label: 'Correct me!', note: 'Right or wrong? Find and fix the mistake', art: 'grammar', tool: 'correct', skills: ['grammar'] },
  { id: 'anagram', label: 'Anagrams', note: 'Unscramble the letters', art: 'creative', tool: 'words', mode: 'anagram', skills: ['vocabulary', 'writing'] },
  { id: 'gap', label: 'Gapped words', note: 'Fill in the missing letters', art: 'writing', tool: 'words', mode: 'gap', skills: ['vocabulary', 'writing'] },
  { id: 'kim', label: 'Kim’s game', note: 'Remember the words – which one is missing?', art: 'question', tool: 'words', mode: 'kim', skills: ['vocabulary'] },
  { id: 'mystery', label: 'Hangman', note: 'Guess the letters before the drawing is finished', art: 'question', tool: 'words', mode: 'mystery', skills: ['vocabulary'] },
  { id: 'taboo', label: 'Hot seat', note: 'The class explains, one student guesses', art: 'seat', tool: 'words', mode: 'taboo', skills: ['vocabulary', 'speaking', 'listening'] },
  { id: 'bingo', label: 'Notebook bingo', note: 'Listen and cross out the word', art: 'vocabulary', tool: 'words', mode: 'bingo', skills: ['vocabulary', 'listening'] },
  { id: 'search', label: 'Word search', note: 'Find the unit’s words in a letter grid', art: 'search', tool: 'words', mode: 'search', skills: ['vocabulary', 'reading'] },
  { id: 'pairs', label: 'Speaking in pairs', note: 'A topic, a shared timer, swap and new partner', art: 'speaking', tool: 'speak', mode: 'pairs', skills: ['speaking'] },
  { id: 'volunteer', label: 'Volunteer speaking', note: 'One minute in front of the class – Be brave +½', art: 'energy', tool: 'speak', mode: 'volunteer', skills: ['speaking'] },
  { id: 'fluency', label: '4 / 3 / 2', note: 'The same story, less and less time', art: 'fastest', tool: 'speak', mode: 'fluency', skills: ['speaking'] },
  { id: 'circles', label: 'Conversation circles', note: 'New partner, new topic every round', art: 'speaking', tool: 'speak', mode: 'circles', skills: ['speaking', 'listening'] },
  { id: 'gaptext', label: 'Gapped text', note: 'A lesson text with missing words – fill the gaps', art: 'reading', tool: 'text', mode: 'gaptext', skills: ['reading', 'vocabulary'] },
  { id: 'order', label: 'Sentence order', note: 'Put the mixed-up sentences of a text in order', art: 'directions', tool: 'text', mode: 'order', skills: ['reading'] },
  { id: 'tfrace', label: 'True / False race', note: 'Read fast – true or false?', art: 'fastest', tool: 'text', mode: 'tfrace', skills: ['reading'] },
  { id: 'scan', label: 'Scan it!', note: 'Find the answer in the text – quick!', art: 'question', tool: 'text', mode: 'scan', skills: ['reading', 'vocabulary'] },
  { id: 'dictogloss', label: 'Dictogloss', note: 'Listen twice, then rebuild the text in groups', art: 'headphones', tool: 'text', mode: 'dictogloss', skills: ['listening', 'writing'] },
  { id: 'race', label: 'Sentence race', note: 'Mixed-up words – who says the sentence first?', art: 'fastest', tool: 'text', mode: 'race', skills: ['grammar'] },
  { id: 'auction', label: 'Sentence auction', note: '100 points per team – buy only the correct sentences', art: 'ticket', tool: 'text', mode: 'auction', skills: ['grammar'] },
  { id: 'tennis', label: 'Verb tennis', note: 'Irregular verbs: past simple and past participle, fast!', art: 'energy', tool: 'text', mode: 'tennis', skills: ['grammar', 'speaking'] },
  { id: 'sound', label: 'Sound Code', note: 'Crack the phonemic code: read, choose, hear', art: 'pronunciation', tool: 'text', mode: 'sound', skills: ['pronunciation', 'listening'] },
  { id: 'stress', label: 'Stress patterns', note: '●○ or ○●? Sort the words by their stress', art: 'pronunciation', tool: 'text', mode: 'stress', skills: ['pronunciation', 'listening'] },
  { id: 'act', label: 'Act it out', note: 'A secret scene, no words – guess it in a full sentence', art: 'act', tool: 'act', mode: 'act', skills: ['speaking', 'grammar'] },
  { id: 'chain', label: 'Chain story', note: 'One sentence each – keep the tense, use the words', art: 'creative', tool: 'text', mode: 'chain', skills: ['speaking', 'grammar'] },
  { id: 'writing', label: 'Writing Challenge', note: 'Draw a card: genre, topic, must-use words – write against the clock, then check with the rubric', art: 'writing', tool: 'text', mode: 'writing', skills: ['writing'] },
  { id: 'tabu', label: 'Taboo', note: 'Explain the word – without the forbidden words', art: 'act', tool: 'board', mode: 'taboo', skills: ['vocabulary', 'speaking'] },
  { id: 'swat', label: 'Board swatting', note: 'Words on the board – hear the clue, touch it first', art: 'fastest', tool: 'board', mode: 'swat', skills: ['vocabulary', 'listening'] },
  { id: 'odd', label: 'Odd one out', note: 'Four words – which one doesn’t belong, and why?', art: 'question', tool: 'board', mode: 'odd', skills: ['vocabulary', 'grammar'] },
  { id: 'quizdeck', label: 'Quiz deck', note: 'Questions, sentences to correct, words – for mini whiteboards or a snowball', art: 'quiz', tool: 'board', mode: 'quiz', skills: ['vocabulary', 'grammar'] },
  { id: 'snake', label: 'Board snake', note: 'Roll the dice, move along the snake, do the task on the square', art: 'directions', tool: 'board', mode: 'snake', skills: ['vocabulary', 'grammar', 'speaking'] },
  { id: 'q-alpha', label: 'Alphabet mystery word', note: 'A secret unit word – before or after in the alphabet?', art: 'question', tool: 'quick', mode: 'alpha', skills: ['vocabulary'] },
  { id: 'q-lastunit', label: 'Words from the last unit', note: 'Five words from the last unit – link them to today', art: 'vocabulary', tool: 'quick', mode: 'lastunit', skills: ['vocabulary', 'speaking'] },
  { id: 'q-braindump', label: 'Brain dump', note: 'Two minutes: write all you remember, then check', art: 'writing', tool: 'quick', mode: 'braindump', skills: ['vocabulary', 'writing'] },
  { id: 'q-catch', label: 'Catchphrase screen', note: 'An idiom on the screen – guess the meaning', art: 'speaking', tool: 'quick', mode: 'catch', skills: ['vocabulary', 'speaking'] },
  { id: 'q-gaptitle', label: 'Gapped title', note: 'Guess the text title from the missing letters', art: 'reading', tool: 'quick', mode: 'gaptitle', skills: ['reading'] },
  { id: 'q-cloud', label: 'Word cloud prediction', note: 'A word cloud from the text – predict, then read', art: 'creative', tool: 'quick', mode: 'cloud', skills: ['reading'] },
  { id: 'q-keywords', label: 'Prediction from key words', note: 'Six key words – predict the story, then read', art: 'directions', tool: 'quick', mode: 'keywords', skills: ['reading', 'speaking'] },
  { id: 'q-human', label: 'Human sentences', note: 'One word each – stand in the right order', art: 'act', tool: 'quick', mode: 'human', skills: ['grammar'] },
  { id: 'story3', label: '3-minute story', note: 'Three words, three minutes – write in pairs', art: 'writing', tool: 'text', mode: 'story3', skills: ['writing', 'vocabulary'] },
]
// a játék neve (a mentett tervlépéshez)
export const gameLabel = (tool, mode) => (GAMES.find((g) => g.tool === tool && (g.mode || null) === (mode || null)) || GAMES.find((g) => g.tool === tool))?.label || 'Game'
export const gameArt = (tool, mode) => (tool === 'quiz' ? 'writing' : (GAMES.find((g) => g.tool === tool && (g.mode || null) === (mode || null)) || GAMES.find((g) => g.tool === tool))?.art || 'trophy')
// a területek sorrendje és rövid leírása; csak az jelenik meg, amelyikhez van játék
const SKILLS = [
  { id: 'vocabulary', art: 'vocabulary', sub: 'Words of the unit' },
  { id: 'grammar', art: 'grammar', sub: 'Structures and mistakes' },
  { id: 'speaking', art: 'speaking', sub: 'Fluency and courage' },
  { id: 'listening', art: 'listening', sub: 'Understand what you hear' },
  { id: 'writing', art: 'writing', sub: 'Spelling and stories' },
  { id: 'reading', art: 'reading', sub: 'Texts of the unit' },
  { id: 'pronunciation', art: 'pronunciation', sub: 'Sounds and stress' },
].map((s) => ({ ...s, ...tagOf(s.id), games: GAMES.filter((g) => g.skills.includes(s.id)) })).filter((s) => s.games.length)

// a játék területe (a „‹ Games” gombhoz): az első terület, amelyikben szerepel
export const gameSkill = (tool, mode) => (GAMES.find((g) => g.tool === tool && (g.mode || null) === (mode || null)) || GAMES.find((g) => g.tool === tool))?.skills[0] || SKILLS[0].id

export const skillLabel = (id) => SKILLS.find((x) => x.id === id)?.label || 'Games'

// teljes képernyő: a területek nagy, illusztrált kártyákon (ugyanaz a stílus, mint a terület játékainál)
export function GamesMenu({ onPick, onClose }) {
  return (
    <FullScreen color="#2A2350" onClose={onClose} className="cr-skg cr-games">
      <div className="cr-skg__wrap">
        <header className="cr-skg__head">
          <motion.span className="cr-skg__art" initial={{ scale: 0.6, rotate: -12 }} animate={{ scale: 1, rotate: -6 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }}><Art name="trophy" className="cr-art" /></motion.span>
          <div><h2>Class games</h2><p>Pick a skill – then a game for the board</p></div>
        </header>
        <ul className="cr-skg__grid cr-games__list">
          {SKILLS.map((s, i) => {
            const n = s.games.filter((g) => !g.soon).length
            const arts = [...new Set(s.games.filter((g) => !g.soon).map((g) => g.art))].filter((a) => a !== s.art).slice(0, 5)
            return (
              <motion.li key={s.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 + i * 0.05 }}>
                <motion.button type="button" onClick={() => onPick(s.id)} style={{ '--gc': s.color }} whileHover="hover" whileTap={{ scale: 0.97 }}>
                  <span className="cr-games__top">
                    <motion.span className="cr-skg__gart cr-games__ic" variants={{ hover: { rotate: [0, -8, 6, 0], scale: 1.1, transition: { duration: 0.45 } } }}><Art name={s.art} className="cr-art" /></motion.span>
                    <span className="cr-games__count">{n} game{n === 1 ? '' : 's'}</span>
                  </span>
                  <b>{s.label}</b>
                  <small>{s.sub}</small>
                  {arts.length > 0 && <span className="cr-games__minis" aria-hidden>{arts.map((a) => <Art key={a} name={a} className="cr-art" />)}</span>}
                </motion.button>
              </motion.li>
            )
          })}
        </ul>
      </div>
    </FullScreen>
  )
}

// két hex szín keveréke (a teljes képernyő háttere a címke színének sötétebb változata)
const mixHex = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * t + parseInt(b.slice(i, i + 2), 16) * (1 - t)).toString(16).padStart(2, '0')).join('')

// teljes képernyő: a kiválasztott terület játékai
export function SkillGames({ skill, onPlay, onBack, onClose }) {
  const s = SKILLS.find((x) => x.id === skill) || SKILLS[0]
  const dark = mixHex(s.color, '#1B1424', 0.72)
  return (
    <FullScreen color={dark} onClose={onClose} back={onBack} className="cr-skg">
      <div className="cr-skg__wrap">
        <button className="cr-skg__back" onClick={onBack}>‹ All skills</button>
        <header className="cr-skg__head">
          <motion.span className="cr-skg__art" initial={{ scale: 0.6, rotate: -12 }} animate={{ scale: 1, rotate: -6 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }}><Art name={s.art} className="cr-art" /></motion.span>
          <div><h2>{s.label}</h2><p>{s.sub}</p></div>
        </header>
        <ul className="cr-skg__grid">
          {s.games.map((g, i) => (
            <motion.li key={g.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.05 }}>
              <motion.button type="button" className={g.soon ? 'is-soon' : ''} disabled={g.soon} onClick={() => onPlay(g)} whileHover={g.soon ? undefined : 'hover'} whileTap={g.soon ? undefined : { scale: 0.97 }}>
                {g.soon && <span className="cr-skg__soon">Coming soon</span>}
                <motion.span className="cr-skg__gart" variants={{ hover: { rotate: [0, -8, 6, 0], scale: 1.1, transition: { duration: 0.45 } } }}><Art name={g.art} className="cr-art" /></motion.span>
                <b>{g.label}</b>
                <small>{g.note}</small>
              </motion.button>
            </motion.li>
          ))}
        </ul>
      </div>
    </FullScreen>
  )
}
