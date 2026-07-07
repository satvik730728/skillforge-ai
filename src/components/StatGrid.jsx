import { cn } from '../utils/cn'

export default function StatGrid({ items }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {items.map((s) => (
        <div key={s.label} className="glass-card p-5 text-center card-hover">
          <div className="text-3xl">{s.icon}</div>
          <div className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">{s.value}</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">{s.label}</div>
        </div>
      ))}
    </div>
  )
}
