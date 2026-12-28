import { useMemo } from 'react'
import Avatar from './Avatar.jsx'
import { STEPS, fmtSteps } from './track.js'
import { STATIONS, Stamp, MedalIcon, cityOf, raceOf } from './trackboard.jsx'
import { TrackCell } from './tracklanes.jsx'
import './track.css'
import { StarMark, CrownIcon, CardMark, HwIcon, SparkIcon, FreeHwIcon } from './trackicons.jsx'
import { skillOf, skillSummary, totalOf } from './results.js'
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
          : <button key={x.id} type="button" className={`cr-next__item is-${x.tone || 'plain'}`} onClick={x.onClick}>{inner}</button>
      })}
    </nav>
  )
}

// a saját sor legfelül, alatta a legközelebbiek (a szerver csak őket küldi el: pozíció, célba érések, avatar)
export function NearRace({ st, avatar, near = [], metro, onRules }) {
  const total = (x) => x.finishes * STEPS + x.pos
  const others = [...near].sort((a, b) => total(b) - total(a))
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
        <small>{metro ? <>{STATIONS[0]} → {STATIONS[STEPS]}</> : <>Start → Finish</>} · you and the classmates closest to you</small>
        {onRules && <button type="button" className="cr-link cr-near__rules" onClick={onRules}>How it works</button>}
      </header>
      <ol className="cr-near__list">
        <Row x={{ pos: st.pos, finishes: st.finishes, avatar }} me />
        {others.map((x, i) => <Row key={i} x={x} i={i} />)}
      </ol>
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
        <span><StarMark on /><b>{pct(likes)}%</b><small>classwork 👍 · {likes} of {n} lessons</small></span>
        {hwAll > 0 && <span><HwIcon state="done" /><b>{Math.round((hwDone / hwAll) * 100)}%</b><small>homework done · {hwDone} of {hwAll}</small></span>}
        <span><CrownIcon on /><b>{st.excels || 0}</b><small>excellence</small></span>
        <span><CardMark on /><b>{st.cardCount || 0}</b><small>yellow cards now</small></span>
      </div>
      <ol className="cr-log__list">
        {rows.slice(0, 12).map((r) => (
          <li key={r.l} className={r.frozen ? 'is-frozen' : ''}>
            <span className="cr-log__d">{fmtD(dayOf(r.l))}</span>
            <span className="cr-log__marks">
              <span title="Classwork 👍" className={r.lesson ? '' : 'is-off'}><StarMark on={r.lesson} /></span>
              <span title={r.hw ? `Homework: ${r.hw}` : 'No homework checked'} className={r.hw ? '' : 'is-off'}><HwIcon state={r.hw || 'off'} /></span>
              {r.extra > 0 && <span title="Extra work"><SparkIcon on />{r.extra > 1 && <i>×{r.extra}</i>}</span>}
              {r.excel > 0 && <span title="Excellence"><CrownIcon on /></span>}
              {r.cards > 0 && <span title={`${r.cards} yellow card${r.cards > 1 ? 's' : ''}`}><CardMark on />{r.cards > 1 && <i>×{r.cards}</i>}</span>}
              {r.frozen && <em>❄ frozen</em>}
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}

// tesztek: konkrét pontszámok készségenként; fölötte a fejlesztendő terület (a leggyengébb készség)
export function TestResults({ results = [] }) {
  const sum = useMemo(() => skillSummary(results), [results])
  const focus = sum.length > 1 ? sum[0] : null
  return (
    <section className="cr-sh__block cr-tres" aria-label="Tests and feedback">
      <h3 className="cr-sh__h">Tests &amp; feedback</h3>
      {!results.length ? <p className="cr-muted">No test results yet – they appear here after your teacher adds them.</p> : (
        <>
          {focus && (
            <div className="cr-tres__focus" style={{ '--sk': skillOf(focus.skill).color }}>
              <small>Focus on</small>
              <b>{skillOf(focus.skill).label}</b>
              <span>{fmtPts(focus.score)} / {focus.max} · {Math.round(focus.pct * 100)}% across your tests – your strongest: <b>{skillOf(sum[sum.length - 1].skill).label}</b> ({Math.round(sum[sum.length - 1].pct * 100)}%)</span>
            </div>
          )}
          <ul className="cr-tres__tests">
            {results.map((t) => {
              const tot = totalOf(t)
              const weakest = [...t.parts].filter((p) => p.score != null && p.max).sort((a, b) => a.score / a.max - b.score / b.max)[0]
              return (
                <li key={t.id} className="cr-tres__test">
                  <header>
                    <b>{t.name}</b>
                    {t.date && <small>{fmtD(t.date)}</small>}
                    <span className="cr-tres__tot">{fmtPts(tot.score)}<small>/{tot.max}</small> · {tot.max ? Math.round((tot.score / tot.max) * 100) : 0}%</span>
                  </header>
                  <ul className="cr-tres__parts">
                    {t.parts.map((p) => {
                      const k = skillOf(p.skill)
                      const w = p.score == null || !p.max ? 0 : p.score / p.max
                      return (
                        <li key={p.id} className={weakest && p.id === weakest.id ? 'is-weak' : ''} style={{ '--sk': k.color, '--w': w }}>
                          <span className="cr-tres__lbl">{p.label}</span>
                          <span className="cr-tres__bar"><i /></span>
                          <b>{p.score == null ? '–' : fmtPts(p.score)}<small>/{p.max}</small></b>
                        </li>
                      )
                    })}
                  </ul>
                  {t.note && <p className="cr-tres__note">{t.note}</p>}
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
