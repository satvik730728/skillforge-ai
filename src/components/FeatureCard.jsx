import { cn } from '../utils/cn'

export default function FeatureCard({ icon, title, description, className, accent = 'from-brand-500 to-accent-500' }) {
  return (
    <div className={cn('group relative overflow-hidden glass-card p-6 card-hover', className)}>
      <div className={cn('absolute -top-10 -right-10 h-32 w-32 rounded-full bg-gradient-to-br opacity-20 blur-2xl group-hover:opacity-30 transition', accent)} />
      <div className={cn('inline-flex h-12 w-12 items-center justify-center rounded-xl text-white bg-gradient-to-br shadow-glow', accent)}>
        <span className="text-xl">{icon}</span>
      </div>
      <h3 className="mt-5 font-display text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{description}</p>
    </div>
  )
}
