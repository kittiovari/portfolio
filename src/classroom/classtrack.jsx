import { useMemo, useState } from 'react'
import Avatar from './Avatar.jsx'
import { STEPS, JOKER_CAP, MISS_PER_ONE, CARD_PER_ONE, EXCEL_PER_FIVE, fmtSteps, themeOf, trackFor } from './track.js'
import { useTrack, MedalIcon, Stamp, cityOf, raceOf } from './trackboard.jsx'
import TrackRules from './trackrules.jsx'
import { SparkIcon, HwIcon, CardMark, CrownIcon } from './trackicons.jsx'
import { sortStudents, pickName } from './model.js'

/*
  Az egész osztály a pályarendszerben (a régi pontos összesítő helyett):
  ki hol tart, hány ötöst (célba érést) szerzett, joker, hiányzó házik a félévben, sárga lapok.
*/
const fmtDate = (t) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

export default function ClassTrack({ doc, cls }) {
  const map = useTrack(doc)
  const metro = themeOf(doc, cls) === 'metro'
  const [sort, setSort] = useState('progress') // progress | name | fives | misses
  const [rules, setRules] = useState(false)
  const trip = metro ? 'trip' : 'race'

  const rows = useMemo(() => sortStudents(doc.students).map((s) => {
    const st = trackFor(map, s.id)
    return { s, st, cards: st.cards }
  }), [doc.students, map])
  const sorted = [...rows].sort((a, b) => {
    if (sort === 'name') return 0
    if (sort === 'fives') return b.st.finishes - a.st.finishes || b.st.pos - a.st.pos
    if (sort === 'misses') return b.st.misses - a.st.misses
    return b.st.total - a.st.total
  })

  const fives = rows.reduce((n, r) => n + r.st.finishes, 0)
  const ones = rows.reduce((n, r) => n + r.st.ones, 0)
  const avg = rows.length ? rows.reduce((n, r) => n + r.st.pos, 0) / rows.length : 0
  const close = rows.filter((r) => STEPS - r.st.pos <= 2).length

  const head = (id, label, title) => (
    <th scope="col" title={title}>
      <button type="button" className={`cr-ctrack__sort ${sort === id ? 'is-on' : ''}`} onClick={() => setSort(id)} aria-pressed={sort === id}>{label}</button>
    </th>
  )

  return (
    <div className={`cr-ctrack ${metro ? 'is-metro' : 'is-run'}`}>
      <div className="cr-ctrack__stats">
        <div className="cr-stat"><b>{fives}</b><span>grade 5s so far ({metro ? 'stamps' : 'medals'})</span></div>
        <div className="cr-stat"><b>{fmtSteps(Math.round(avg * 2) / 2)}<small>/{STEPS}</small></b><span>average on this {trip}</span></div>
        <div className="cr-stat"><b>{close}</b><span>{close === 1 ? 'student is' : 'students are'} 2 steps or less from a 5</span></div>
        <div className="cr-stat"><b>{ones}</b><span>grade 1s from missing homework this semester</span></div>
      </div>
      <div className="cr-ctrack__bar">
        <span className="cr-muted">{STEPS} {metro ? 'stops' : 'km'} = a grade 5 · overflow carries over · sort by clicking a column</span>
        <button type="button" className="cr-btn cr-btn--sm" onClick={() => setRules(true)}>How it works</button>
      </div>
      <div className="cr-ctrack__wrap">
        <table className="cr-ctrack__table">
          <thead>
            <tr>
              {head('name', 'Student')}
              {head('fives', metro ? 'Stamps' : 'Medals', 'Each one is a grade 5')}
              {head('progress', `This ${trip}`)}
              <th scope="col" title={`Extra work jokers – at most ${JOKER_CAP} steps per ${trip}`}><span className="cr-ctrack__ic"><SparkIcon on />Jokers</span></th>
              {head('misses', <span className="cr-ctrack__ic"><HwIcon state="missing" />Missing hw</span>, `Every ${MISS_PER_ONE}th missing homework in a semester is a grade 1 – private, resets each semester`)}
              <th scope="col" title={`Excellence this semester – every ${EXCEL_PER_FIVE}th is a grade 5 for classwork`}><span className="cr-ctrack__ic"><CrownIcon on />Excellence</span></th>
              <th scope="col" title={`Yellow cards this semester – no classwork 👍 in that lesson; every ${CARD_PER_ONE}th is a grade 1 for classwork`}><span className="cr-ctrack__ic"><CardMark on />Cards</span></th>
            </tr>
          </thead>
          <tbody>
            {sorted.map(({ s, st, cards }) => (
              <tr key={s.id}>
                <th scope="row"><span className="cr-ctrack__who"><Avatar a={s.avatar} /><b>{pickName(s, doc.students)}</b></span></th>
                <td title={st.finishTimes.length ? st.finishTimes.map(fmtDate).join(', ') : 'None yet'}>
                  <span className="cr-ctrack__fives">
                    {st.finishes > 0 ? (
                      <>{metro ? <Stamp city={cityOf(st.finishes)} small /> : <MedalIcon race={raceOf(st.finishes)} className="cr-ctrack__medal" />}<b>×{st.finishes}</b></>
                    ) : <span className="cr-muted">–</span>}
                  </span>
                </td>
                <td>
                  <span className="cr-ctrack__prog" title={`${fmtSteps(st.pos)} of ${STEPS} – ${fmtSteps(STEPS - st.pos)} to go`}>
                    <i style={{ width: `${(st.pos / STEPS) * 100}%` }} />
                  </span>
                  <small>{fmtSteps(st.pos)}/{STEPS}</small>
                </td>
                <td><span className={st.jokers ? '' : 'cr-muted'}>{fmtSteps(st.jokers)}/{JOKER_CAP}</span></td>
                <td title={st.misses ? `${st.missesLeft} more before the next grade 1` : ''}>
                  <span className={st.misses ? '' : 'cr-muted'}>{st.misses}</span>
                  {st.ones > 0 && <span className="cr-ctrack__one">{st.ones}× grade 1</span>}
                  {st.misses > 0 && <small className="cr-muted"> · {(st.misses % MISS_PER_ONE) || MISS_PER_ONE}/{MISS_PER_ONE}</small>}
                </td>
                <td title={st.excels ? `${EXCEL_PER_FIVE - (st.excels % EXCEL_PER_FIVE)} more before the next grade 5` : ''}>
                  <span className={st.excels ? '' : 'cr-muted'}>{st.excels}</span>
                  {st.excelFives > 0 && <span className="cr-ctrack__one is-five">{st.excelFives}× grade 5</span>}
                  {st.excels > 0 && <small className="cr-muted"> · {(st.excels % EXCEL_PER_FIVE) || EXCEL_PER_FIVE}/{EXCEL_PER_FIVE}</small>}
                </td>
                <td title={`${CARD_PER_ONE - st.cardCount} more before the next grade 1${st.cardsCancelled ? ` · ${st.cardsCancelled} cancelled by excellence` : ''}`}>
                  <span className={st.cardCount ? '' : 'cr-muted'}>{st.cardCount}</span>
                  {st.cardOnes > 0 && <span className="cr-ctrack__one">{st.cardOnes}× grade 1</span>}
                  {st.cardCount > 0 && <small className="cr-muted"> · {st.cardCount}/{CARD_PER_ONE}</small>}
                  {st.cardsCancelled > 0 && <small className="cr-muted"> · {st.cardsCancelled} cancelled</small>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rules && <TrackRules theme={metro ? 'metro' : 'run'} onClose={() => setRules(false)} />}
    </div>
  )
}
