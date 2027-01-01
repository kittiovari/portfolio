/*
  Csoportteljesítmény az óratervezőben (tanári, magyar nyelvű jegyzet).
  Az adat NEM a kódban van: a tanár tölti fel egy JSON-fájlban (Class settings → Units & tests),
  és a csoport titkosított adatában tárolódik:
    doc.insight = {
      kind: 'kp-insight', v: 1, made: 'YYYY-MM-DD',
      units: { '5': { title, grammar, vocab, skills, obs: [{ ok, t }], fast, slow,
                      areas: [{ name, level: 'high' | 'mid' | 'low', skill, evidence, todo }] } },
      profile: { n, groups: [{ id, label, items: [{ label, count }] }] },
    }
  A projektoron (bemutató nézet) soha nem jelenik meg.
*/
import { useRef, useState } from 'react'
import { Sheet } from './ui.jsx'
import { Art } from './art.jsx'
import { unitOn } from './quizlet.js'

const SKILLS = ['grammar', 'vocabulary', 'reading', 'listening', 'speaking', 'writing']
const SKILL_HU = { grammar: 'Nyelvtan', vocabulary: 'Szókincs', reading: 'Reading', listening: 'Listening', speaking: 'Speaking', writing: 'Writing' }
const SKILL_EN = { grammar: 'Grammar', vocabulary: 'Vocabulary', reading: 'Reading', listening: 'Listening', speaking: 'Speaking', writing: 'Writing' }
const LEVEL = { high: 'Magas', mid: 'Közepes', low: 'Alacsony' }
const RANK = { high: 0, mid: 1, low: 2 }

// melyik unit az adott órán (a unit nevéből: „Unit 5 – …”)
export function unitNumOf(doc, lessonKey) {
  if (!lessonKey) return null
  const u = unitOn(doc, lessonKey.slice(0, 10))
  const m = /unit\s*(\d+)/i.exec(u?.name || '')
  return m ? m[1] : null
}
export function insightFor(doc, lessonKey) {
  const ins = doc?.insight
  if (!ins?.units) return null
  const unit = unitNumOf(doc, lessonKey)
  const brief = unit ? ins.units[unit] || null : null
  return brief || ins.profile ? { unit, brief, profile: ins.profile || null } : null
}
// a magas prioritású készségek (ezekhez keresünk elöl ötletet)
export function focusSkills(doc, lessonKey) {
  const b = insightFor(doc, lessonKey)?.brief
  if (!b?.areas) return []
  // legfeljebb kettő, a fájl sorrendjében (ott a unit saját anyaga áll elöl)
  return [...new Set(b.areas.filter((a) => a.level === 'high' && SKILLS.includes(a.skill)).map((a) => a.skill))].slice(0, 2)
}
export const focusLabel = (skills) => skills.map((s) => SKILL_EN[s]).join(', ')

// feltöltött fájl ellenőrzése: csak a várt mezők maradnak meg, minden szöveg sima szöveg
const txt = (s, n = 600) => (typeof s === 'string' ? s.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, n) : '')
export function cleanInsight(raw) {
  if (!raw || raw.kind !== 'kp-insight' || typeof raw.units !== 'object') throw new Error('Ez nem csoportteljesítmény-fájl (kp-insight).')
  const units = {}
  for (const [k, u] of Object.entries(raw.units || {})) {
    if (!/^\d{1,2}$/.test(k) || !u) continue
    units[k] = {
      title: txt(u.title, 120), grammar: txt(u.grammar, 300), vocab: txt(u.vocab, 200), skills: txt(u.skills, 300),
      fast: txt(u.fast, 300), slow: txt(u.slow, 300),
      obs: (u.obs || []).slice(0, 12).map((o) => ({ ok: Boolean(o.ok), t: txt(o.t, 400) })).filter((o) => o.t),
      areas: (u.areas || []).slice(0, 14).map((a) => ({ name: txt(a.name, 120), level: RANK[a.level] != null ? a.level : 'mid', skill: SKILLS.includes(a.skill) ? a.skill : '', evidence: txt(a.evidence, 400), todo: txt(a.todo, 400) })).filter((a) => a.name),
    }
  }
  const p = raw.profile
  const profile = p && Array.isArray(p.groups) ? {
    n: Number(p.n) || 0,
    groups: p.groups.slice(0, 6).map((g) => ({ id: txt(g.id, 20), label: txt(g.label, 40), items: (g.items || []).slice(0, 12).map((i) => ({ label: txt(i.label, 80), count: Number(i.count) || 0 })).filter((i) => i.label) })),
  } : null
  if (!Object.keys(units).length && !profile) throw new Error('A fájlban nincs unit-összesítő.')
  return { kind: 'kp-insight', v: 1, made: txt(raw.made, 10) || new Date().toISOString().slice(0, 10), units, profile }
}

// ── Fókusz-fiók a vizuális táblán ──
export function FocusSheet({ doc, lessonKey, onClose, onIdeas }) {
  const ins = insightFor(doc, lessonKey)
  const b = ins?.brief
  const areas = [...(b?.areas || [])].sort((x, y) => RANK[x.level] - RANK[y.level])
  const focus = focusSkills(doc, lessonKey)
  return (
    <Sheet title={ins?.unit ? `Unit ${ins.unit} – mire figyelj` : 'Csoportfókusz'} color="#6A4BC4" icon={<span className="cr-herotile"><Art name="bulb" className="cr-art" /></span>} onClose={onClose} wide side className="cr-ins">
      <p className="cr-ins__sub">Csak te látod – a kivetítőn nem jelenik meg. Forrás: a feltöltött csoportteljesítmény ({doc.insight?.made}).</p>
      {!b && <p className="cr-hint">Ehhez az órához (unithoz) nincs összesítő a feltöltött fájlban.</p>}
      {b && (<>
        {focus.length > 0 && onIdeas && (
          <button type="button" className="cr-ins__cta" onClick={onIdeas}><Art name="brain" className="cr-art" />Ötletek a fókuszhoz · {focus.map((s) => SKILL_HU[s]).join(', ')}</button>
        )}
        <div className="cr-ins__card c-lilac">
          <h4>Mit tanít a unit?</h4>
          <p><b>{b.title}</b></p>
          {b.grammar && <p>Nyelvtan: {b.grammar}</p>}
          {b.vocab && <p>Szókincs: {b.vocab}</p>}
          {b.skills && <p>{b.skills}</p>}
        </div>
        {areas.length > 0 && (
          <div className="cr-ins__areas">
            <h4>Mit kell erősíteni?</h4>
            <ul>{areas.map((a, i) => (
              <li key={i} className={`cr-ins__area l-${a.level}`}>
                <span className="cr-ins__lv">{LEVEL[a.level]}</span>
                <b>{a.name}</b>
                {a.evidence && <p className="cr-ins__ev">{a.evidence}</p>}
                {a.todo && <p className="cr-ins__todo">→ {a.todo}</p>}
              </li>
            ))}</ul>
          </div>
        )}
        {(b.fast || b.slow) && (
          <div className="cr-ins__pace">
            {b.slow && <div className="cr-ins__card c-rose"><h4>Több idő kell</h4><p>{b.slow}</p></div>}
            {b.fast && <div className="cr-ins__card c-mint"><h4>Gyorsabban mehet</h4><p>{b.fast}</p></div>}
          </div>
        )}
        {b.obs?.length > 0 && (
          <div className="cr-ins__card c-sky">
            <h4>Mit tud már a csoport?</h4>
            <ul className="cr-ins__obs">{b.obs.map((o, i) => <li key={i} className={o.ok ? 'is-ok' : 'is-bad'}>{o.t}</li>)}</ul>
          </div>
        )}
      </>)}
      {ins?.profile?.groups?.length > 0 && (
        <div className="cr-ins__card c-sun">
          <h4>Osztályprofil <small>· {ins.profile.n} fogalmazás alapján</small></h4>
          <div className="cr-ins__prof">{ins.profile.groups.map((g) => (
            <div key={g.id}><span>{g.label}</span>
              <ol>{[...g.items].sort((x, y) => y.count - x.count).slice(0, 3).map((it) => <li key={it.label}><b>{it.count}</b> {it.label}</li>)}</ol>
            </div>
          ))}</div>
        </div>
      )}
    </Sheet>
  )
}

// ── Feltöltés a beállításokban ──
export function InsightSettings({ doc, update }) {
  const [err, setErr] = useState('')
  const inp = useRef(null)
  const ins = doc.insight
  const load = async (f) => {
    setErr('')
    try {
      const clean = cleanInsight(JSON.parse(await f.text()))
      if (ins && !window.confirm('Lecseréled a korábban feltöltött csoportteljesítményt?')) return
      update((d) => ({ ...d, insight: clean }))
    } catch (e) { setErr(e instanceof SyntaxError ? 'A fájl nem olvasható (nem JSON).' : e.message) }
  }
  const units = ins ? Object.keys(ins.units || {}).sort((a, b) => a - b) : []
  return (
    <div className="cr-insset">
      <h3 className="cr-settings__h">Csoportteljesítmény <small className="cr-muted">· az óratervező fókusz-javaslataihoz · csak te látod</small></h3>
      {ins ? (
        <p>Feltöltve: <b>{ins.made}</b> · {units.length ? `Unit ${units.join(', ')}` : 'unit-összesítő nélkül'}{ins.profile ? ` · osztályprofil (${ins.profile.n} fogalmazás)` : ''}</p>
      ) : <p className="cr-muted">Tölts fel egy <code>kp-insight</code> JSON-fájlt: a táblán unitonként megmutatja, mit kell erősíteni, és az Ideas fiók ehhez keres elöl ötletet.</p>}
      <div className="cr-insset__acts">
        <input ref={inp} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) load(f) }} />
        <button type="button" className="cr-btn cr-btn--sm" onClick={() => inp.current?.click()}>{ins ? 'Új fájl feltöltése' : 'Fájl feltöltése'}</button>
        {ins && <button type="button" className="cr-link" onClick={() => { if (window.confirm('Törlöd a feltöltött csoportteljesítményt?')) update((d) => { const x = { ...d }; delete x.insight; return x }) }}>Törlés</button>}
      </div>
      {err && <p className="cr-error" role="alert">{err}</p>}
    </div>
  )
}
