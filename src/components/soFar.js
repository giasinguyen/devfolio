// "2026-06" becomes "6 months so far", counted from today.
export function soFar(start) {
  const [year, month] = start.split('-').map(Number)
  const now = new Date()
  const n = (now.getFullYear() - year) * 12 + now.getMonth() + 1 - month
  return n < 1 ? 'just started' : `${n} ${n === 1 ? 'month' : 'months'} so far`
}
