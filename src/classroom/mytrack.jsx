import { Art } from './art.jsx'
import { useMemo, useState } from 'react'
import Avatar from './Avatar.jsx'
import { LEVELS } from './levels.js'
import { LevelBadge, LockMark, RewardMark, REWARDS, unlocksAt } from './progress.jsx'
import { STEPS, JOKER_CAP, CARD_PER_ONE, PRAISE_AT, PRAISE_LABEL, QUIZ_STEPS, trackOf, trackFor, trackOpts, themeOf, fmtSteps, levelFromTrack } from './track.js'
import { STATIONS, cityOf, raceOf, MedalIcon, Stamp } from './trackboard.jsx'
import TrackRules, { RulesButton } from './trackrules.jsx'
import TrackEditor from './trackedit.jsx'
import { SparkIcon, CrownIcon, StarMark, GameIcon } from './trackicons.jsx'
import './track.css'

/*
  A diák SAJÁT pályája (csak a személyes kóddal látszik, csak az ő adataival):
    – hol tart a vonalon / pályán (a többiek nem látszanak),
    – jokerek ebben a futamban, hiányzó házik ebben a félévben, szint,
    – az utolsó bejegyzések,
    – az útlevél (bélyegek) vagy az éremfal.
*/

const fmtDay = (t) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
const fmtWeekday = (t) => new Date(t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

// own: a szerver által (az egész csoport adataiból) kiszámolt saját állás – a diák oldalán ez a pontos
export function useMyTrack(doc, sid, own = null) {
  return useMemo(() => own || trackFor(trackOf(doc?.events || [], trackOpts(doc)), sid), [doc, sid, own])
}

const LINE = {
  lesson: { label: 'Classwork' },
  bonus: { label: 'Excellence' },
  game: { label: 'Class game win' },
  hw: { label: 'Homework done' },
  nohw: { label: 'Missing homework' },
  card: { label: 'Yellow card', sub: 'No classwork thumbs-up that day' },
  joker: { label: 'Extra work' },
}

export function MyJourney({ doc, cls, sid, avatar, teacher = false, own = null, update = null, noLine = false }) {
  const [rules, setRules] = useState(false)
  const [editing, setEditing] = useState(false)
  const st = useMyTrack(doc, sid, own)
  const metro = themeOf(doc, cls) === 'metro'
  const left = STEPS - st.pos
  const unit = metro ? (left === 1 ? 'stop' : 'stops') : 'km'
  const pct = (st.pos / STEPS) * 100
  const level = levelFromTrack(st)
  const nextStop = STATIONS[Math.min(STEPS, Math.floor(st.pos) + 1)]
  const recent = [...st.history].reverse().slice(0, 6)

  return (
    <section className={`cr-my cr-my--${metro ? 'metro' : 'run'}`} aria-label="My journey">
      {!noLine && <><header className="cr-my__head">
        <div>
          <small className="cr-my__kicker">{metro ? `Trip ${st.run} · Central line` : `Race ${st.run} · ${raceOf(st.run).name}`}</small>
          <h3 className="cr-my__title">
            {left <= 0 ? 'At the finish!' : <><b>{fmtSteps(left)}</b> {unit} to {metro ? STATIONS[STEPS] : 'the finish'}</>}
          </h3>
          <p className="cr-muted">{metro ? <>Next stop: <b>{nextStop}</b></> : <>You are at <b>{fmtSteps(st.pos)} km</b></>} · at the end: a grade 5 and {metro ? `a ${cityOf(st.run).city} stamp` : `a ${raceOf(st.run).name} medal`}</p>
        </div>
        <span className="cr-my__badge" title={`${st.finishes} ${metro ? 'stamps' : 'medals'}`}>
          {metro ? <Stamp city={cityOf(Math.max(1, st.finishes))} small /> : <MedalIcon race={raceOf(Math.max(1, st.finishes))} className="cr-my__medal" />}
          <b>× {st.finishes}</b>
        </span>
      </header>

      {metro ? (
        <div className="cr-my__line" style={{ '--p': pct }}>
          <div className="cr-my__rail"><i className="cr-my__done" /></div>
          {STATIONS.map((n, i) => (
            <span key={n} className={`cr-my__stop ${i <= st.pos ? 'is-past' : ''} ${i === STEPS ? 'is-end' : ''}`} style={{ '--x': i / STEPS }} title={n}>
              {i === STEPS ? '5' : null}
            </span>
          ))}
          <span className="cr-my__me" style={{ '--x': st.pos / STEPS }}><Avatar a={avatar} />{st.jokers > 0 && <SparkIcon on className="cr-my__mestar" />}</span>
          <span className="cr-my__ends"><small>{STATIONS[0]}</small><small>{STATIONS[STEPS]}</small></span>
        </div>
      ) : (
        <div className="cr-my__lane" style={{ '--p': pct }}>
          <div className="cr-my__kms">{Array.from({ length: STEPS + 1 }, (_, i) => <span key={i} style={{ '--x': i / STEPS }}>{i === 0 ? 'Start' : i === STEPS ? 'Finish' : i % 5 ? '' : `${i} km`}</span>)}</div>
          <div className="cr-my__track">
            <i className="cr-my__trail" />
            <span className="cr-my__me" style={{ '--x': st.pos / STEPS }}><Avatar a={avatar} />{st.jokers > 0 && <SparkIcon on className="cr-my__mestar" />}</span>
            <span className="cr-my__finish" aria-hidden="true" />
          </div>
        </div>
      )}</>}

      {/* csoportosítva, mint a szabálykönyvben: mit érint – egy szóval */}
      <div className="cr-my__stats">
        <div className="cr-my__stat is-work">
          <em className="cr-my__area">Classwork</em>
          <small>Jokers this {'level'}</small>
          <span className="cr-my__stars">{Array.from({ length: JOKER_CAP }, (_, i) => <SparkIcon key={i} on={i < st.jokers} className={`cr-my__star ${i < st.jokers ? '' : 'is-off'}`} />)}</span>
          <p>{st.jokerRoom > 0 ? `${fmtSteps(st.jokerRoom)} more ${st.jokerRoom > 1 ? 'steps' : 'step'} from extra work` : 'Full – new jokers on your next ' + 'level'}</p>
        </div>
        <div className="cr-my__stat is-work">
          <em className="cr-my__area">Behaviour</em>
          <small>Excellence</small>
          <span className="cr-my__dots">{Array.from({ length: PRAISE_AT }, (_, i) => <i key={i} className={i < st.excels % PRAISE_AT ? 'is-on is-crown' : ''} />)}</span>
          <p><b>{st.excels % PRAISE_AT} of {PRAISE_AT}</b> · for attitude, behaviour, helping the group and the work · +1 step each · every {PRAISE_AT}th: {PRAISE_LABEL.toLowerCase()} <Art name="medal" className="cr-art cr-art--xs" /> · cancels a yellow card{st.praises ? <><br />{PRAISE_LABEL} so far: {st.praises}</> : null}{st.excels > 0 && <><br />Wings to use on a quiz: <b>{st.wings ?? st.excels}</b> · one wing = +1 point on a quiz (max. 1 per quiz)</>}</p>
        </div>
        <div className="cr-my__stat is-hw">
          <em className="cr-my__area">Homework</em>
          <small>Missing homework</small>
          <p><b>{st.misses}</b> missing so far · just counted, no points taken</p>
        </div>
        <div className={`cr-my__stat is-hw ${st.freeDue?.length ? 'is-warn' : ''}`}>
          <em className="cr-my__area">Homework</em>
          <small>Free homework</small>
          <p>{st.freeDue?.length ? <><b>{st.freeDue.length} to do</b> · it earns nothing – not done = another yellow card</> : <><b>None</b> · comes with a 2nd or 3rd yellow card in a lesson</>}</p>
        </div>
        <div className={`cr-my__stat is-bad ${st.cardCount >= CARD_PER_ONE - 1 ? 'is-warn' : ''}`}>
          <em className="cr-my__area">Behaviour</em>
          <small>Yellow cards</small>
          <span className="cr-my__dots">{Array.from({ length: CARD_PER_ONE }, (_, i) => <i key={i} className={i < st.cardCount ? 'is-on is-card' : ''} />)}</span>
          <p><b>{st.cardCount} of {CARD_PER_ONE}</b> · the {CARD_PER_ONE}th one means a grade 1 for classwork · an excellence cancels one{st.cardOnes ? <><br />Grade 1s so far: {st.cardOnes}</> : null}</p>
        </div>
        <div className="cr-my__stat is-goal">
          <em className="cr-my__area">Goals</em>
          <small>Mini test retakes</small>
          <p><b>{st.skipsLeft || 0} saved</b>{st.skips?.some((k) => k.used) ? ` · ${st.skips.filter((k) => k.used).length} used` : ''} · swap {QUIZ_STEPS} steps for one</p>
        </div>
        <div className="cr-my__stat is-goal">
          <em className="cr-my__area">Goals</em>
          <small>Level</small>
          <span className="cr-my__lvl"><LevelBadge id={LEVELS[level - 1]?.id || 'start'} className="cr-art cr-my__lvlart" /><b>{LEVELS[level - 1]?.name || 'Just starting'}</b></span>
          <p>{level < LEVELS.length ? `${LEVELS[level].name} after ${metro ? 'stamp' : 'medal'} no. ${level + 1}${unlocksAt(level + 1).length ? ` · ${unlocksAt(level + 1).join(', ')}` : ''}` : 'Top level reached'}</p>
        </div>
      </div>

      {editing && teacher && update ? <TrackEditor doc={doc} sid={sid} metro={metro} update={update} onDone={() => setEditing(false)} /> : recent.length > 0 && !noLine && (
        <div className="cr-my__log">
          <h4>Latest</h4>
          <ul>
            {recent.map((x, i) => {
              const m = LINE[x.kind] || { label: x.kind }
              const gain = x.gain || 0
              return (
                <li key={i} className={`is-${x.kind}`}>
                  <span className="cr-my__logic">{x.kind === 'lesson' ? <StarMark on className="cr-my__ic" /> : x.kind === 'card' ? <i className="cr-my__card" /> : x.kind === 'joker' ? <SparkIcon on className="cr-my__ic" /> : x.kind === 'game' ? <GameIcon on className="cr-my__ic" /> : x.kind === 'bonus' ? <CrownIcon on className="cr-my__ic" /> : <i className={`cr-my__hw ${x.kind === 'nohw' ? 'is-miss' : ''}`} />}</span>
                  <span className="cr-my__logtxt"><b>{m.label}</b><small>{fmtWeekday(x.t)}{x.edited ? ' · edited by the teacher' : (x.kind === 'joker' || x.kind === 'bonus' || x.kind === 'game') && x.why && !/^(extra (work|task)|class game win)$/i.test(x.why) ? ` · ${x.why}` : m.sub ? ` · ${m.sub}` : ''}{x.kind === 'joker' && !gain ? ' · joker limit reached' : ''}</small></span>
                  <em className={gain ? 'is-plus' : x.kind === 'nohw' ? 'is-miss' : ''}>{gain ? `+${fmtSteps(gain)}` : x.kind === 'nohw' ? `${'●'}` : '–'}</em>
                </li>
              )
            })}
          </ul>
        </div>
      )}
      <div className="cr-my__foot">
        {!teacher ? <p className="cr-my__note">Only you can see this page. On the class screen everyone sees just the line itself – your missing homework never shows there.</p> : <span />}
        <span className="cr-my__btns">
          {teacher && update && !editing && <button type="button" className="cr-rulesbtn" onClick={() => setEditing(true)}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z" /><path d="M13.5 6.5l4 4" /></svg>Edit points</button>}
          <RulesButton onClick={() => setRules(true)} />
        </span>
      </div>
      {rules && <TrackRules theme={themeOf(doc, cls)} doc={doc} onClose={() => setRules(false)} />}
    </section>
  )
}

// az útlevél (bélyegek) / az éremfal + a szinthez kötött avatar-jutalmak
export function MyCollection({ doc, cls, sid, avatar, teacher = false, own = null }) {
  const st = useMyTrack(doc, sid, own)
  const metro = themeOf(doc, cls) === 'metro'
  const slots = Math.max(5, Math.ceil((st.finishes + 1) / 5) * 5)
  const level = levelFromTrack(st)
  return (
    <section className={`cr-coll cr-coll--${metro ? 'metro' : 'run'}`} aria-label={metro ? 'My passport' : 'My medal wall'}>
      <header className="cr-coll__head">
        <h3>{teacher ? (metro ? 'Passport' : 'Medal wall') : (metro ? 'My passport' : 'My medal wall')}</h3>
        <span className="cr-muted">{st.finishes} {metro ? (st.finishes === 1 ? 'stamp' : 'stamps') : (st.finishes === 1 ? 'medal' : 'medals')} · each one is a grade 5</span>
      </header>
      <div className="cr-coll__grid">
        {Array.from({ length: slots }, (_, i) => {
          const got = i < st.finishes
          const when = st.finishTimes[i]
          return (
            <div key={i} className={`cr-coll__slot ${got ? 'is-got' : ''} ${i === st.finishes ? 'is-next' : ''}`}>
              {metro
                ? (got ? <Stamp city={cityOf(i + 1)} date={fmtDay(when)} /> : <span className="cr-coll__empty">{cityOf(i + 1).city}{i === st.finishes && <small>{fmtSteps(STEPS - st.pos)} stops to go</small>}</span>)
                : (got ? <><MedalIcon race={raceOf(i + 1)} className="cr-coll__medal" no={i + 1} /><b>{raceOf(i + 1).name}</b><small>{fmtDay(when)}</small></> : <span className="cr-coll__empty">{raceOf(i + 1).name}{i === st.finishes && <small>{fmtSteps(STEPS - st.pos)} km to go</small>}</span>)}
            </div>
          )
        })}
      </div>
      <div className="cr-level__rewards cr-coll__rewards">
        <h4>Avatar rewards</h4>
        <ul>
          {REWARDS.map((r) => {
            const locked = r.level > level
            return (
              <li key={`${r.k}${r.v}`} className={locked ? 'is-locked' : 'is-open'} title={locked ? `Unlocks with ${metro ? 'stamp' : 'medal'} no. ${r.level}` : 'Unlocked'}>
                <span className="cr-level__rewardart">
                  <Avatar a={{ ...(avatar || {}), [r.k]: r.v }} />
                  {locked ? <LockMark /> : <RewardMark />}
                </span>
                <b>{r.name}</b>
                <small>{metro ? 'Stamp' : 'Medal'} {r.level}</small>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
