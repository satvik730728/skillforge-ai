import { useNavigate } from 'react-router-dom'
import HeroSection from '../components/HeroSection'
import FeatureCard from '../components/FeatureCard'
import FeatureGrid from '../components/FeatureGrid'
import TestimonialSection from '../components/TestimonialSection'
import CTABanner from '../components/CTABanner'
import StatGrid from '../components/StatGrid'
import SectionTitle from '../components/SectionTitle'
import HowItWorks from '../components/HowItWorks'
import FAQ from '../components/FAQ'
import { STATS, TESTIMONIALS, FAQS, HOW_IT_WORKS } from '../data/constants'

const FEATURES = [
  { icon: '🤖', title: 'AI Tutor 24/7', description: 'Stuck on a concept? Ask anything and get clear, friendly explanations instantly.', accent: 'from-brand-500 to-accent-500' },
  { icon: '🗺️', title: 'Smart Roadmaps', description: 'Tell us where you are and where you want to go — we build a daily plan for you.', accent: 'from-pink-500 to-rose-500' },
  { icon: '🧠', title: 'AI Quizzes', description: 'Reinforce your knowledge with auto-generated MCQs tailored to your topic and level.', accent: 'from-amber-500 to-orange-500' },
  { icon: '🛠️', title: 'Code Reviewer', description: 'Paste your code and get bug reports, improvements, and best-practice tips.', accent: 'from-emerald-500 to-teal-500' },
  { icon: '📝', title: 'Notes Summarizer', description: 'Turn messy class notes into clean summaries, key points, and revision cards.', accent: 'from-cyan-500 to-blue-500' },
  { icon: '📄', title: 'Resume Builder', description: 'Generate a professional, AI-polished resume and download it as a PDF.', accent: 'from-violet-500 to-purple-600' },
]

const TOPICS = [
  { name: 'HTML',       prompt: 'Teach me HTML from scratch.',                       color: 'from-orange-500 to-rose-500',   icon: '🌐' },
  { name: 'CSS',        prompt: 'Teach me CSS from beginner to advanced.',           color: 'from-blue-500 to-cyan-500',     icon: '🎨' },
  { name: 'JavaScript', prompt: 'Teach me JavaScript from beginner to advanced.',     color: 'from-yellow-500 to-amber-500',  icon: '⚡' },
  { name: 'React',      prompt: 'Teach me React from beginner to advanced.',         color: 'from-cyan-500 to-blue-500',     icon: '⚛️' },
  { name: 'Node.js',    prompt: 'Teach me Node.js from beginner to advanced.',       color: 'from-green-500 to-emerald-500', icon: '🟢' },
  { name: 'Python',     prompt: 'Teach me Python for beginners.',                    color: 'from-indigo-500 to-blue-500',   icon: '🐍' },
  { name: 'C++',        prompt: 'Teach me C++ from beginner to advanced.',           color: 'from-slate-600 to-slate-800',   icon: '➕' },
  { name: 'DSA',        prompt: 'Teach me Data Structures and Algorithms from scratch.', color: 'from-purple-500 to-pink-500', icon: '🧮' },
  { name: 'AI',         prompt: 'Teach me Artificial Intelligence from beginner to advanced.', color: 'from-violet-500 to-purple-600', icon: '🤖' },
]

export default function LandingPage() {
  const navigate = useNavigate()

  const openTopic = (prompt) => {
    navigate('/ai-tutor', { state: { prompt, autoSend: true } })
  }

  return (
    <>
      <HeroSection />

      {/* Features */}
      <section className="section">
        <SectionTitle
          kicker="Why SkillForge AI"
          title="Everything you need to master any skill"
          subtitle="Six powerful AI tools, one beautiful platform. Built for learners who want results, not just content."
        />
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f) => (
            <FeatureCard key={f.title} {...f} />
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="section">
        <StatGrid items={STATS} />
      </section>

      {/* AI Learning Topics */}
      <section className="section">
        <SectionTitle
          kicker="AI Learning Topics"
          title="Pick a topic and start learning today"
          subtitle="Tap any topic to launch a personalized AI tutoring session instantly."
        />
        <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-4 sm:gap-5">
          {TOPICS.map((t) => (
            <button
              key={t.name}
              onClick={() => openTopic(t.prompt)}
              className="group glass-card p-5 sm:p-6 text-left card-hover focus:outline-none focus:ring-2 focus:ring-brand-500/50"
              aria-label={`Start learning ${t.name}`}
            >
              <div className={`h-14 w-14 sm:h-16 sm:w-16 rounded-xl bg-gradient-to-br ${t.color} flex items-center justify-center text-2xl sm:text-3xl shadow-glow transition group-hover:scale-105`}>
                {t.icon}
              </div>
              <h3 className="mt-4 font-display text-lg sm:text-xl font-semibold text-slate-900 dark:text-white">{t.name}</h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                Start a personalized AI session on {t.name}.
              </p>
              <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 dark:text-brand-300">
                Start learning
                <svg className="h-4 w-4 transition group-hover:translate-x-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M13 5l7 7-7 7" /></svg>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="section">
        <SectionTitle
          kicker="Loved by learners"
          title="What our community is saying"
          subtitle="Real stories from real learners building with SkillForge AI."
        />
        <div className="mt-10">
          <TestimonialSection items={TESTIMONIALS} />
        </div>
      </section>

      {/* How it works */}
      <section className="section">
        <SectionTitle
          kicker="How it works"
          title="From sign up to shipped projects in days"
          subtitle="A clear, friendly path — no fluff, no gatekeeping."
        />
        <div className="mt-10">
          <HowItWorks steps={HOW_IT_WORKS} />
        </div>
      </section>

      {/* AI Tools Grid */}
      <section className="section">
        <SectionTitle
          kicker="AI Tools"
          title="Your AI co-pilot for everything"
          subtitle="Tutor, roadmaps, quizzes, code review, notes, resumes — all powered by Groq."
        />
        <div className="mt-10">
          <FeatureGrid />
        </div>
      </section>

      {/* FAQ */}
      <section className="section">
        <SectionTitle
          kicker="FAQ"
          title="Got questions? We've got answers."
        />
        <div className="mt-10 max-w-3xl mx-auto">
          <FAQ items={FAQS} />
        </div>
      </section>

      <CTABanner />
    </>
  )
}
