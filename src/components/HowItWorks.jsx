export default function HowItWorks({ steps }) {
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
      {steps.map((s, i) => (
        <div key={s.step} className="relative glass-card p-6 card-hover">
          <div className="absolute -top-4 -left-2 h-10 w-10 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 text-white flex items-center justify-center font-display font-bold shadow-glow">
            {s.step}
          </div>
          <div className="text-3xl">{s.icon}</div>
          <h3 className="mt-3 font-display text-lg font-semibold text-slate-900 dark:text-white">{s.title}</h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{s.description}</p>
        </div>
      ))}
    </div>
  )
}
