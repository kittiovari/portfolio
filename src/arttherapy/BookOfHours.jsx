import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLanguage } from '../i18n/LanguageContext.jsx'
import PasswordModal from '../components/PasswordModal.jsx'
import { CALENDARIUM, MONTH_IDS, MONTH_YEAR, TYPE_IDS, currentMonth } from './calendarium.js'
import { LABOR_ICON, TYPE_ICON, Search, Plus, Lock, Close, Pencil, Trash, ImageIcon, LinkIcon, Vine } from './HoursIcons.jsx'
import './BookOfHours.css'

/*
  Hóráskönyv – kereshető, bővíthető gyűjtemény (AFMMT, 2026/27. I. félév).
  - Olvasás: a művészetterápia jelszavával (a terület sütije).
  - Hozzáadás/szerkesztés: csak a tanári (saját) jelszóval – a szerver ellenőrzi.
  Hónaponként: kalendárium (hagyományos anyag) + a gyűjtemény elemei.
*/

const L = {
  hu: {
    eyebrow: 'A művészet mibenléte és története',
    title: 'Hóráskönyv',
    period: '2026. szeptember – 2027. január',
    author: 'Horváthné Óvári Kitti',
    intro: 'Hónapról hónapra gyűjtött ihletanyag: műalkotások, hagyományok, mítoszok, ünnepek, saját alkotások és reflexiók.',
    search: 'Keresés címben, alkotóban, jegyzetben…',
    all: 'Mind',
    allTypes: 'Minden típus',
    add: 'Új elem',
    edit: 'Szerkesztés',
    editHint: 'Szerkesztéshez a saját (tanári) jelszavad kell.',
    ownerTitle: 'Hóráskönyv szerkesztése',
    now: 'Most',
    calendar: 'Kalendárium',
    labor: 'A hónap munkája',
    myth: 'Mitológiai szál',
    feasts: 'Ünnepek, jeles napok',
    emptyMonth: 'Ebben a hónapban még nincs elem.',
    addHere: 'Hozzáadás ehhez a hónaphoz',
    noResults: 'Nincs találat.',
    results: (n) => `${n} találat`,
    count: (n) => `${n} elem`,
    loading: 'Betöltés…',
    loadError: 'A gyűjteményt most nem sikerült betölteni.',
    retry: 'Újra',
    types: { artwork: 'Műalkotás', tradition: 'Hagyomány', myth: 'Mitológia', feast: 'Ünnep', own: 'Saját alkotás', reflection: 'Reflexió' },
    form: {
      newTitle: 'Új elem', editTitle: 'Elem szerkesztése',
      month: 'Hónap', type: 'Típus', title: 'Cím', creator: 'Alkotó / forrás', when: 'Idő / keletkezés',
      text: 'Jegyzet, leírás, reflexió', link: 'Link (nem kötelező)', image: 'Kép',
      addImage: 'Kép kiválasztása', changeImage: 'Másik kép', removeImage: 'Kép eltávolítása',
      save: 'Mentés', saving: 'Mentés…', cancel: 'Mégse',
      titlePh: 'pl. Szeptember – szüret', creatorPh: 'pl. Limbourg fivérek', whenPh: 'pl. 1412–1416 k.',
      required: 'A cím kötelező.', saveError: 'A mentés nem sikerült.', imageError: 'A képet nem sikerült feltölteni (max. 5 MB, JPG/PNG/WebP/GIF).',
    },
    del: 'Törlés', confirmDel: 'Biztosan törlöd ezt az elemet? A hozzá tartozó kép is törlődik, és ez nem vonható vissza.',
    close: 'Bezárás', open: 'Megnyitás',
  },
  en: {
    eyebrow: 'The nature and history of art',
    title: 'Book of Hours',
    period: 'September 2026 – January 2027',
    author: 'Kitti H. Óvári',
    intro: 'Inspiration gathered month by month: artworks, traditions, myths, feasts, my own pieces and reflections.',
    search: 'Search titles, creators, notes…',
    all: 'All',
    allTypes: 'All types',
    add: 'New item',
    edit: 'Edit',
    editHint: 'Editing needs your own (teacher) password.',
    ownerTitle: 'Edit the Book of Hours',
    now: 'Now',
    calendar: 'Calendar',
    labor: 'Labour of the month',
    myth: 'Mythological thread',
    feasts: 'Feasts and notable days',
    emptyMonth: 'Nothing here yet for this month.',
    addHere: 'Add to this month',
    noResults: 'No results.',
    results: (n) => `${n} result${n === 1 ? '' : 's'}`,
    count: (n) => `${n} item${n === 1 ? '' : 's'}`,
    loading: 'Loading…',
    loadError: 'The collection could not be loaded right now.',
    retry: 'Retry',
    types: { artwork: 'Artwork', tradition: 'Tradition', myth: 'Mythology', feast: 'Feast', own: 'Own work', reflection: 'Reflection' },
    form: {
      newTitle: 'New item', editTitle: 'Edit item',
      month: 'Month', type: 'Type', title: 'Title', creator: 'Creator / source', when: 'Date / period',
      text: 'Notes, description, reflection', link: 'Link (optional)', image: 'Image',
      addImage: 'Choose image', changeImage: 'Replace image', removeImage: 'Remove image',
      save: 'Save', saving: 'Saving…', cancel: 'Cancel',
      titlePh: 'e.g. September – grape harvest', creatorPh: 'e.g. Limbourg brothers', whenPh: 'e.g. c. 1412–1416',
      required: 'Title is required.', saveError: 'Saving failed.', imageError: 'Image upload failed (max 5 MB, JPG/PNG/WebP/GIF).',
    },
    del: 'Delete', confirmDel: 'Delete this item? Its image is deleted too, and this cannot be undone.',
    close: 'Close', open: 'Open',
  },
}

// ── API ──
const api = {
  async list() {
    const res = await fetch('/api/hours', { credentials: 'same-origin', cache: 'no-store' })
    if (!res.ok) throw new Error(String(res.status))
    return res.json()
  },
  async save(item) {
    const res = await fetch('/api/hours', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ item }),
    })
    if (!res.ok) throw new Error(String(res.status))
    return (await res.json()).item
  },
  async remove(id) {
    const res = await fetch(`/api/hours/${encodeURIComponent(id)}`, { method: 'DELETE', credentials: 'same-origin' })
    if (!res.ok) throw new Error(String(res.status))
  },
  async upload(blob) {
    const res = await fetch('/api/hoursfile', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': blob.type }, body: blob })
    if (!res.ok) throw new Error(String(res.status))
    return (await res.json()).id
  },
}
const imgUrl = (id) => `/api/hoursfile/${id}`

// Nagy (telefonos) fotók kicsinyítése feltöltés előtt: max. 2000 px, JPEG
async function prepareImage(file) {
  if (!/^image\/(png|jpeg|webp|gif)$/.test(file.type)) throw new Error('type')
  if (file.type === 'image/gif' || file.size < 1.2 * 1024 * 1024) {
    const bmp = await createImageBitmap(file).catch(() => null)
    if (!bmp || Math.max(bmp.width, bmp.height) <= 2000) return file
  }
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, 2000 / Math.max(bmp.width, bmp.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bmp.width * scale)
  canvas.height = Math.round(bmp.height * scale)
  canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('encode'))), 'image/jpeg', 0.86))
}

// Kis- és nagybetű, ékezet nélküli keresés
const fold = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

function BookOfHours() {
  const { language } = useLanguage()
  const t = L[language] || L.hu
  const cal = CALENDARIUM[language] || CALENDARIUM.hu
  const nowMonth = currentMonth()

  const [items, setItems] = useState([])
  const [canEdit, setCanEdit] = useState(false)
  const [status, setStatus] = useState('loading')
  const [q, setQ] = useState('')
  const [month, setMonth] = useState('all')
  const [type, setType] = useState('all')
  const [detail, setDetail] = useState(null)
  const [draft, setDraft] = useState(null)
  const [askOwner, setAskOwner] = useState(null) // az a draft, amit belépés után nyitunk

  const load = useCallback(async () => {
    try {
      const data = await api.list()
      setItems(Array.isArray(data.items) ? data.items : [])
      setCanEdit(Boolean(data.canEdit))
      setStatus('ready')
      return data
    } catch {
      setStatus('error')
      return null
    }
  }, [])
  useEffect(() => { load() }, [load])

  const startAdd = (m = nowMonth || 'sep') => {
    const d = { month: m, type: 'artwork', title: '', creator: '', when: '', text: '', link: '', image: '' }
    if (canEdit) setDraft(d)
    else setAskOwner(d)
  }

  const filtered = useMemo(() => {
    const needle = fold(q.trim())
    return items.filter((it) =>
      (month === 'all' || it.month === month) &&
      (type === 'all' || it.type === type) &&
      (!needle || fold([it.title, it.creator, it.when, it.text, t.types[it.type]].join(' ')).includes(needle))
    )
  }, [items, q, month, type, t])

  const filtering = q.trim() !== '' || type !== 'all'
  const months = month === 'all' ? MONTH_IDS : [month]
  const byMonth = (m) => filtered.filter((it) => it.month === m).sort((a, b) => TYPE_IDS.indexOf(a.type) - TYPE_IDS.indexOf(b.type) || a.createdAt - b.createdAt)

  const onSaved = (item) => {
    setItems((prev) => (prev.some((x) => x.id === item.id) ? prev.map((x) => (x.id === item.id ? item : x)) : [...prev, item]))
    setDraft(null)
    setDetail(item)
  }
  const onDelete = async (item) => {
    if (!window.confirm(t.confirmDel)) return
    try {
      await api.remove(item.id)
      setItems((prev) => prev.filter((x) => x.id !== item.id))
      setDetail(null)
    } catch {
      window.alert(t.form.saveError)
    }
  }

  return (
    <section className="boh" aria-labelledby="boh-title">
      <header className="boh-head">
        <p className="boh-eyebrow">{t.eyebrow}</p>
        <h2 id="boh-title" className="boh-title"><span className="boh-initial" aria-hidden="true">{t.title[0]}</span>{t.title.slice(1)}</h2>
        <Vine className="boh-vine" />
        <p className="boh-meta">{t.period} · {t.author}</p>
        <p className="boh-intro">{t.intro}</p>
      </header>

      <div className="boh-tools">
        <label className="boh-search">
          <Search size={18} />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.search} aria-label={t.search} />
        </label>
        <div className="boh-chips" role="group" aria-label={t.form.month}>
          <button type="button" className={`boh-chip ${month === 'all' ? 'is-on' : ''}`} aria-pressed={month === 'all'} onClick={() => setMonth('all')}>{t.all}</button>
          {MONTH_IDS.map((m) => (
            <button key={m} type="button" className={`boh-chip ${month === m ? 'is-on' : ''}`} aria-pressed={month === m} onClick={() => setMonth(m)}>
              {cal[m].name}
            </button>
          ))}
        </div>
        <div className="boh-tools__row">
          <select className="boh-select" value={type} onChange={(e) => setType(e.target.value)} aria-label={t.form.type}>
            <option value="all">{t.allTypes}</option>
            {TYPE_IDS.map((ty) => <option key={ty} value={ty}>{t.types[ty]}</option>)}
          </select>
          {status === 'ready' && (
            <span className="boh-count">{filtering || month !== 'all' ? t.results(filtered.length) : t.count(items.length)}</span>
          )}
          <button type="button" className="boh-btn boh-btn--primary" onClick={() => startAdd(month !== 'all' ? month : undefined)} title={canEdit ? undefined : t.editHint}>
            {canEdit ? <Plus size={18} /> : <Lock size={16} />}
            <span>{canEdit ? t.add : t.edit}</span>
          </button>
        </div>
      </div>

      {status === 'loading' && <p className="boh-status">{t.loading}</p>}
      {status === 'error' && (
        <p className="boh-status">{t.loadError} <button type="button" className="boh-link" onClick={() => { setStatus('loading'); load() }}>{t.retry}</button></p>
      )}

      {status === 'ready' && filtering && filtered.length === 0 && <p className="boh-status">{t.noResults}</p>}

      {status === 'ready' && months.map((m) => {
        const list = byMonth(m)
        if (filtering && list.length === 0) return null
        return (
          <article key={m} id={`honap-${m}`} className={`boh-month ${filtering ? 'boh-month--flat' : ''}`}>
            {!filtering && <Calendarium m={m} c={cal[m]} t={t} isNow={m === nowMonth} />}
            <div className="boh-month__items">
              {filtering && <h3 className="boh-month__flatname">{cal[m].name} <span>{MONTH_YEAR[m]}</span></h3>}
              {list.length > 0 ? (
                <ul className="boh-grid">
                  {list.map((it) => <li key={it.id}><Card item={it} t={t} onOpen={() => setDetail(it)} /></li>)}
                </ul>
              ) : (
                <div className="boh-empty">
                  <p>{t.emptyMonth}</p>
                  {canEdit && (
                    <button type="button" className="boh-btn" onClick={() => startAdd(m)}><Plus size={16} /><span>{t.addHere}</span></button>
                  )}
                </div>
              )}
            </div>
          </article>
        )
      })}

      {detail && (
        <Detail item={detail} t={t} monthName={cal[detail.month].name} canEdit={canEdit}
          onClose={() => setDetail(null)}
          onEdit={() => { setDraft({ ...detail }); setDetail(null) }}
          onDelete={() => onDelete(detail)} />
      )}
      {draft && <Editor draft={draft} t={t} cal={cal} onClose={() => setDraft(null)} onSaved={onSaved} />}
      {askOwner && (
        <PasswordModal area="teacher" title={t.ownerTitle}
          onClose={() => setAskOwner(null)}
          onSuccess={async () => {
            const d = askOwner
            setAskOwner(null)
            const data = await load()
            if (data?.canEdit) setDraft(d)
          }} />
      )}
    </section>
  )
}

function Calendarium({ m, c, t, isNow }) {
  const Labor = LABOR_ICON[m]
  return (
    <aside className="boh-cal" aria-label={`${t.calendar}: ${c.name}`}>
      <div className="boh-cal__top">
        <span className="boh-cal__initial" aria-hidden="true">{c.name[0]}</span>
        <div>
          <h3 className="boh-cal__name">{c.name} <span className="boh-cal__year">{MONTH_YEAR[m]}</span>
            {isNow && <span className="boh-now">{t.now}</span>}
          </h3>
          <p className="boh-cal__old">{c.oldName}</p>
          <p className="boh-cal__zodiac">{c.zodiac}</p>
        </div>
      </div>
      <div className="boh-cal__labor">
        <span className="boh-cal__roundel"><Labor size={30} /></span>
        <div>
          <p className="boh-cal__label">{t.labor}</p>
          <p className="boh-cal__laborname">{c.labor}</p>
          <p className="boh-cal__note">{c.laborNote}</p>
        </div>
      </div>
      <p className="boh-cal__label">{t.feasts}</p>
      <ul className="boh-feasts">
        {c.feasts.map((f) => (
          <li key={f.d + f.n} className={f.red ? 'is-red' : ''}>
            <span className="boh-feasts__d">{f.d}</span>
            <span><strong>{f.n}</strong>{f.note && <span className="boh-feasts__note"> – {f.note}</span>}</span>
          </li>
        ))}
      </ul>
      <p className="boh-cal__label">{t.myth}</p>
      <p className="boh-cal__myth">{c.myth}</p>
    </aside>
  )
}

function Card({ item, t, onOpen }) {
  const Icon = TYPE_ICON[item.type]
  return (
    <button type="button" className={`boh-card boh-card--${item.type}`} onClick={onOpen}>
      {item.image ? (
        <span className="boh-card__img"><img src={imgUrl(item.image)} alt="" loading="lazy" /></span>
      ) : (
        <span className="boh-card__img boh-card__img--none"><Icon size={34} /></span>
      )}
      <span className="boh-card__body">
        <span className="boh-type"><Icon size={14} />{t.types[item.type]}</span>
        <span className="boh-card__title">{item.title}</span>
        {(item.creator || item.when) && <span className="boh-card__by">{[item.creator, item.when].filter(Boolean).join(' · ')}</span>}
        {item.text && <span className="boh-card__text">{item.text}</span>}
      </span>
    </button>
  )
}

// Közös modal-keret: Esc, háttérkattintás, görgetéstiltás, fókusz
function Modal({ label, onClose, children, wide }) {
  const ref = useRef(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    const prev = document.activeElement
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const id = setTimeout(() => ref.current?.querySelector('input, textarea, select, button:not(.boh-x)')?.focus(), 40)
    const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); closeRef.current() } }
    document.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(id)
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      prev?.focus?.({ preventScroll: true })
    }
  }, [])
  return createPortal(
    <div className="boh-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div ref={ref} className={`boh-modal ${wide ? 'boh-modal--wide' : ''}`} role="dialog" aria-modal="true" aria-label={label}>
        {children}
      </div>
    </div>,
    document.body
  )
}

function Detail({ item, t, monthName, canEdit, onClose, onEdit, onDelete }) {
  const Icon = TYPE_ICON[item.type]
  return (
    <Modal label={item.title} onClose={onClose} wide={Boolean(item.image)}>
      <button type="button" className="boh-x" onClick={onClose} aria-label={t.close}><Close size={20} /></button>
      <div className={`boh-detail ${item.image ? 'boh-detail--img' : ''}`}>
        {item.image && (
          <a className="boh-detail__img" href={imgUrl(item.image)} target="_blank" rel="noopener noreferrer" title={t.open}>
            <img src={imgUrl(item.image)} alt={item.title} />
          </a>
        )}
        <div className="boh-detail__body">
          <p className="boh-type"><Icon size={14} />{t.types[item.type]} · {monthName}</p>
          <h3 className="boh-detail__title">{item.title}</h3>
          {(item.creator || item.when) && <p className="boh-card__by">{[item.creator, item.when].filter(Boolean).join(' · ')}</p>}
          {item.text && <p className="boh-detail__text">{item.text}</p>}
          {item.link && (
            <a className="boh-link boh-detail__link" href={item.link} target="_blank" rel="noopener noreferrer"><LinkIcon size={16} />{item.link.replace(/^https?:\/\/(www\.)?/, '').slice(0, 60)}</a>
          )}
          {canEdit && (
            <div className="boh-actions">
              <button type="button" className="boh-btn" onClick={onEdit}><Pencil size={16} /><span>{t.edit}</span></button>
              <button type="button" className="boh-btn boh-btn--danger" onClick={onDelete}><Trash size={16} /><span>{t.del}</span></button>
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}

function Editor({ draft, t, cal, onClose, onSaved }) {
  const f = t.form
  const [v, setV] = useState(draft)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState(draft.image ? imgUrl(draft.image) : '')
  const [file, setFile] = useState(null)
  const fileRef = useRef(null)
  const set = (k) => (e) => setV((p) => ({ ...p, [k]: e.target.value }))

  useEffect(() => () => { if (preview.startsWith('blob:')) URL.revokeObjectURL(preview) }, [preview])

  const pick = (e) => {
    const fl = e.target.files?.[0]
    e.target.value = ''
    if (!fl) return
    setFile(fl)
    setPreview(URL.createObjectURL(fl))
  }
  const clearImage = () => { setFile(null); setPreview(''); setV((p) => ({ ...p, image: '' })) }

  const submit = async (e) => {
    e.preventDefault()
    if (!v.title.trim()) { setError(f.required); return }
    setBusy(true)
    setError('')
    let image = v.image
    if (file) {
      try {
        image = await api.upload(await prepareImage(file))
      } catch {
        setError(f.imageError)
        setBusy(false)
        return
      }
    }
    try {
      onSaved(await api.save({ ...v, image }))
    } catch {
      setError(f.saveError)
      setBusy(false)
    }
  }

  return (
    <Modal label={draft.id ? f.editTitle : f.newTitle} onClose={onClose}>
      <button type="button" className="boh-x" onClick={onClose} aria-label={t.close}><Close size={20} /></button>
      <form className="boh-form" onSubmit={submit}>
        <h3 className="boh-form__title">{draft.id ? f.editTitle : f.newTitle}</h3>
        <div className="boh-form__row">
          <label>{f.month}
            <select value={v.month} onChange={set('month')}>
              {MONTH_IDS.map((m) => <option key={m} value={m}>{cal[m].name} {MONTH_YEAR[m]}</option>)}
            </select>
          </label>
          <label>{f.type}
            <select value={v.type} onChange={set('type')}>
              {TYPE_IDS.map((ty) => <option key={ty} value={ty}>{t.types[ty]}</option>)}
            </select>
          </label>
        </div>
        <label>{f.title}
          <input value={v.title} onChange={set('title')} placeholder={f.titlePh} maxLength={200} required />
        </label>
        <div className="boh-form__row">
          <label>{f.creator}
            <input value={v.creator} onChange={set('creator')} placeholder={f.creatorPh} maxLength={200} />
          </label>
          <label>{f.when}
            <input value={v.when} onChange={set('when')} placeholder={f.whenPh} maxLength={80} />
          </label>
        </div>
        <label>{f.text}
          <textarea value={v.text} onChange={set('text')} rows={6} maxLength={12000} />
        </label>
        <label>{f.link}
          <input type="url" value={v.link} onChange={set('link')} placeholder="https://" maxLength={500} />
        </label>
        <div className="boh-form__image">
          <span className="boh-form__label">{f.image}</span>
          {preview && <img src={preview} alt="" />}
          <div className="boh-actions">
            <button type="button" className="boh-btn" onClick={() => fileRef.current?.click()}><ImageIcon size={16} /><span>{preview ? f.changeImage : f.addImage}</span></button>
            {preview && <button type="button" className="boh-btn" onClick={clearImage}><Trash size={16} /><span>{f.removeImage}</span></button>}
          </div>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={pick} hidden />
        </div>
        {error && <p className="boh-error" role="alert">{error}</p>}
        <div className="boh-actions boh-actions--end">
          <button type="button" className="boh-btn" onClick={onClose}>{f.cancel}</button>
          <button type="submit" className="boh-btn boh-btn--primary" disabled={busy}>{busy ? f.saving : f.save}</button>
        </div>
      </form>
    </Modal>
  )
}

export default BookOfHours
