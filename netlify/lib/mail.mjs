// Értesítő e-mailek (Resend). CSAK értesítés: az üzenet szövege soha nem kerül a levélbe,
// így a beszélgetés a levelezőrendszerekbe nem jut ki – a levél csak annyit mond, hogy új üzenet van.
//
// Környezeti változók (Netlify → Environment variables; a kulcs „Secret”):
//   RESEND_API_KEY  – a Resend API-kulcsa
//   MAIL_FROM       – feladó, pl. "kittipedia <noreply@kittipedia.hu>" (a domain a Resendben igazolva)
//   TEACHER_EMAIL   – ide jön a tanári értesítés
//   SITE_URL        – (opcionális) a link alapja, alap: https://kittipedia.hu
// Ha a kulcs vagy a feladó hiányzik (pl. helyi fejlesztés), nem megy ki levél, csak egy sor a naplóba.
const SITE = () => (process.env.SITE_URL || 'https://kittipedia.hu').replace(/\/+$/, '')
export const EMAIL_RE = /^[^\s@<>"',;]{1,64}@[^\s@<>"',;]{1,190}\.[A-Za-z]{2,}$/
export const cleanEmail = (v) => { const e = String(v || '').trim().slice(0, 120); return EMAIL_RE.test(e) ? e : '' }

export const mailConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.MAIL_FROM)

export async function sendMail({ to, subject, text }) {
  const addr = cleanEmail(to)
  if (!addr) return { sent: false, reason: 'no-address' }
  if (!mailConfigured()) {
    console.log('[mail] (not configured – not sent)', subject)
    return { sent: false, reason: 'not-configured' }
  }
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), 4000)
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: process.env.MAIL_FROM, to: [addr], subject, text }),
      signal: ctl.signal,
    })
    if (!res.ok) { console.error('[mail] resend failed', res.status); return { sent: false, reason: 'provider' } }
    return { sent: true }
  } catch (err) {
    console.error('[mail] failed', err?.name)
    return { sent: false, reason: 'error' }
  } finally { clearTimeout(timer) }
}

// Egy beszélgetésen belül legfeljebb 10 percenként küldünk értesítést (ne árasszuk el a postafiókot)
const GAP = 10 * 60 * 1000
const due = (w, who) => Date.now() - (w?.mail?.[who] || 0) > GAP
const mark = (w, who) => { w.mail = { ...(w.mail || {}), [who]: Date.now() } }

// új diák-üzenet → tanár
export async function notifyTeacher({ cls, label, student, w }) {
  const to = process.env.TEACHER_EMAIL
  if (!to || !due(w, 't')) return false
  const name = [student.first, student.last].filter(Boolean).join(' ') || 'A student'
  const r = await sendMail({
    to,
    subject: `New message from ${name} (${label || cls})`,
    text: `${name} sent you a private message.\n\nOpen your inbox: ${SITE()}/classroom/${cls}\n\n(This is an automatic notification – the message itself is only in the inbox.)`,
  })
  if (r.sent) mark(w, 't')
  return r.sent
}

// tanári válasz → diák (ha megadták az e-mail-címét)
export async function notifyStudent({ cls, label, student, w }) {
  if (!student?.email || !due(w, 's')) return false
  const r = await sendMail({
    to: student.email,
    subject: `Your teacher replied (${label || cls})`,
    text: `Hi ${student.first || ''},\n\nYour teacher replied to your message.\n\nOpen your page: ${SITE()}/nyelvoktatas/${cls}\nThen open your avatar, enter your personal code, and choose the Messages tab.\n\n(This is an automatic notification – the reply itself is only on your page.)`,
  })
  if (r.sent) mark(w, 's')
  return r.sent
}
