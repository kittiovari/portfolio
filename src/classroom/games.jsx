import { motion } from 'framer-motion'
import { Sheet, Icon } from './ui.jsx' // Icon: a GAMES ikonjai máshol is kellenek
import { Art } from './art.jsx'
import { tagOf } from './model.js'
import './games.css'

// A mini osztályjátékok egy helyen (az alsó eszközsor „Games” gombja).
// tags: az óratervező címkéi (TAGS), also: a fejlesztett részterület
export const GAMES = [
  { id: 'game', label: 'Team game', note: 'Jeopardy with the unit’s questions – the winning team gets +½', color: '#2A2350', icon: Icon.trophy, art: 'trophy', tags: ['grammar', 'vocabulary'], also: 'Revision' },
  { id: 'speak', label: 'Speaking time', note: 'A topic from the unit · pairs with a shared timer, or a volunteer for one minute', color: '#7A2E57', icon: Icon.bubbles, art: 'speaking', tags: ['speaking'], also: 'Fluency' },
  { id: 'words', label: 'Word games', note: 'The unit’s words · anagrams, gapped words, Kim’s game, mystery word, hot seat, bingo', color: '#1F4E79', icon: Icon.board, art: 'vocabulary', tags: ['vocabulary', 'listening'], also: 'Spelling' },
  { id: 'correct', label: 'Correct me!', note: 'Right or wrong? Sentences from the unit’s grammar', color: '#1F5E54', icon: Icon.check, art: 'grammar', tags: ['grammar'], also: 'Error correction' },
]

export function GamesMenu({ onPick, onClose }) {
  return (
    <Sheet title="Let’s play!" color="#2A2350" onClose={onClose} wide className="cr-games">
      <ul className="cr-games__list">
        {GAMES.map((g, i) => (
          <motion.li key={g.id} initial={{ opacity: 0, y: 24, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.06 + i * 0.07, type: 'spring', stiffness: 260, damping: 20 }}>
            <motion.button type="button" onClick={() => onPick(g.id)} style={{ '--gc': g.color }} whileHover={{ y: -6 }} whileTap={{ scale: 0.97 }}>
              <motion.span className="cr-games__art" animate={{ y: [0, -6, 0], rotate: [-4, 3, -4] }} transition={{ duration: 3 + i * 0.4, repeat: Infinity, ease: 'easeInOut' }}>
                <Art name={g.art} className="cr-art" />
              </motion.span>
              <b>{g.label}</b>
              <small>{g.note}</small>
              <span className="cr-games__tags">
                {g.tags.map((t) => tagOf(t)).map((t) => <i key={t.id}>{t.label.replace(' practice', '')}</i>)}
                {g.also && <i className="is-also">{g.also}</i>}
              </span>
              <span className="cr-games__play" aria-hidden>▶ Play</span>
            </motion.button>
          </motion.li>
        ))}
      </ul>
    </Sheet>
  )
}
