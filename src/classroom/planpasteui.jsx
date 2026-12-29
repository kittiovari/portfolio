import { useMemo, useState } from 'react'
import { Icon } from './ui.jsx'
import { ORG_FORMS, ROLE_LABELS, tagOf } from './model.js'
import { parsePastedPlan, applyPasted } from './planpaste.js'

/*
  Óraterv beillesztése Claude-ból (angol-ora-asszisztens skill kimenete).
  Teljes terv → a lépések lecserélődnek; egy lépés (pl. Warmer) vagy egy Kréta-házi → csak az frissül.
  A megoldókulcs és a tanári megjegyzés kimarad, mert a diákok látják a lépések leírását.
*/

export const PasteIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    <rect x="6" y="4" width="12" height="17" rx="2.5" />
    <path d="M9.5 4.2V3.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v.7" />
    <path d="M9 10h6M9 13.5h6M9 17h3.5" />
  </svg>
)

const orgLabel = (id) => ORG_FORMS.find((o) => o.id === id)?.label || ''
const hasContent = (it) => Boolean((it.aim || '').trim() || (it.activity || '').trim() || it.resources?.length)

export function PlanPaste({ plan, length, onApply, onClose, initial = '' }) {
  const [text, setText] = useState(initial || '')
  const [done, setDone] = useState('')
  const parsed = useMemo(() => parsePastedPlan(text), [text])
  const replacing = parsed.kind === 'plan'
  const ownNow = (plan.items || []).filter((it) => !it.role && hasContent(it)).length
  const total = parsed.items.filter((p) => p.role !== 'extra').reduce((s, p) => s + (Number(p.minutes) || 0), 0)

  const apply = () => {
    if (!parsed.items.length) return
    if (replacing && ownNow && !window.confirm(`This replaces the ${ownNow} task${ownNow === 1 ? '' : 's'} already in this plan. Continue?`)) return
    onApply((p) => applyPasted(p, parsed))
    setDone(replacing ? `Plan added – ${parsed.items.length} steps.` : `${parsed.items.map(labelOf).join(', ')} updated.`)
    setText('')
  }

  return (
    <div className="cr-plancopy cr-planpaste" role="group" aria-label="Paste a plan from Claude">
      <div className="cr-plancopy__head">
        <b>Paste from Claude</b>
        <button type="button" className="cr-iconbtn cr-iconbtn--sm" onClick={onClose} aria-label="Close"><Icon.close /></button>
      </div>
      <textarea className="cr-planpaste__text" value={text} rows={text ? 8 : 4} autoFocus
        onChange={(e) => { setText(e.target.value); setDone('') }}
        placeholder={'Paste a whole lesson plan, one step (e.g. “Warmer – 5’ …”) or a homework text (“Homework for Monday …”).'}
        aria-label="Text from Claude" />

      {text.trim() && !parsed.items.length && (
        <p className="cr-plancopy__warn">No steps found. Steps look like “4. Reading – 12’” followed by Aim / Activity / Org lines.</p>
      )}
      {parsed.items.length > 0 && (
        <>
          {parsed.title && replacing && <p className="cr-planpaste__title">{parsed.title}</p>}
          <ol className="cr-planpaste__list">
            {parsed.items.map((p, i) => (
              <li key={i}>
                <span className="cr-planpaste__dot" style={{ background: tagOf(p.role || p.tags[0])?.color || '#B9A9B6' }} aria-hidden="true" />
                <span className="cr-planpaste__name">{labelOf(p)}</span>
                <span className="cr-planpaste__meta">{[p.minutes != null && p.role !== 'extra' ? `${p.minutes} min` : '', orgLabel(p.org)].filter(Boolean).join(' · ')}</span>
              </li>
            ))}
          </ol>
          {parsed.checks?.length > 0 && (
            <p className="cr-plancopy__warn">Check before the lesson (left out of the students' text): {parsed.checks.join(' · ')}</p>
          )}
          {replacing && <p className={total > length ? 'cr-plancopy__warn' : 'cr-plancopy__note'}>{total} / {length} min{total > length ? ' – longer than the lesson' : ''}</p>}
          <div className="cr-plancopy__row">
            <button type="button" className="cr-btn cr-btn--sm cr-btn--primary" onClick={apply}>
              {replacing ? 'Use this plan' : parsed.kind === 'homework' ? 'Set as homework' : 'Update step'}
            </button>
            {replacing && ownNow > 0 && <span className="cr-plancopy__warn">Replaces the current tasks.</span>}
          </div>
        </>
      )}
      {done && <p className="cr-plancopy__ok" role="status">{done}</p>}
      <p className="cr-plancopy__note">Answer keys and teacher notes are left out – students can see the step descriptions.</p>
    </div>
  )
}

function labelOf(p) {
  if (p.role === 'homework') return p.aim ? `Homework: ${p.aim}` : ROLE_LABELS.homework
  if (p.role === 'warmer' && p.aim) return `Warmer: ${p.aim}`
  if (p.role === 'extra' && p.aim) return `Extra task: ${p.aim}`
  if (p.role) return ROLE_LABELS[p.role]
  return p.aim || 'Task'
}
