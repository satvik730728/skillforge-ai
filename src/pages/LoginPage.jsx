import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { login, loginWithGoogle, resetPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/dashboard'

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setInfo('')
    if (!email || !password) { setError('Please enter both email and password.'); return }
    setLoading(true)
    try {
      await login(email, password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.message || 'Could not sign in. Check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  const onGoogle = async () => {
    setError('')
    setLoading(true)
    try {
      await loginWithGoogle()
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.message || 'Google sign-in failed.')
    } finally {
      setLoading(false)
    }
  }

  const onForgot = async () => {
    setError('')
    setInfo('')
    if (!email) { setError('Enter your email above, then click “Forgot password”.'); return }
    try {
      await resetPassword(email)
      setInfo('📧 Password reset link sent. Check your inbox.')
    } catch (err) {
      setError(err.message || 'Could not send reset email.')
    }
  }

  return (
    <section className="section">
      <div className="grid lg:grid-cols-2 gap-10 items-center max-w-6xl mx-auto">
        <div className="hidden lg:block">
          <div className="relative">
            <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-brand-500/30 via-accent-500/30 to-pink-500/30 blur-3xl" />
            <div className="relative glass-card p-10">
              <span className="chip">Welcome back</span>
              <h2 className="mt-4 font-display text-3xl font-bold text-slate-900 dark:text-white">Continue your learning streak 🚀</h2>
              <p className="mt-3 text-slate-600 dark:text-slate-300">Pick up where you left off — your roadmaps, quizzes, and AI chats are waiting.</p>
              <div className="mt-8 grid grid-cols-2 gap-4">
                {[
                  { v: '6', l: 'AI tools' },
                  { v: '100%', l: 'Free' },
                  { v: '24/7', l: 'Tutor' },
                  { v: '4.9★', l: 'Rating' },
                ].map((s) => (
                  <div key={s.l} className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-4 text-center">
                    <div className="font-display text-2xl font-bold text-slate-900 dark:text-white">{s.v}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{s.l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={onSubmit} className="glass-card p-8 space-y-4">
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Log in to SkillForge AI</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">New here? <Link to="/signup" className="text-brand-600 dark:text-brand-300 font-medium">Create an account</Link></p>

          {error && <div className="rounded-xl bg-rose-50 dark:bg-rose-900/30 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-200 p-3 text-sm">{error}</div>}
          {info && <div className="rounded-xl bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-200 p-3 text-sm">{info}</div>}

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
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" className="input-field mt-1" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" autoComplete="email" />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input id="password" type="password" className="input-field mt-1" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete="current-password" />
          </div>

          <div className="flex items-center justify-between text-sm">
            <button type="button" onClick={onForgot} className="text-brand-600 dark:text-brand-300 font-medium">Forgot password?</button>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Signing in…' : 'Log in'}
          </button>
        </form>
      </div>
    </section>
  )
}
