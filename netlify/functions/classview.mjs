// GET /api/classview/:cls – az osztályoldal (diákok) csak olvasható nézete.
// A csoport jelszavával (language-<cls>) vagy tanári sütivel érhető el.
// ADATVÉDELEM: a szűrés itt, a szerveren történik – a közös jelszóval a diákok
// böngészőjébe NEM kerül ki: fejlesztendő (negatív) bejegyzés, jelenlét/hiányzás,
// személyes kód, nullázások. A saját, teljes riport csak a személyes kóddal
// érhető el (/api/studentview/:cls).
import { hasSession, json } from '../lib/security.mjs'
import { isClass, loadClass, withSchool, loadAvatars, mergeAvatars, loadRegistry } from '../lib/classroomStore.mjs'
import { taskMeta, publicExtra, isPersonal, allWorkEvents, loadAllWorkFast } from '../lib/studentWork.mjs'
import { publicTrack, trackIsOn } from '../../src/classroom/track.js'
import { privilegesOf } from '../lib/privileges.mjs'
import { quizletOn, unitOn, helpersOn, newestSet, upcomingTests, testLesson } from '../../src/classroom/quizlet.js'

const dayKey = (d = new Date()) => {
  const z = (n) => String(n).padStart(2, '0')
  // Magyar idő szerint (a szerver UTC-ben fut)
  const hu = new Date(d.toLocaleString('en-US', { timeZone: 'Europe/Budapest' }))
  return `${hu.getFullYear()}-${z(hu.getMonth() + 1)}-${z(hu.getDate())}`
}

// most, magyar idő szerint: 'YYYY-MM-DDTHH:MM'
const nowHU = (d = new Date()) => {
  const z = (n) => String(n).padStart(2, '0')
  const hu = new Date(d.toLocaleString('en-US', { timeZone: 'Europe/Budapest' }))
  return `${hu.getFullYear()}-${z(hu.getMonth() + 1)}-${z(hu.getDate())}T${z(hu.getHours())}:${z(hu.getMinutes())}`
}

const SKILL_TAG ={ R: 'reading', L: 'listening', S: 'speaking', W: 'writing', G: 'grammar', V: 'vocabulary' }
const normItem = (it) => (it.aim !== undefined ? it : {
  id: it.id, minutes: it.minutes ?? 5, aim: it.title || it.text || '', activity: it.note || '', org: '', equipment: '',
  tags: [...(it.kind === 'warmup' ? ['warmer'] : it.kind === 'homework' ? ['homework'] : []), ...(it.skills || []).map((x) => SKILL_TAG[x]).filter(Boolean)],
  resources: it.resources || [], done: Boolean(it.done),
})
const hasContent = (it) => Boolean((it.aim || '').trim() || (it.activity || '').trim() || it.resources?.length)
const cleanRes = (r) => (r.type === 'file'
  ? { id: r.id, type: 'file', fileId: r.fileId, name: r.name, mime: r.mime, size: r.size }
  : { id: r.id, type: 'link', url: r.url, name: r.name })


// rövidített napon a rövidített csengetési rend szerinti kezdés
const NORMAL = ['07:05', '07:50', '08:45', '09:40', '10:35', '11:40', '12:45', '13:35', '14:25', '15:15']
const SHORT = ['07:10', '07:50', '08:35', '09:20', '10:05', '10:50', '11:45', '12:40', '13:20', '14:00']

export default async (req, context) => {
  if (req.method !== 'GET') return json(405, { error: 'method' }, { Allow: 'GET' })
  const cls = context?.params?.cls
  if (!(await isClass(cls))) return json(404, { error: 'class' })
  if (!hasSession(req, `language-${cls}`) && !hasSession(req, 'teacher')) return json(401, { error: 'locked' })

  try {
    const doc = mergeAvatars(await withSchool(await loadClass(cls)), await loadAvatars(cls))
    if (!doc) return json(200, { students: [], events: [], groups: [], deskmates: [], lessons: [], plan: { title: '', items: [] }, directions: [] }, { Vary: 'Cookie' })

    const students = (doc.students || []).map((s) => ({ id: s.id, first: s.first, last: s.last, ...(s.nick?.trim() ? { nick: s.nick.trim() } : {}), avatar: s.avatar }))
    const ids = new Set(students.map((s) => s.id))
    // a közös jelszóval semmilyen pontadat nem megy ki (osztályösszesítő sem):
    // mindenki csak a saját eredményét látja, a személyes kódjával (/api/studentview)
    const events = []
    const today = dayKey()
    // csoportok csak arra a napra érvényesek, amikor készültek
    const groups = []
    const deskmates = []
    // a legutóbbi óra dobogósai (a nap legtöbb pontját gyűjtők, holtversenyben közös fokon) – csak a
    // helyezés és a név megy ki, pontszám nem (a pontokat mindenki csak a saját kódjával látja)
    const podium = (() => {
      const byDay = new Map()
      for (const e of doc.events || []) {
        if (!ids.has(e.s)) continue
        const d = dayKey(new Date(e.t))
        if (d > today) continue
        const t = byDay.get(d) || {}
        t[e.s] = (t[e.s] || 0) + (Number(e.v) || 0)
        byDay.set(d, t)
      }
      for (const day of [...byDay.keys()].sort().reverse()) {
        const groups = new Map()
        for (const [id, v] of Object.entries(byDay.get(day))) if (v > 0) groups.set(v, [...(groups.get(v) || []), id])
        if (!groups.size) continue
        const places = [...groups.entries()].sort((a, b) => b[0] - a[0]).slice(0, 3).map(([, list], i) => ({ place: i + 1, ids: list }))
        return { day, places }
      }
      return null
    })()
    // az új pontrendszer pályája (ha a csoportnál be van kapcsolva): mindenki látja, ki hol tart a vonalon –
    // de csak a pozíciót, a célba érések számát és a futambeli jokereket (hiányzó házi, sárga lap NEM)
    let track = null
    if (trackIsOn(doc)) {
      try {
        const work = await loadAllWorkFast(cls, [...ids], { budgetMs: 2500 }).catch(() => ({}))
        track = publicTrack(doc, [...(doc.events || []).filter((e) => e.src !== 'x' && ids.has(e.s)), ...allWorkEvents(doc, work)])
      } catch (err) { console.error('track failed', cls, err?.message) }
    }
    const skills = [...(doc.skills?.positive || []), ...(doc.skills?.negative || [])].map((k) => ({ id: k.id, key: k.key, name: k.name, icon: k.icon, value: k.value }))

    // Minden betervezett óra (a tanév idővonala), a házi-ellenőrzés az előző óra házijából
    const plansAll = { ...Object.fromEntries(Object.entries(doc.today || {}).map(([k, v]) => [k, { title: '', items: v }])), ...(doc.plans || {}) }
    const keys = Object.keys(plansAll).filter((k) => plansAll[k]?.items?.length).sort()
    const prevHwOf = (key) => {
      for (const k of keys.filter((x) => x < key).reverse()) {
        const hw = (plansAll[k].items || []).map(normItem).filter((it) => !it.auto && it.tags?.includes('homework') && hasContent(it))
        if (hw.length) return hw
      }
      return []
    }
    const shortDays = doc.shortDays || []
    const lessonOf = (key) => {
      const p = plansAll[key]
      const prevHw = prevHwOf(key)
      const keep = (it) => (it.role === 'attendance' || it.moved ? false
        : it.role === 'reflection' ? true
          : it.auto === 'hwreview' || it.role === 'hwreview' ? prevHw.length > 0 || Boolean(it.forced)
            : (!it.role || hasContent(it)))
      const resolve = (it) => ((it.auto === 'hwreview' || it.role === 'hwreview') && prevHw.length ? {
        ...it,
        aim: `Homework review: ${prevHw.map((h) => h.aim).filter(Boolean).join(' · ') || 'homework'}`,
        activity: prevHw.map((h) => h.activity).filter(Boolean).join('\n'),
        equipment: prevHw.map((h) => h.equipment).filter(Boolean).join(', '),
        resources: prevHw.flatMap((h) => h.resources || []),
      } : it)
      const date = key.slice(0, 10)
      const keyTime = key.includes('@') ? key.split('@')[1] : null
      const pIdx = keyTime ? NORMAL.indexOf(keyTime) : -1
      return {
        key, date,
        time: keyTime && pIdx >= 0 && shortDays.includes(date) ? SHORT[pIdx] : keyTime,
        period: pIdx,
        title: String(p.title || ''),
        // a Warmerből (fix lépés vagy warmer-címkés feladat) a diákok csak a címet látják – a részletek nem mennek ki
        items: (p.items || []).map(normItem).filter(keep).map(resolve)
          .map((it) => (it.role === 'warmer' || it.tags?.includes('warmer') ? { ...it, activity: '', equipment: '', resources: [] } : it))
          .filter((it) => !(it.role === 'warmer' || it.tags?.includes('warmer')) || (it.aim || '').trim())
          .map((it) => ({
          id: it.id, role: it.role || undefined, minutes: Number(it.minutes) || 0, aim: it.aim || '', activity: it.activity || '', org: it.org || '', equipment: it.equipment || '',
          tags: it.tags || [], done: Boolean(it.done), resources: (it.resources || []).map(cleanRes),
          // szorgalmi feladat: csak a kérdések száma és típusa – a megoldókulcs SOSEM megy ki
          // megoldókulcs nélküli (csak fotós / órán bemutatható) szorgalmi is kimegy
          ...(it.role === 'extra' ? { task: taskMeta(it.xt) } : {}),
        })),
      }
    }
    // A diákok csak a már elkezdődött órák tervét látják; a jövőbeli óráknak csak az időpontja megy ki
    // (a házi határidejéhez és a szódolgozat-rendhez kell), a tartalma nem.
    const now = nowHU()
    const started = (l) => (l.time ? `${l.date}T${l.time}` : l.date) <= now
    const allLessons = keys.map(lessonOf).filter((l) => l.items.length)
    const lessons = allLessons.map((l) => (started(l) ? l : { key: l.key, date: l.date, time: l.time, period: l.period, title: '', items: [], upcoming: true }))
    const next = [...lessons].reverse().find((l) => !l.upcoming) || null

    return json(200, {
      students, events, groups, deskmates, skills, lessons, podium,
      calendar: doc.calendar || {}, units: doc.units || [], shortDays,
      // az új pontrendszer: témája és kezdete (pontadatot nem tartalmaz)
      trackTheme: doc.trackTheme || null, trackFrom: Number.isFinite(doc.trackFrom) ? doc.trackFrom : null, trackLive: trackIsOn(doc), track,
      // kompatibilitás: a legutóbbi megtartott (vagy éppen zajló) óra
      plan: next ? { title: next.title, items: next.items } : { title: '', items: [] },
      planKey: next?.key || null, planDate: next?.date || null, planTime: next?.time || null, isToday: next?.date === today,
      directions: doc.directions || [],
      avatarTheme: doc.avatarTheme || 'monsters',
      label: (await loadRegistry()).find((c) => c.id === cls)?.label || cls.toUpperCase(),
      // önálló szorgalmik (a tanári szekcióból) – csak a határidőn belüliek; a kulcs sosem megy ki
      // az összes (aktuális + archív) önálló szorgalmi; az aktualitást a task.current jelzi
      // az egyénileg kiosztott szorgalmi NEM megy ki a közös jelszóval – csak a címzett saját (kódos) nézetébe
      extraTasks: (doc.extras || []).filter((e) => ((e.aim || '').trim() || e.xt) && !isPersonal(e)).map((e) => publicExtra(e)),
      // a kiváltság-menü (nem személyes adat): név, ár, ikon
      privileges: privilegesOf(doc),
      // Quizlet: link, az aktuális felelős(ök) és a legújabb szókészlet dátuma; dolgozatok és szódolgozat-rend
      ...(quizletOn(doc) ? (() => {
        const q = doc.quizlet
        const u = unitOn(doc, today)
        const set = newestSet(doc, today)
        const https = (x) => (/^https:\/\//.test(x || '') ? x : '')
        return { quizlet: {
          url: https(q.url), helpers: helpersOn(doc, today),
          unit: u ? { name: String(u.name || '').slice(0, 80), from: u.from, to: u.to || u.from } : null,
          lastSet: set?.at || null, lastSetTitle: set ? String(set.unit.name || '').slice(0, 80) : '', lastSetUrl: set ? https(set.url) : '',
        } }
      })() : {}),
      tests: upcomingTests(doc, today, 12).map((t) => { const l = testLesson(doc, t); return { id: t.id, date: t.date, kind: t.kind || 'test', title: String(t.title || '').slice(0, 80), ...(l ? { period: l.period, time: l.time } : {}) } }),
      vocabQuiz: doc.vocabQuiz?.mode && doc.vocabQuiz.mode !== 'off' ? { mode: doc.vocabQuiz.mode, weekday: Number(doc.vocabQuiz.weekday) || 1 } : null,
    }, { Vary: 'Cookie' })
  } catch (err) {
    console.error('classview failed', cls, err?.message)
    // rövid ok (diákadat nélkül), hogy a hiba a böngészőből is látható legyen
    return json(500, { error: 'store', reason: String(err?.message || err).slice(0, 160) })
  }
}

export const config = { path: '/api/classview/:cls' }
