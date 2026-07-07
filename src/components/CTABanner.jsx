import { Link } from 'react-router-dom'

export default function CTABanner() {
  return (
    <section className="relative overflow-hidden my-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl p-10 md:p-16 bg-gradient-to-br from-brand-700 via-accent-600 to-pink-600 text-white shadow-glow">
          <div className="aurora -top-24 -left-24 h-72 w-72 bg-pink-400/60" />
          <div className="aurora -bottom-24 -right-24 h-80 w-80 bg-cyan-400/50" />
          <div className="relative grid md:grid-cols-2 gap-8 items-center">
            <div>
              <span className="chip bg-white/10 border-white/20 text-white">🚀 Start your AI journey</span>
              <h2 className="mt-4 font-display text-3xl md:text-5xl font-bold leading-tight">
                Ready to Forge Your Future with AI?
              </h2>
              <p className="mt-3 text-white/90 max-w-lg">
                Join thousands of learners mastering skills with personalized AI tutoring, roadmaps, and smart tools — all free.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 md:justify-end">
              <Link to="/signup" className="btn-secondary bg-white text-brand-700 border-white hover:bg-slate-50">Get started free</Link>
              <Link to="/ai-tutor" className="btn-ghost bg-white/10 text-white hover:bg-white/20 border border-white/20">Open AI Tutor</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
