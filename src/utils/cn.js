// Tiny utility for safely building className strings.
export function cn(...args) {
  return args
    .flat(Infinity)
    .filter((c) => typeof c === 'string' && c.trim().length > 0)
    .join(' ')
}
