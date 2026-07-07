// Lightweight format helpers.

export const formatDate = (ts) => {
  if (!ts) return ''
  const d = new Date(ts)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

export const formatRelative = (ts) => {
  if (!ts) return ''
  const diff = Date.now() - ts
  const min = Math.floor(diff / 60000)
  if (min < 1) return 'just now'
  if (min < 60) return `${min}m ago`
  const hr = Math.floor(min / 60)
  if (hr < 24) return `${hr}h ago`
  const d = Math.floor(hr / 24)
  if (d < 30) return `${d}d ago`
  return formatDate(ts)
}

export const pluralize = (n, singular, plural) => `${n} ${n === 1 ? singular : plural || singular + 's'}`

export const truncate = (s, n = 80) => (s && s.length > n ? s.slice(0, n - 1) + '…' : s)
