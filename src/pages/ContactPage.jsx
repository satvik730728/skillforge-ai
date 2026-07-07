import { useState } from 'react'

const initial = { name: '', email: '', subject: '', message: '' }

export default function ContactPage() {
  const [form, setForm] = useState(initial)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [sending, setSending] = useState(false)

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Please enter your name.'
    if (!form.email.trim()) e.email = 'Email is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Please enter a valid email.'
    if (!form.subject.trim()) e.subject = 'Add a short subject.'
    if (!form.message.trim() || form.message.trim().length < 10) e.message = 'Message should be at least 10 characters.'
    return e
  }

  const onSubmit = (e) => {
    e.preventDefault()
    const e2 = validate()
    setErrors(e2)
    if (Object.keys(e2).length) return
    setSending(true)
    setTimeout(() => {
      setSending(false)
      setSubmitted(true)
      setForm(initial)
    }, 900)
  }

  return (
    <section className="section">
      <div className="grid lg:grid-cols-2 gap-10">
        <div>
          <span className="chip">Contact us</span>
          <h1 className="mt-4 font-display text-4xl md:text-5xl font-bold text-slate-900 dark:text-white">
            Let’s build something <span className="gradient-text">amazing</span> together.
          </h1>
          <p className="mt-4 text-slate-600 dark:text-slate-300 max-w-md">
            Questions, feedback, or partnership ideas? We’d love to hear from you. Our team replies within 24 hours.
          </p>

          <div className="mt-8 space-y-4">
            {[
              { icon: '📧', title: 'Email', value: 'hello@skillforge.ai' },
              { icon: '📍', title: 'Location', value: 'Remote · Worldwide' },
              { icon: '💬', title: 'Response time', value: 'Usually under 24 hours' },
            ].map((c) => (
              <div key={c.title} className="flex items-center gap-4">
                <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 text-white flex items-center justify-center shadow-glow">
                  {c.icon}
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">{c.title}</div>
                  <div className="text-slate-800 dark:text-slate-100 font-medium">{c.value}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={onSubmit} noValidate className="glass-card p-6 md:p-8 space-y-4">
          {submitted && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 dark:bg-emerald-900/30 dark:border-emerald-800 text-emerald-700 dark:text-emerald-200 p-4 text-sm">
              ✅ Thanks! Your message has been sent. We’ll get back to you shortly.
            </div>
          )}

          <div>
            <label className="label" htmlFor="name">Name</label>
            <input id="name" className="input-field mt-1" value={form.name} onChange={update('name')} placeholder="Ada Lovelace" />
            {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name}</p>}
          </div>

          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" className="input-field mt-1" value={form.email} onChange={update('email')} placeholder="you@email.com" />
            {errors.email && <p className="mt-1 text-xs text-rose-500">{errors.email}</p>}
          </div>

          <div>
            <label className="label" htmlFor="subject">Subject</label>
            <input id="subject" className="input-field mt-1" value={form.subject} onChange={update('subject')} placeholder="How can we help?" />
            {errors.subject && <p className="mt-1 text-xs text-rose-500">{errors.subject}</p>}
          </div>

          <div>
            <label className="label" htmlFor="message">Message</label>
            <textarea id="message" rows={5} className="input-field mt-1" value={form.message} onChange={update('message')} placeholder="Tell us a bit more…" />
            {errors.message && <p className="mt-1 text-xs text-rose-500">{errors.message}</p>}
          </div>

          <button type="submit" disabled={sending} className="btn-primary w-full">
            {sending ? 'Sending…' : 'Send message'}
            {!sending && (
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M13 5l7 7-7 7" /></svg>
            )}
          </button>
        </form>
      </div>
    </section>
  )
}
