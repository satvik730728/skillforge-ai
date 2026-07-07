import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function SignupPage() {
  const { signup, loginWithGoogle } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.name || !form.email || !form.password) { setError('Please fill in all fields.'); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return }
    setLoading(true)
    try {
      await signup(form.email, form.password, form.name)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err.message || 'Could not create your account.')
    } finally {
      setLoading(false)
    }
  }

  const onGoogle = async () => {
    setError('')
    setLoading(true)
    try {
      await loginWithGoogle()
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err.message || 'Google sign-in failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="section">
      <div className="grid lg:grid-cols-2 gap-10 items-center max-w-6xl mx-auto">
        <form onSubmit={onSubmit} className="glass-card p-8 space-y-4 order-2 lg:order-1">
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Create your free account</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Already have one? <Link to="/login" className="text-brand-600 dark:text-brand-300 font-medium">Log in</Link></p>

          {error && <div className="rounded-xl bg-rose-50 dark:bg-rose-900/30 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-200 p-3 text-sm">{error}</div>}

          <button type="button" onClick={onGoogle} disabled={loading} className="btn-secondary w-full">
            <svg viewBox="0 0 48 48" className="h-5 w-5">
              <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.6 32.6 29.2 35.5 24 35.5c-6.4 0-11.5-5.1-11.5-11.5S17.6 12.5 24 12.5c3 0 5.7 1.1 7.7 3l5.7-5.7C33.6 6.4 29 4.5 24 4.5 12.9 4.5 4 13.4 4 24.5S12.9 44.5 24 44.5c11 0 19.5-8 19.5-20 0-1.3-.1-2.7-.4-4z"/>
              <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8c1.8-4.2 5.9-7 11.1-7 3 0 5.7 1.1 7.7 3l5.7-5.7C33.6 6.4 29 4.5 24 4.5 16.3 4.5 9.5 9 6.3 14.7z"/>
              <path fill="#4CAF50" d="M24 44.5c5 0 9.5-1.8 13-4.8l-6-5.1c-2 1.5-4.4 2.4-7 2.4-5.2 0-9.6-3.5-11.2-8.4l-6.5 5C9.5 40 16.3 44.5 24 44.5z"/>
              <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.3 5.7l6 5.1C40.7 35.6 44 30.4 44 24.5c0-1.3-.1-2.7-.4-4z"/>
            </svg>
            Continue with Google
          </button>

          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
            OR
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
          </div>

          <div>
            <label className="label" htmlFor="name">Full name</label>
            <input id="name" className="input-field mt-1" value={form.name} onChange={update('name')} placeholder="Ada Lovelace" autoComplete="name" />
          </div>
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" className="input-field mt-1" value={form.email} onChange={update('email')} placeholder="you@email.com" autoComplete="email" />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input id="password" type="password" className="input-field mt-1" value={form.password} onChange={update('password')} placeholder="At least 6 characters" autoComplete="new-password" />
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            By signing up, you agree to our <Link to="/terms" className="underline">Terms</Link> and <Link to="/privacy" className="underline">Privacy Policy</Link>.
          </p>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <div className="hidden lg:block order-1 lg:order-2">
          <div className="relative">
            <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-pink-500/30 via-accent-500/30 to-brand-500/30 blur-3xl" />
            <div className="relative glass-card p-10">
              <span className="chip">Free forever</span>
              <h2 className="mt-4 font-display text-3xl font-bold text-slate-900 dark:text-white">Join the forge ⚒️</h2>
              <p className="mt-3 text-slate-600 dark:text-slate-300">Create an account to save chats, roadmaps, quizzes, and track your progress across devices.</p>
              <ul className="mt-6 space-y-3 text-sm text-slate-700 dark:text-slate-200">
                {[
                  'AI tutor that explains anything',
                  'Personalized learning roadmaps',
                  'Auto-generated quizzes & code reviews',
                  'Notes summarizer & resume builder',
                ].map((b) => (
                  <li key={b} className="flex items-center gap-2">
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-300">✓</span>
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
