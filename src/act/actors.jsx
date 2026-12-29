import { motion } from 'framer-motion'

// babszem-figurák: ennyien játsszák
export function Actors({ n }) {
  return (
    <span className="act-actors" aria-label={`${n} actor${n > 1 ? 's' : ''}`}>
      {Array.from({ length: n }, (_, k) => (
        <motion.svg key={k} viewBox="0 0 40 52" initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 * k, type: 'spring', stiffness: 300, damping: 14 }}>
          <path d="M8 50C7 30 11 6 20 6S33 30 32 50Z" fill={['#FBE7A1', '#C7DDF0', '#F2C4C0'][k]} stroke="#241422" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="16" cy="22" r="1.8" fill="#241422" /><circle cx="24" cy="22" r="1.8" fill="#241422" />
          <path d="M16 29q4 3 8 0" fill="none" stroke="#241422" strokeWidth="2" strokeLinecap="round" />
          <path d="M14 36q-5 3-7 0M26 36q5 3 7 0" fill="none" stroke="#241422" strokeWidth="2" strokeLinecap="round" />
        </motion.svg>
      ))}
    </span>
  )
}

