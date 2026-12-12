/** The spans a specialist can look at, in days (the backend allows 366) */
export const STAT_RANGES = [7, 30, 90] as const
export type StatRange = (typeof STAT_RANGES)[number]

/** The backend counts by Beirut calendar day */
const TIME_ZONE = "Asia/Beirut"

/** Today in Beirut, as YYYY-MM-DD */
export function beirutToday(now = new Date()): string {
  // en-CA writes dates as YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now)
}

/** The first of the last `days` days, today included, as YYYY-MM-DD */
export function rangeStart(days: number, now = new Date()): string {
  const [year, month, day] = beirutToday(now).split("-").map(Number)
  const start = new Date(Date.UTC(year!, month! - 1, day! - (days - 1)))
  return start.toISOString().slice(0, 10)
}

/** A YYYY-MM-DD day as a Date to format with `timeZone: "UTC"` */
export function dayDate(day: string): Date {
  return new Date(`${day}T00:00:00Z`)
}

/**
 * The top of a chart's scale: the smallest 1, 2 or 5 times a power of ten
 * that holds the highest value (12 -> 20, 300 -> 500), at least 1
 */
export function scaleTop(highest: number): number {
  if (highest <= 1) return 1
  const power = 10 ** Math.floor(Math.log10(highest))
  const step = [1, 2, 5, 10].find((m) => m * power >= highest) ?? 10
  return step * power
}
