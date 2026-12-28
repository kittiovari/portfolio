import { useMemo, useState } from 'react'
import Avatar from './Avatar.jsx'
import { Sheet } from './ui.jsx'
import { pickName, fullName, sortStudents } from './model.js'
import { STEPS, MISS_PER_ONE, trackOf, trackFor, themeOf, fmtSteps } from './track.js'
import { cityOf, raceOf, Stamp, MedalIcon } from './trackboard.jsx'
import { SparkIcon } from './trackicons.jsx'
import { HoverInfo, TrackHistory } from './trackinfo.jsx'

/*
  Átállás az új pontrendszerre – előnézet (csak a tanári oldalon).
  Az eddigi összes pontot az új szabályok szerint számolja át (teljes, visszamenőleges átszámolás):
  diákonként hány 5-ös (bélyeg / érem) jön ki, hol tart most a vonalon, és hány hiányzó házi
  van ebben a félévben (minden 5. = 1-es). Bekapcsoláskor csak doc.trackLive és doc.trackTheme íródik:
  addig a megszokott pontbejegyzésekből számol, amíg az órai értékelés új képernyői (doc.trackFrom) el nem készülnek.
*/
// a bekapcsolás engedélyezése (amíg az órai értékelés új képernyői nem készek, csak az előnézet használható)
const SWITCH_READY = true

export default function TrackSwitch({ doc, cls, label, onClose, onSwitch, onPreview }) {
  const [theme, setTheme] = useState(themeOf(doc, cls))
  const metro = theme === 'metro'
  const map = useMemo(() => trackOf(doc.events || [], { skills: doc.skills, calendar: doc.calendar }), [doc.events, doc.skills, doc.calendar])
  const rows = useMemo(() => sortStudents(doc.students).map((s) => ({ s, st: trackFor(map, s.id) })), [doc.students, map])
  const fives = rows.reduce((n, r) => n + r.st.finishes, 0)
  const ones = rows.reduce((n, r) => n + r.st.cardOnes, 0)
  const avg = rows.length ? rows.reduce((n, r) => n + r.st.finishes, 0) / rows.length : 0
  const most = Math.max(0, ...rows.map((r) => r.st.finishes))

  return (
    <Sheet title="Switch to the new system" onClose={onClose} wide className="cr-tsw">
      <p className="cr-tsw__lead">
        All points so far in <b>{label}</b> are recalculated with the new rules: a lesson point for the top of the lesson
        without a <i>Disruptive</i> entry, ½ for every homework done, and every extra task as a joker. Each finished line is a
        grade 5; every 5th missing homework is a yellow card, every 10th yellow card a grade 1. Nothing is saved until you switch it on.
      </p>
      <p className="cr-tsw__note">After switching on, the old points stop: use <b>Mark</b> at the bottom of the page – pick students, then Homework, Classwork star, Extra work, Excellence or Yellow card.</p>

      <div className="cr-tsw__theme" role="radiogroup" aria-label="Theme">
        {[['metro', 'Tube line', 'City stamps in a passport'], ['run', 'Running track', 'A medal for every race']].map(([id, name, sub]) => (
          <button key={id} type="button" role="radio" aria-checked={theme === id} className={theme === id ? 'is-on' : ''} onClick={() => setTheme(id)}>
            {id === 'metro' ? <Stamp city={cityOf(1)} small /> : <MedalIcon race={raceOf(1)} className="cr-tsw__medal" />}
            <span><b>{name}</b><small>{sub}</small></span>
          </button>
        ))}
      </div>

      <div className="cr-tsw__sum">
        <div><b>{fives}</b><small>grade 5s into e-KRÉTA</small></div>
        <div><b>{ones}</b><small>grade 1s into e-KRÉTA</small></div>
        <div><b>{fmtSteps(Math.round(avg * 2) / 2)}</b><small>{metro ? 'stamps' : 'medals'} per student on average</small></div>
        <div><b>{most}</b><small>most for one student</small></div>
      </div>

      <div className="cr-tsw__tablewrap">
        <table className="cr-tsw__table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Grade 5s<small>{metro ? 'stamps' : 'medals'}</small></th>
              <th>Starts at<small>of {STEPS} {metro ? 'stops' : 'km'}</small></th>
              <th>Joker<small>this {'level'}</small></th>
              <th>Missing homework</th>
              <th>Grade 1s</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ s, st }) => (
              <tr key={s.id}>
                <td><span className="cr-tsw__who"><span className="cr-tsw__face"><Avatar a={s.avatar} /></span><span title={fullName(s)}>{pickName(s, doc.students)}</span></span></td>
                <td><span className="cr-tsw__fives">{st.finishes ? <><b>{st.finishes}</b><span className="cr-tsw__pips">{Array.from({ length: Math.min(st.finishes, 8) }, (_, i) => <i key={i} style={{ background: metro ? cityOf(i + 1).ink : raceOf(i + 1).fill }} />)}</span></> : <span className="cr-muted">–</span>}</span></td>
                <td><HoverInfo content={<TrackHistory st={st} metro={metro} />}><span className="cr-tsw__bar"><i style={{ width: `${(st.pos / STEPS) * 100}%` }} /></span><b className="cr-tsw__pos">{fmtSteps(st.pos)}</b></HoverInfo></td>
                <td><HoverInfo content={<TrackHistory st={st} only="joker" metro={metro} />}>{st.jokers ? <span className="cr-tsw__jk"><SparkIcon on className="cr-tsw__star" />{fmtSteps(st.jokers)}</span> : <span className="cr-muted">–</span>}</HoverInfo></td>
                <td>{st.misses ? <>{st.misses}<small className="cr-muted"> · {st.missesLeft} to the next 1</small></> : <span className="cr-muted">0</span>}</td>
                <td>{st.cardOnes ? <b className="cr-tsw__one">{st.cardOnes}</b> : <span className="cr-muted">–</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="cr-hint">Missing homework counts all year (every {MISS_PER_ONE}th = a yellow card); the counter does not reset at the semester. Students never see this table – each one sees only their own line with their personal code.</p>

      <div className="cr-form__actions">
        <button className="cr-btn" onClick={() => onPreview(theme)}>Preview the {metro ? 'line' : 'race'}</button>
        <span className="cr-spacer" />
        <button className="cr-btn" onClick={onClose}>Not yet</button>
        {/* Bekapcsolás csak akkor, ha a tanóra végi csillagos képernyő és az új házi-ellenőrzés is kész:
            addig a régi bejegyzések az átállás után már nem számítanának, és senki nem tudna haladni. */}
        <button className="cr-btn cr-btn--primary" disabled={!SWITCH_READY} title={SWITCH_READY ? undefined : 'Available soon – once the end-of-lesson star screen is ready'} onClick={() => SWITCH_READY && onSwitch(theme)}>{SWITCH_READY ? 'Switch on' : 'Switch on – coming soon'}</button>
      </div>
    </Sheet>
  )
}
