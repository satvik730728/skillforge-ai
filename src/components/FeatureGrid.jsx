import { Link } from 'react-router-dom'

const SHORTCUTS = [
  { to: '/ai-tutor', label: 'AI Tutor', desc: 'Ask anything, get instant answers.', icon: '🤖', color: 'from-brand-500 to-accent-500' },
  { to: '/roadmaps', label: 'Roadmap Generator', desc: 'Personalized learning paths.', icon: '🗺️', color: 'from-pink-500 to-rose-500' },
  { to: '/quiz', label: 'AI Quiz', desc: 'Test what you learned.', icon: '🧠', color: 'from-amber-500 to-orange-500' },
  { to: '/code-review', label: 'Code Reviewer', desc: 'Improve your code with AI.', icon: '🛠️', color: 'from-emerald-500 to-teal-500' },
  { to: '/notes', label: 'Notes Summarizer', desc: 'Turn long notes into key points.', icon: '📝', color: 'from-cyan-500 to-blue-500' },
  { to: '/resume', label: 'Resume Builder', desc: 'Generate & download a PDF.', icon: '📄', color: 'from-violet-500 to-purple-600' },
]

export default function FeatureGrid() {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {SHORTCUTS.map((s) => (
        <Link
          key={s.to}
          to={s.to}
          className="group glass-card p-6 card-hover relative overflow-hidden"
        >
          <div className={`absolute -top-10 -right-10 h-32 w-32 rounded-full bg-gradient-to-br ${s.color} opacity-20 blur-2xl group-hover:opacity-30 transition`} />
          <div className={`inline-flex h-12 w-12 items-center justify-center rounded-xl text-white bg-gradient-to-br ${s.color} shadow-glow`}>
            <span className="text-xl">{s.icon}</span>
          </div>
          <h3 className="mt-5 font-display text-lg font-semibold text-slate-900 dark:text-white">{s.label}</h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{s.desc}</p>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand-600 dark:text-brand-300">
            Open tool
            <svg className="h-4 w-4 transition group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M13 5l7 7-7 7" /></svg>
          </span>
        </Link>
      ))}
    </div>
  )
}
