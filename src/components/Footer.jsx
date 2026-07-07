import { Link } from 'react-router-dom'

const QUICK = [
  { to: '/', label: 'Home' },
  { to: '/ai-tutor', label: 'AI Tutor' },
  { to: '/roadmaps', label: 'Roadmaps' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/contact', label: 'Contact' },
]

const TOOLS = [
  { to: '/quiz', label: 'AI Quiz' },
  { to: '/code-review', label: 'Code Reviewer' },
  { to: '/notes', label: 'Notes Summarizer' },
  { to: '/resume', label: 'Resume Builder' },
]

function Social({ href, label, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition"
    >
      {children}
    </a>
  )
}

export default function Footer() {
  return (
    <footer className="relative mt-16 border-t border-slate-200/60 dark:border-slate-800/60 bg-slate-900 text-slate-300">
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-brand-900/30 via-slate-900 to-accent-900/20" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 via-accent-500 to-pink-500 shadow-glow">
                <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2L3 7l9 5 9-5-9-5z" />
                  <path d="M3 17l9 5 9-5" />
                  <path d="M3 12l9 5 9-5" />
                </svg>
              </span>
              <span className="font-display text-lg font-bold text-white">SkillForge AI</span>
            </div>
            <p className="mt-3 text-sm text-slate-400 max-w-xs">
              Forge your future with AI. Learn, build, and grow with the most powerful AI-powered learning platform.
            </p>
            <div className="mt-4 flex items-center gap-2">
              <Social href="https://github.com" label="GitHub">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                  <path d="M12 0C5.4 0 0 5.4 0 12c0 5.3 3.4 9.8 8.2 11.4.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.5-1.4-1.3-1.8-1.3-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.6-.3-5.3-1.3-5.3-5.8 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2.9-.3 1.9-.4 2.9-.4s2 .1 2.9.4c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.9 1.2 3.1 0 4.5-2.7 5.5-5.3 5.8.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6C20.6 21.8 24 17.3 24 12 24 5.4 18.6 0 12 0z" />
                </svg>
              </Social>
              <Social href="https://linkedin.com" label="LinkedIn">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                  <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.36V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45C23.21 24 24 23.23 24 22.28V1.72C24 .77 23.21 0 22.22 0z" />
                </svg>
              </Social>
              <Social href="https://twitter.com" label="Twitter">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </Social>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Quick Links</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {QUICK.map((q) => (
                <li key={q.to}><Link to={q.to} className="text-slate-400 hover:text-white transition">{q.label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">AI Tools</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {TOOLS.map((q) => (
                <li key={q.to}><Link to={q.to} className="text-slate-400 hover:text-white transition">{q.label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Stay in the loop</h3>
            <p className="mt-3 text-sm text-slate-400">Get weekly AI learning tips, no spam.</p>
            <form
              onSubmit={(e) => { e.preventDefault(); e.currentTarget.reset(); alert('Thanks for subscribing!') }}
              className="mt-3 flex gap-2"
            >
              <input
                type="email"
                required
                placeholder="you@email.com"
                className="flex-1 rounded-xl bg-white/10 border border-white/10 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/50"
              />
              <button className="btn-primary text-sm">Join</button>
            </form>
            <div className="mt-4 flex gap-3 text-xs text-slate-400">
              <Link to="/privacy" className="hover:text-white">Privacy</Link>
              <Link to="/terms" className="hover:text-white">Terms</Link>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} SkillForge AI. All rights reserved.</p>
          <p>Built with React, Vite, Tailwind, Firebase &amp; Groq.</p>
        </div>
      </div>
    </footer>
  )
}
