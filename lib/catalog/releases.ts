/** The releases of the last 12 months, with the oldest month first. */
export type Releases = {
  /** The first month, such as 2026-02. */
  from: string
  counts: readonly number[]
}

const monthName = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const dayName = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

const inNumbers = (count: number) => (count === 0 ? 'no releases' : `${count} ${count === 1 ? 'release' : 'releases'}`)

/** One text for each month, such as "November 2026: 4 releases". */
export function describeMonths({ from, counts }: Releases) {
  const [year = 0, month = 1] = from.split('-').map(Number)
  return counts.map((count, i) => ({ count, text: `${monthName.format(Date.UTC(year, month - 1 + i, 1))}: ${inNumbers(count)}` }))
}

/** All of them in one line, for a screen reader. */
export function describeReleases({ counts }: Releases) {
  const text = inNumbers(counts.reduce((sum, count) => sum + count, 0))
  return `${text.charAt(0).toUpperCase()}${text.slice(1)} in the last 12 months`
}

export const dayInWords = (day: string) => dayName.format(new Date(day))

const DAY = 86_400_000
const past = (count: number, unit: string) => `${count} ${unit}${count === 1 ? '' : 's'} ago`

/** How long ago a day such as 2026-11-29 was. */
export function timeAgo(day: string, now = new Date()) {
  const days = Math.floor(now.getTime() / DAY) - Math.floor(Date.parse(day) / DAY)
  if (days <= 0) return 'today'
  if (days === 1) return 'yesterday'
  if (days < 14) return past(days, 'day')
  if (days < 61) return past(Math.round(days / 7), 'week')
  if (days < 730) return past(Math.round(days / 30.44), 'month')
  return past(Math.floor(days / 365.25), 'year')
}
