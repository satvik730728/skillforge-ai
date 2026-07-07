import { cn } from '../utils/cn'

export default function SectionTitle({ kicker, title, subtitle, align = 'center', className }) {
  const aligns = {
    center: 'text-center mx-auto',
    left: 'text-left',
  }
  return (
    <div className={cn('max-w-2xl', aligns[align], className)}>
      {kicker && (
        <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-300">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
          {kicker}
        </span>
      )}
      <h2 className="mt-3 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-slate-900 dark:text-white">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300">
          {subtitle}
        </p>
      )}
    </div>
  )
}
