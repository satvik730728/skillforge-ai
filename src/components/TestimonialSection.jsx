export default function TestimonialSection({ items }) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {items.map((t, i) => (
        <div key={i} className="glass-card p-6 card-hover">
          <div className="flex items-center gap-3">
            <div className={`h-11 w-11 rounded-full bg-gradient-to-br ${t.color} text-white flex items-center justify-center font-semibold shadow-glow`}>
              {t.avatar}
            </div>
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">{t.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.role}</p>
            </div>
          </div>
          <p className="mt-4 text-slate-700 dark:text-slate-200 leading-relaxed">“{t.text}”</p>
          <div className="mt-3 text-amber-400 text-sm">★★★★★</div>
        </div>
      ))}
    </div>
  )
}
