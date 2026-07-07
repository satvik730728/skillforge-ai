import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <section className="section text-center">
      <div className="max-w-2xl mx-auto">
        <div className="relative mx-auto h-64 w-64">
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-brand-500/30 via-accent-500/30 to-pink-500/30 blur-3xl animate-pulse" />
          <svg viewBox="0 0 200 200" className="relative h-full w-full animate-float">
            <defs>
              <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#7c3aed" />
                <stop offset="1" stopColor="#1f47f5" />
              </linearGradient>
            </defs>
            <circle cx="100" cy="100" r="80" fill="url(#g1)" opacity="0.15" />
            <text x="100" y="115" textAnchor="middle" fontSize="64" fontWeight="800" fill="url(#g1)" fontFamily="Space Grotesk, Inter, sans-serif">404</text>
            <circle cx="60" cy="60" r="4" fill="#7c3aed" />
            <circle cx="140" cy="70" r="3" fill="#1f47f5" />
            <circle cx="50" cy="140" r="3" fill="#ec4899" />
            <circle cx="150" cy="140" r="4" fill="#10b981" />
          </svg>
        </div>

        <h1 className="mt-4 font-display text-4xl md:text-5xl font-bold text-slate-900 dark:text-white">
          Lost in the <span className="gradient-text">forge</span>
        </h1>
        <p className="mt-3 text-slate-600 dark:text-slate-300 max-w-md mx-auto">
          The page you’re looking for doesn’t exist or has been moved. Let’s get you back to learning.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/" className="btn-primary">Return Home</Link>
          <Link to="/ai-tutor" className="btn-secondary">Open AI Tutor</Link>
        </div>
      </div>
    </section>
  )
}
