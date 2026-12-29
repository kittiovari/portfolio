import { useMemo } from 'react'
import { useGameData } from './teamgame.jsx'

import { srcWords } from './wordsource.js'
export { WORD_SRC, srcWords } from './wordsource.js'

export function useWordData(n, src = 'both') {
  const [d, err] = useGameData(n)
  const data = useMemo(() => (d ? { ...d, words: srcWords(d.words, d.ext, src) } : d), [d, src])
  return [data, err]
}

// kis címke a B1–B2 szavakon
export const LvTag = ({ w }) => (w?.lv ? <em className="cr-lvtag">B1–B2</em> : null)
