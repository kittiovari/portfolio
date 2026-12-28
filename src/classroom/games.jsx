import { Sheet, Icon } from './ui.jsx'
import './games.css'

// A mini osztályjátékok egy helyen (az alsó eszközsor „Games” gombja)
export const GAMES = [
  { id: 'game', label: 'Team game', note: 'Jeopardy with the unit’s questions – the winning team gets +½', color: '#2A2350', icon: Icon.trophy },
  { id: 'speak', label: 'Speaking time', note: 'A topic from the unit · pairs with a shared timer, or a volunteer for one minute', color: '#7A2E57', icon: Icon.bubbles },
  { id: 'words', label: 'Word screen', note: 'The unit’s words · anagrams, gapped words, Kim’s game, mystery word, hot seat, bingo', color: '#1F4E79', icon: Icon.board },
  { id: 'correct', label: 'Correct me!', note: 'Right or wrong? Sentences from the unit’s grammar', color: '#1F5E54', icon: Icon.check },
]

export function GamesMenu({ onPick, onClose }) {
  return (
    <Sheet title="Class games" color="#2A2350" onClose={onClose} className="cr-games">
      <ul className="cr-games__list">
        {GAMES.map((g) => (
          <li key={g.id}>
            <button type="button" onClick={() => onPick(g.id)} style={{ '--gc': g.color }}>
              <span className="cr-games__ic"><g.icon /></span>
              <span><b>{g.label}</b><small>{g.note}</small></span>
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  )
}
