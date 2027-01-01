import { useMemo } from 'react'
import Avatar from './Avatar.jsx'
import { Art } from './art.jsx'
import { STEPS, fmtSteps } from './track.js'
import { STATIONS, Stamp, MedalIcon, cityOf, raceOf } from './trackboard.jsx'
import { TrackCell } from './tracklanes.jsx'
import './track.css'
import { StarMark, CrownIcon, CardMark, HwIcon, SparkIcon, FreeHwIcon } from './trackicons.jsx'
import { skillOf, skillSummary, totalOf } from './results.js'
export { skillSummary }
import './studenthome.css'

/*
  A diák saját kezdőlapjának részei (a személyes kóddal belépve):
    UpNext      – kompakt, fontossági sorrendben: free homework, házi, dolgozat, szorgalmi, legutóbbi óra, Quizlet
    NearRace    – a pálya: ő legfelül, alatta csak a hozzá legközelebb álló néhány diák, homályosan, név nélkül
    LessonLog   – órai munka órákra bontva (👍, házi, kiválóság, sárga lap)
    TestResults – a tesztek és felmérők konkrét eredményei, a fejlesztendő terület kiemelve
*/

// items: [{ id, tone: 'urgent'|'soon'|'', icon, label, sub, onClick?, href? }] – a hívó sorrendben adja (prioritás)
export function UpNext({ items }) {
  if (!items.length) return null
  return (
    <nav className="cr-next" aria-label="Up next">
      {items.map((x) => {
        const inner = (<><span className="cr-next__ic">{x.icon}</span><span className="cr-next__txt"><b>{x.label}</b>{x.sub && <small>{x.sub}</small>}</span></>)
        return x.href
          ? <a key={x.id} className={`cr-next__item is-${x.tone || 'plain'}`} href={x.href} target="_blank" rel="noopener noreferrer">{inner}</a>
          : x.onClick
            ? <button key={x.id} type="button" className={`cr-next__item is-${x.tone || 'plain'}`} onClick={x.onClick}>{inner}</button>
            : <div key={x.id} className={`cr-next__item is-${x.tone || 'plain'}`}>{inner}</div>
      })}
    </nav>
  )
}

// a saját sor legfelül, alatta a legközelebbiek (a szerver csak őket küldi el: pozíció, célba érések, avatar)
export function NearRace({ st, avatar, metro, onRules }) {
  // ugyanaz a pálya, mint a tanári oldalon: metrókocsi az állomások között, vagy futópálya
  const Row = ({ x, me = false, i }) => (
    <li className={`cr-near__row ${me ? 'is-me' : 'is-other'}`}>
      <span className="cr-near__lvl" title={`${metro ? 'Stamps' : 'Medals'}: ${x.finishes}`}>{x.finishes ? `×${x.finishes}` : ''}</span>
      <TrackCell className="cr-lane__track cr-near__lane" pct={Math.min(100, (x.pos / STEPS) * 100)} fin={x.finishes || 0} metro={metro}>
        <i className="cr-lane__rail" />
        <i className="cr-lane__done" />
        {metro && <span className="cr-lane__stops">{Array.from({ length: STEPS + 1 }, (_, k) => <i key={k} style={{ '--x': k / STEPS }} className={k <= x.pos ? 'is-past' : ''} />)}</span>}
        <span className="cr-lane__me">
          {metro ? <span className="cr-lane__car"><span className="cr-lane__win"><Avatar a={x.avatar} /></span><i className="cr-lane__door" /></span> : <Avatar a={x.avatar} />}
        </span>
      </TrackCell>
      {me ? <span className="cr-near__pos cr-near__mine"><span className="cr-near__goal" title={metro ? 'Next stamp at the end of the line' : 'Next medal at the finish'}>{metro ? <Stamp city={cityOf((x.finishes || 0) + 1)} small /> : <MedalIcon race={raceOf((x.finishes || 0) + 1)} className="cr-lane__medal" />}</span><b>{fmtSteps(x.pos)}<small>/{STEPS}</small></b></span> : <span className="cr-near__pos" aria-label={x.ahead ? 'ahead of you' : 'behind you'}>{x.ahead ? '▲' : '▼'}</span>}
      {!me && <span className="sr-only">Classmate {i + 1}</span>}
    </li>
  )
  return (
    <section className={`cr-near cr-near--${metro ? 'metro' : 'run'} cr-lanes--${metro ? 'metro' : 'run'}`} aria-label={metro ? 'Our line' : 'Our race'}>
      <header className="cr-near__head">
        <h3>{metro ? 'Our line' : 'Our race'}</h3>
        <small>{metro ? <>{STATIONS[0]} → {STATIONS[STEPS]}</> : <>Start → Finish</>}</small>
        {onRules && <button type="button" className="cr-link cr-near__rules" onClick={onRules}>How it works</button>}
      </header>
      <ol className="cr-near__list">
        <Row x={{ pos: st.pos, finishes: st.finishes, avatar }} me />
      </ol>
      <p className="cr-near__now">
        {metro ? (
          <><span className="cr-near__seg"><span className="cr-near__roundel" aria-hidden="true"><i /></span>Now at <b>{STATIONS[Math.min(STEPS, Math.floor(st.pos))]}</b></span>
            {st.pos < STEPS && <span className="cr-near__seg cr-near__next">Next stop: <b>{STATIONS[Math.min(STEPS, Math.floor(st.pos) + 1)]}</b></span>}</>
        ) : <><Art name="shoe" className="cr-art cr-art--xs" /> <b>{fmtSteps(st.pos)} km</b> of {STEPS} · {fmtSteps(Math.max(0, STEPS - st.pos))} km to the finish</>}
      </p>
    </section>
  )
}

const dayOf = (l) => String(l || '').slice(0, 10)
const fmtD = (d) => new Date(`${d}T12:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

// órai munka órákra bontva – a legutóbbi 12 óra, alatta összesítés
export function LessonLog({ st }) {
  const rows = useMemo(() => {
    const by = new Map()
    for (const x of st.history || []) {
      if (!x.l) continue
      const r = by.get(x.l) || { l: x.l, lesson: false, hw: null, excel: 0, cards: 0, extra: 0, frozen: false }
      if (x.kind === 'lesson') r.lesson = true
      if (x.kind === 'hw') r.hw = x.perfect ? 'perfect' : 'done'
      if (x.kind === 'nohw') r.hw = 'missing'
      if (x.kind === 'bonus' && (x.v > 0 || x.cancel)) r.excel += 1
      if (x.kind === 'card') r.cards = Math.max(r.cards, x.n || 1)
      if (x.kind === 'joker') r.extra += 1
      if (x.frozen) r.frozen = true
      by.set(x.l, r)
    }
    return [...by.values()].sort((a, b) => String(b.l).localeCompare(String(a.l)))
  }, [st])
  if (!rows.length) return null
  const n = rows.length
  const pct = (k) => Math.round((k / n) * 100)
  const likes = rows.filter((r) => r.lesson).length
  const hwDone = rows.filter((r) => r.hw === 'done' || r.hw === 'perfect').length
  const hwAll = rows.filter((r) => r.hw).length
  return (
    <section className="cr-sh__block cr-log" aria-label="Class performance">
      <h3 className="cr-sh__h">Class performance</h3>
      <div className="cr-log__sum">
        <span><StarMark on /><b>{pct(likes)}%</b><small>classwork · {likes} of {n} lessons</small></span>
        {hwAll > 0 && <span><HwIcon state="done" /><b>{Math.round((hwDone / hwAll) * 100)}%</b><small>homework done · {hwDone} of {hwAll}</small></span>}
        <span><CrownIcon on /><b>{st.excels || 0}</b><small>excellence</small></span>
        <span><CardMark on /><b>{st.cardCount || 0}</b><small>yellow cards now</small></span>
      </div>
      <ol className="cr-log__list">
        {rows.slice(0, 12).map((r) => (
          <li key={r.l} className={r.frozen ? 'is-frozen' : ''}>
            <span className="cr-log__d">{fmtD(dayOf(r.l))}</span>
            <span className="cr-log__marks">
              <span title="Classwork" className={r.lesson ? '' : 'is-off'}><StarMark on={r.lesson} /></span>
              <span title={r.hw ? `Homework: ${r.hw}` : 'No homework checked'} className={r.hw ? '' : 'is-off'}><HwIcon state={r.hw || 'off'} /></span>
              {r.extra > 0 && <span title="Extra work"><SparkIcon on />{r.extra > 1 && <i>×{r.extra}</i>}</span>}
              {r.excel > 0 && <span title="Excellence"><CrownIcon on /></span>}
              {r.cards > 0 && <span title={`${r.cards} yellow card${r.cards > 1 ? 's' : ''}`}><CardMark on />{r.cards > 1 && <i>×{r.cards}</i>}</span>}
              {r.frozen && <em><Art name="snow" className="cr-art cr-art--xs" /> frozen</em>}
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}

// tesztek: konkrét pontszámok készségenként; fölötte a fejlesztendő terület (a leggyengébb készség)
// kör alakú százalékjelző (matrica) – a csapat többi illusztrációjához illő vonalvastagsággal
function Ring({ pct, color, size = 58 }) {
  const r = 22, c = 2 * Math.PI * r
  return (
    <span className="cr-tres__ring" style={{ width: size, height: size }}>
      <svg viewBox="0 0 54 54" aria-hidden="true">
        <circle cx="27" cy="27" r={r} className="bg" />
        <circle cx="27" cy="27" r={r} className="fg" style={{ stroke: color, strokeDasharray: c, strokeDashoffset: c * (1 - Math.max(0, Math.min(1, pct))) }} />
      </svg>
      <b>{Math.round(pct * 100)}<small>%</small></b>
    </span>
  )
}
const SKILL_TIP = {
  grammar: 'Try a Grammar extra task – one rule, ten sentences.',
  vocabulary: 'Make a Quizlet set with the words you keep forgetting.',
  reading: 'Read one short English article a week and note 3 new words.',
  listening: 'Watch a short English video and write down what you heard.',
  writing: 'Write a short text and use the linkers from the lesson.',
  speaking: 'Record yourself for one minute – then listen back.',
}
export function TestResults({ results = [], extras = [], onOpen = null }) {
  const sum = useMemo(() => skillSummary(results), [results])
  const focus = sum.length > 1 ? sum[0] : null
  const best = sum.length > 1 ? sum[sum.length - 1] : null
  return (
    <section className="cr-sh__block cr-tres" aria-label="Tests and feedback">
      <h3 className="cr-sh__h">Tests &amp; feedback</h3>
      {!results.length ? <p className="cr-muted">No test results yet – they appear here after your teacher adds them.</p> : (
        <>
          {focus && (
            <div className="cr-tres__hero">
              <div className="cr-tres__focus" style={{ '--sk': skillOf(focus.skill).color }}>
                <span className="cr-tres__art"><Art name={focus.skill} className="cr-art" /></span>
                <div>
                  <small>Your next goal</small>
                  <b>{skillOf(focus.skill).label}</b>
                  <p>{SKILL_TIP[focus.skill] || 'Practise this a little every week.'}</p>
                  {(() => {
                    const pick = extras.find((x) => (x.item.task?.skills || []).includes(focus.skill))
                    return pick && onOpen ? (
                      <button type="button" className="cr-tres__try" onClick={() => onOpen(pick)}>
                        <Art name="extra_hw" className="cr-art" />Try this: <b>{pick.item.aim || 'Extra task'}</b>{pick.item.task?.gain ? <em>{pick.item.task.gain === 0.5 ? '+½' : '+1'}</em> : null}
                      </button>
                    ) : null
                  })()}
                </div>
                <Ring pct={focus.pct} color={skillOf(focus.skill).color} size={70} />
              </div>
              <div className="cr-tres__best" style={{ '--sk': skillOf(best.skill).color }}>
                <span className="cr-tres__art is-sm"><Art name={best.skill} className="cr-art" /></span>
                <div><small>Your superpower</small><b>{skillOf(best.skill).label}</b></div>
                <Ring pct={best.pct} color={skillOf(best.skill).color} size={54} />
              </div>
            </div>
          )}
          <ul className="cr-tres__tests">
            {results.map((t, n) => {
              const tot = totalOf(t)
              const weakest = [...t.parts].filter((p) => p.score != null && p.max).sort((a, b) => a.score / a.max - b.score / b.max)[0]
              return (
                <li key={t.id} className="cr-tres__test" style={{ '--tilt': `${[-0.6, 0.5, -0.3, 0.7][n % 4]}deg` }}>
                  <header>
                    <div>
                      <b>{t.name}</b>
                      {t.date && <small>{fmtD(t.date)}</small>}
                    </div>
                    <span className="cr-tres__tot"><Ring pct={tot.max ? tot.score / tot.max : 0} color="#2E8B57" size={56} /><small>{fmtPts(tot.score)}/{tot.max}</small></span>
                  </header>
                  <ul className="cr-tres__parts">
                    {t.parts.map((p) => {
                      const k = skillOf(p.skill)
                      const w = p.score == null || !p.max ? 0 : p.score / p.max
                      return (
                        <li key={p.id} className={weakest && p.id === weakest.id && t.parts.length > 1 ? 'is-weak' : ''} style={{ '--sk': k.color, '--w': w }}>
                          <span className="cr-tres__art is-xs"><Art name={p.skill} className="cr-art" /></span>
                          <span className="cr-tres__lbl">{p.label}</span>
                          <span className="cr-tres__bar"><i /></span>
                          <b>{p.score == null ? '–' : fmtPts(p.score)}<small>/{p.max}</small></b>
                        </li>
                      )
                    })}
                  </ul>
                  {t.note && <p className="cr-tres__note"><Art name="chat" className="cr-art cr-art--xs" />{t.note}</p>}
                </li>
              )
            })}
          </ul>
        </>
      )}
    </section>
  )
}
const fmtPts = (n) => (Number.isInteger(n) ? String(n) : String(Math.round(n * 10) / 10).replace('.5', '½'))

export { FreeHwIcon }
