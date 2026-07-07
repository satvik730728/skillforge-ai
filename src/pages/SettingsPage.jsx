import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { saveUserProfile, getUserProfile } from '../services/dataService'

export default function SettingsPage() {
  const { user, isAuthenticated, changePassword, updateLocalProfile } = useAuth()
  const { theme, setTheme } = useTheme()
  const [profile, setProfile] = useState({ name: user?.displayName || '', email: user?.email || '' })
  const [pwd, setPwd] = useState({ current: '', next: '', confirm: '' })
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  const onProfileSave = async (e) => {
    e.preventDefault()
    setMsg(''); setErr('')
    if (!profile.name.trim()) { setErr('Name is required.'); return }
    if (isAuthenticated && user) {
      await saveUserProfile(user.uid, { displayName: profile.name, email: profile.email })
      updateLocalProfile({ displayName: profile.name, email: profile.email })
      setMsg('Profile updated.')
    } else {
      setErr('Sign in to save your profile.')
    }
  }

  const onPwdChange = async (e) => {
    e.preventDefault()
    setMsg(''); setErr('')
    if (pwd.next.length < 6) { setErr('New password must be at least 6 characters.'); return }
    if (pwd.next !== pwd.confirm) { setErr('Passwords do not match.'); return }
    try {
      await changePassword(pwd.next)
      setPwd({ current: '', next: '', confirm: '' })
      setMsg('Password changed.')
    } catch (err2) {
      setErr(err2.message || 'Could not change password.')
    }
  }

  return (
    <section className="section max-w-3xl">
      <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">Settings</h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Manage your profile, password, and appearance.</p>

      <div className="mt-6 grid gap-5">
        <form onSubmit={onProfileSave} className="glass-card p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Profile</h2>
          <div>
            <label className="label">Display name</label>
            <input className="input-field mt-1" value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} />
          </div>
          <div>
            <label className="label">Email</label>
            <input className="input-field mt-1" value={profile.email} disabled />
          </div>
          <button type="submit" className="btn-primary">Save profile</button>
          {msg && <p className="text-sm text-emerald-600">{msg}</p>}
        </form>

        <form onSubmit={onPwdChange} className="glass-card p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Change password</h2>
          <div>
            <label className="label">New password</label>
            <input type="password" className="input-field mt-1" value={pwd.next} onChange={(e) => setPwd((p) => ({ ...p, next: e.target.value }))} />
          </div>
          <div>
            <label className="label">Confirm new password</label>
            <input type="password" className="input-field mt-1" value={pwd.confirm} onChange={(e) => setPwd((p) => ({ ...p, confirm: e.target.value }))} />
          </div>
          <button type="submit" className="btn-primary">Update password</button>
          {err && <p className="text-sm text-rose-500">{err}</p>}
        </form>

        <div className="glass-card p-6">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Appearance</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Choose your preferred theme.</p>
          <div className="mt-4 flex gap-2">
            {['light', 'dark'].map((t) => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                className={
                  'px-4 py-2 rounded-xl text-sm font-medium border transition ' +
                  (theme === t
                    ? 'bg-gradient-to-r from-brand-600 to-accent-600 text-white border-transparent shadow-glow'
                    : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200')
                }
              >
                {t === 'light' ? '☀️ Light' : '🌙 Dark'}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
