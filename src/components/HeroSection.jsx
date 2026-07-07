import { cn } from '../utils/cn'

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-hero-radial" />
      <div className="absolute inset-0 -z-10 bg-animated opacity-40" />
      <div className="aurora top-10 -left-20 h-72 w-72 bg-brand-400/40" />
      <div className="aurora top-40 -right-20 h-80 w-80 bg-accent-400/40" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24 md:pt-28 md:pb-32 grid lg:grid-cols-2 gap-12 items-center">
        <div className="text-center lg:text-left">
          <span className="chip animate-fadeUp">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Powered by Groq AI
          </span>
          <h1 className="mt-5 font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.05] tracking-tight text-slate-900 dark:text-white animate-fadeUp">
            Forge Your Future <br className="hidden sm:block" />
            <span className="gradient-text">with AI</span>
          </h1>
          <p className="mt-6 max-w-2xl mx-auto lg:mx-0 text-lg text-slate-600 dark:text-slate-300 animate-fadeUp">
            The AI-powered learning platform that turns curiosity into mastery.
            Personalized tutoring, smart roadmaps, instant code reviews, and so much more.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center lg:justify-start animate-fadeUp">
            <a href="/signup" className="btn-primary text-base">
              Get Started Free
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M13 5l7 7-7 7" /></svg>
            </a>
            <a href="/ai-tutor" className="btn-secondary text-base">Try AI Tutor</a>
          </div>
          <div className="mt-10 grid grid-cols-3 gap-4 max-w-md mx-auto lg:mx-0 animate-fadeUp">
            {[
              { v: '120K+', l: 'Learners' },
              { v: '1.2M', l: 'Quizzes' },
              { v: '4.9★', l: 'Rating' },
            ].map((s) => (
              <div key={s.l} className="glass-card p-3 text-center">
                <div className="font-display text-xl font-bold text-slate-900 dark:text-white">{s.v}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{s.l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Floating preview */}
        <div className="relative">
          <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-brand-500/30 via-accent-500/30 to-pink-500/30 blur-3xl" />
          <div className="relative glass-card p-6 animate-float">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-rose-400" />
              <span className="h-3 w-3 rounded-full bg-amber-400" />
              <span className="h-3 w-3 rounded-full bg-emerald-400" />
              <span className="ml-3 text-xs text-slate-500 dark:text-slate-400">SkillForge AI Tutor</span>
            </div>
            <div className="mt-5 space-y-3">
              <div className="flex justify-end">
                <div className="max-w-[80%] rounded-2xl rounded-br-md bg-gradient-to-br from-brand-600 to-accent-600 text-white px-4 py-2.5 text-sm">
                  Explain closures in JavaScript like I'm 10.
                </div>
              </div>
              <div className="flex">
                <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-slate-100 dark:bg-slate-800 px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100">
                  A <b>closure</b> is when a function remembers the variables around it, even after that function has finished. 🧠
                  <div className="mt-2 rounded-lg bg-slate-900 text-slate-100 p-3 font-mono text-xs">
                    {`function makeAdder(x) {
  return (y) => x + y;
}
const add5 = makeAdder(5);
add5(3); // 8`}
                  </div>
                </div>
              </div>
              <div className="flex">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="h-2 w-2 rounded-full bg-brand-500 animate-pulse" />
                  AI is typing…
                </div>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-2 text-xs">
              {['AI Tutor', 'Roadmap', 'Quiz'].map((t) => (
                <div key={t} className="rounded-xl border border-slate-200/70 dark:border-slate-700/60 px-3 py-2 text-center text-slate-600 dark:text-slate-300">{t}</div>
              ))}
            </div>
          </div>
          <div className={cn('absolute -top-6 -left-6 hidden md:block animate-float', '[animation-delay:1.5s]')}>
            <div className="glass-card px-3 py-2 text-xs flex items-center gap-2">
              <span>⚡</span> Real-time answers
            </div>
          </div>
          <div className={cn('absolute -bottom-6 -right-2 hidden md:block animate-float', '[animation-delay:0.8s]')}>
            <div className="glass-card px-3 py-2 text-xs flex items-center gap-2">
              <span>🎯</span> 95% accuracy
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
