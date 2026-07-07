import SectionTitle from '../components/SectionTitle'

const VALUES = [
  { icon: '🎯', title: 'Learn by doing', desc: 'We believe the best way to learn is to build. Every lesson leads to a real project you can ship.' },
  { icon: '🤖', title: 'AI as a co-pilot', desc: 'AI should amplify your thinking, not replace it. Our tools are designed to make you a sharper engineer.' },
  { icon: '🌍', title: 'Free for everyone', desc: 'Quality education should not be a paywall. SkillForge AI runs on free tiers of the best tools available.' },
  { icon: '🧠', title: 'Curiosity first', desc: 'Curiosity is the engine of mastery. We design features that keep you exploring and asking better questions.' },
]

const TIMELINE = [
  { year: '2024', title: 'Founded', desc: 'SkillForge AI was born from a simple idea: pair every learner with an AI mentor.' },
  { year: '2025', title: 'Launched 6 AI tools', desc: 'AI Tutor, Roadmap Generator, Quizzes, Code Review, Notes & Resume — all in one platform.' },
  { year: '2026', title: '120K+ learners', desc: 'A growing community of students, professionals, and career switchers building with us.' },
]

export default function AboutPage() {
  return (
    <>
      <section className="section">
        <div className="grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <span className="chip">About SkillForge AI</span>
            <h1 className="mt-4 font-display text-4xl md:text-5xl font-bold text-slate-900 dark:text-white">
              We are building the <span className="gradient-text">AI learning layer</span> for the world.
            </h1>
            <p className="mt-5 text-lg text-slate-600 dark:text-slate-300">
              SkillForge AI is a free, AI-powered learning platform that combines personalized tutoring,
              adaptive roadmaps, instant code reviews, smart quizzes, and resume building — all in one place.
            </p>
            <p className="mt-4 text-slate-600 dark:text-slate-300">
              We built SkillForge AI because learning should feel like having a brilliant friend in your corner —
              someone who explains things clearly, helps you stay on track, and pushes you to ship real work.
            </p>
          </div>
          <div className="relative">
            <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-brand-500/30 via-accent-500/30 to-pink-500/30 blur-3xl" />
            <div className="relative glass-card p-8">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { v: '120K+', l: 'Active learners' },
                  { v: '6', l: 'AI tools' },
                  { v: '4.9★', l: 'Avg rating' },
                  { v: '100%', l: 'Free' },
                ].map((s) => (
                  <div key={s.l} className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-5 text-center">
                    <div className="font-display text-2xl font-bold text-slate-900 dark:text-white">{s.v}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{s.l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <SectionTitle kicker="Our values" title="What we stand for" />
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {VALUES.map((v) => (
            <div key={v.title} className="glass-card p-6 card-hover">
              <div className="text-3xl">{v.icon}</div>
              <h3 className="mt-3 font-display text-lg font-semibold text-slate-900 dark:text-white">{v.title}</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <SectionTitle kicker="Our journey" title="From a side project to a global classroom" />
        <div className="mt-10 max-w-3xl mx-auto space-y-4">
          {TIMELINE.map((t, i) => (
            <div key={t.year} className="glass-card p-6 flex items-start gap-5">
              <div className="h-12 w-12 shrink-0 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 text-white flex items-center justify-center font-display font-bold shadow-glow">
                {t.year}
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">{t.title}</h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
