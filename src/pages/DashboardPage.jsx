import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  subscribeChats,
  subscribeRoadmaps,
  subscribeQuizResults,
  subscribeCourseProgress,
  setCourseProgress,
  subscribeUserProfile,
} from '../services/dataService'
import { useToast } from '../components/Toast'
import { COURSES } from '../data/constants'
import { formatRelative } from '../utils/format'
import SectionTitle from '../components/SectionTitle'
import { cn } from '../utils/cn'

function ProgressBar({ value }) {
  return (
    <div className="h-2 w-full rounded-full bg-slate-200/70 dark:bg-slate-700/60 overflow-hidden">
      <div
        className="h-full bg-gradient-to-r from-brand-500 to-accent-500 transition-all"
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  )
}

function StatCard({ icon, label, value, accent = 'from-brand-500 to-accent-500' }) {
  return (
    <div className="glass-card p-5 card-hover">
      <div className="flex items-center gap-3">
        <div className={cn('h-10 w-10 rounded-xl bg-gradient-to-br text-white flex items-center justify-center shadow-glow', accent)}>
          <span className="text-xl">{icon}</span>
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
          <p className="font-display text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
        </div>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { user, isAuthenticated } = useAuth()
  const toast = useToast()

  // BUG 4 + BUG 5: every panel below is wired to a Firestore
  // onSnapshot subscription. As soon as a save lands elsewhere in the
  // app (or a teammate edits a doc, or course progress is bumped), the
  // dashboard re-renders — no manual refresh, no stale hardcoded zeros.
  const [chats, setChats] = useState([])
  const [roadmaps, setRoadmaps] = useState([])
  const [quizzes, setQuizzes] = useState([])
  const [progress, setProgress] = useState({})
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setChats([])
      setRoadmaps([])
      setQuizzes([])
      setProgress({})
      setProfile(null)
      return undefined
    }
    const noop = () => {}
    const unsubs = [
      subscribeChats(user.uid, setChats, noop),
      subscribeRoadmaps(user.uid, setRoadmaps, noop),
      subscribeQuizResults(user.uid, setQuizzes, noop),
      subscribeCourseProgress(user.uid, setProgress, noop),
      subscribeUserProfile(user.uid, setProfile, noop),
    ]
    return () => unsubs.forEach((u) => u && u())
  }, [isAuthenticated, user])

  const enrolled = useMemo(() => COURSES.filter((c) => progress[c.id] !== undefined), [progress])
  const totalProgress = useMemo(() => {
    const vals = Object.values(progress)
    if (!vals.length) return 0
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length)
  }, [progress])

  const averageScore = useMemo(() => {
    if (!quizzes.length) return 0
    const sum = quizzes.reduce((acc, q) => acc + (q.total ? (q.score / q.total) * 100 : 0), 0)
    return Math.round(sum / quizzes.length)
  }, [quizzes])

  // Recent activity merges the three data streams and sorts by their
  // respective timestamps, so the order is always "what just happened".
  const recentActivity = useMemo(() => {
    const items = [
      ...chats.slice(0, 5).map((c) => ({
        id: `chat-${c.id}`,
        kind: 'chat',
        icon: '💬',
        title: c.title || 'Untitled chat',
        ts: c.updatedAt || c.createdAt || 0,
      })),
      ...roadmaps.slice(0, 5).map((r) => ({
        id: `roadmap-${r.id}`,
        kind: 'roadmap',
        icon: '🗺️',
        title: `Roadmap: ${r.from} → ${r.to}`,
        ts: r.createdAt || 0,
      })),
      ...quizzes.slice(0, 5).map((q) => ({
        id: `quiz-${q.id}`,
        kind: 'quiz',
        icon: '🧠',
        title: `Quiz: ${q.topic} · ${q.score}/${q.total}`,
        ts: q.createdAt || 0,
      })),
    ]
    items.sort((a, b) => (b.ts || 0) - (a.ts || 0))
    return items.slice(0, 6)
  }, [chats, roadmaps, quizzes])

  const startCourse = async (course) => {
    if (!user) return
    const current = progress[course.id] || 0
    const next = Math.min(100, current + 10)
    try {
      await setCourseProgress(user.uid, course.id, next)
      // Optimistic update — the onSnapshot subscription will reconcile
      // a moment later. This makes the +10% button feel instant.
      setProgress((p) => ({ ...p, [course.id]: next }))
    } catch (err) {
      toast.error('Could not save progress. Please try again.')
    }
  }

  if (!isAuthenticated) {
    return (
      <section className="section text-center">
        <div className="max-w-md mx-auto glass-card p-8">
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Sign in to view your dashboard</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Track progress, save chats, roadmaps, and quiz scores.</p>
          <div className="mt-5 flex gap-2 justify-center">
            <Link to="/login" className="btn-primary">Log in</Link>
            <Link to="/signup" className="btn-secondary">Sign up</Link>
          </div>
        </div>
      </section>
    )
  }

  // Profile fields come from the live /users/{uid} doc. We fall back to
  // the auth context's user (which is what gets used on first paint)
  // while the doc loads.
  const displayName = profile?.displayName || user.displayName
  const email = profile?.email || user.email
  const memberSince = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })
    : null

  return (
    <section className="section">
      <SectionTitle
        kicker={`Welcome back, ${displayName}`}
        title="Your learning dashboard"
        subtitle="Live data from your SkillForge account. Saves, quizzes, and progress update automatically."
        align="left"
      />

      {/* Stat row — every value is sourced from realtime Firestore. */}
      <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="🗺️" label="Saved Roadmaps" value={roadmaps.length} accent="from-pink-500 to-rose-500" />
        <StatCard icon="🧠" label="Quiz History" value={quizzes.length} accent="from-amber-500 to-orange-500" />
        <StatCard icon="📈" label="Average Quiz Score" value={`${averageScore}%`} accent="from-emerald-500 to-teal-500" />
        <StatCard icon="💬" label="Saved Chats" value={chats.length} accent="from-cyan-500 to-blue-500" />
      </div>

      <div className="mt-8 grid lg:grid-cols-3 gap-5">
        {/* Courses */}
        <div className="glass-card p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">My Courses</h2>
            <Link to="/ai-tutor" className="text-sm text-brand-600 dark:text-brand-300 font-medium">Practice with AI Tutor →</Link>
          </div>
          {enrolled.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">You haven't started any courses yet. Pick one to begin!</p>
          ) : (
            <div className="mt-4 space-y-3">
              {enrolled.map((c) => (
                <div key={c.id} className="rounded-xl border border-slate-200/70 dark:border-slate-700/60 p-4 flex items-center gap-4">
                  <div className={cn('h-12 w-12 rounded-xl bg-gradient-to-br text-white flex items-center justify-center font-bold', c.color)}>{c.title[0]}</div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-900 dark:text-white truncate">{c.title}</p>
                    <div className="mt-1"><ProgressBar value={progress[c.id]} /></div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{progress[c.id]}% complete</p>
                  </div>
                  <button onClick={() => startCourse(c)} className="btn-secondary text-sm">+10%</button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Profile + progress */}
        <div className="glass-card p-6">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Profile</h2>
          <div className="mt-4 flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-gradient-to-br from-brand-500 to-accent-500 text-white flex items-center justify-center font-semibold">
              {displayName?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <p className="font-medium text-slate-900 dark:text-white truncate">{displayName}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{email}</p>
              {memberSince && (
                <p className="text-[10px] text-slate-400 mt-0.5">Member since {memberSince}</p>
              )}
            </div>
          </div>
          <div className="mt-5">
            <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">Overall progress</p>
            <div className="mt-2"><ProgressBar value={totalProgress} /></div>
            <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">{totalProgress}% average across courses</p>
          </div>
          <div className="mt-5 flex flex-col gap-2">
            <Link to="/settings" className="btn-secondary w-full">⚙️ Settings</Link>
            <Link to="/ai-tutor" className="btn-primary w-full">🤖 Open AI Tutor</Link>
          </div>
        </div>
      </div>

      <div className="mt-6 grid lg:grid-cols-3 gap-5">
        {/* Recent activity — realtime, merged from all three streams. */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Recent Activity</h2>
            <span className="text-[10px] uppercase tracking-wider text-emerald-500">● Live</span>
          </div>
          {recentActivity.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">No recent activity yet.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {recentActivity.map((a) => (
                <li key={a.id} className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                  <span aria-hidden="true">{a.icon}</span>
                  <span className="flex-1 truncate">{a.title}</span>
                  <span className="text-xs text-slate-400 ml-2 whitespace-nowrap">{formatRelative(a.ts)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="glass-card p-6">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Saved Chats</h2>
          {chats.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">No saved chats yet.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {chats.slice(0, 4).map((c) => (
                <li key={c.id} className="text-sm">
                  <Link to="/ai-tutor" className="text-slate-700 dark:text-slate-200 hover:underline">{c.title || 'Untitled'}</Link>
                  <span className="text-xs text-slate-400 ml-2">{formatRelative(c.updatedAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="glass-card p-6">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Quick Actions</h2>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link to="/roadmaps" className="btn-secondary text-sm">🗺 Roadmap</Link>
            <Link to="/quiz" className="btn-secondary text-sm">🧠 Quiz</Link>
            <Link to="/code-review" className="btn-secondary text-sm">🛠 Review</Link>
            <Link to="/resume" className="btn-secondary text-sm">📄 Resume</Link>
          </div>
        </div>
      </div>
    </section>
  )
}
