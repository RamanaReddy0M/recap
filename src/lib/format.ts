import { format as fmt } from 'date-fns'

export function formatDate(iso: string): string {
  return fmt(new Date(iso), 'MMM d')
}

export function formatDateLong(iso: string): string {
  return fmt(new Date(iso), 'MMMM d, yyyy')
}

export function formatTime(iso: string): string {
  return fmt(new Date(iso), 'h:mm a')
}

/** e.g. "Feb 10, 2026 at 2:04 PM" */
export function formatDateTime(iso: string): string {
  return fmt(new Date(iso), 'MMM d, yyyy \'at\' h:mm a')
}

/** Start of year as YYYY-MM-DD */
export function startOfYearISO(date: Date): string {
  return fmt(new Date(date.getFullYear(), 0, 1), 'yyyy-MM-dd')
}

/** End of year as YYYY-MM-DD */
export function endOfYearISO(date: Date): string {
  return fmt(new Date(date.getFullYear(), 11, 31), 'yyyy-MM-dd')
}

/** Date as YYYY-MM-DD */
export function dateToISO(date: Date): string {
  return fmt(date, 'yyyy-MM-dd')
}

/** Today as YYYY-MM-DD */
export function todayISO(): string {
  return dateToISO(new Date())
}

/** Convert YYYY-MM-DD to API createdAfter value (start of day UTC) */
export function toCreatedAfter(dateStr: string): string {
  return `${dateStr}T00:00:00Z`
}

/** Convert YYYY-MM-DD to API createdBefore value (end of day UTC) */
export function toCreatedBefore(dateStr: string): string {
  return `${dateStr}T23:59:59Z`
}

export function formatDateTimeRange(start: string, end: string): string {
  return `${formatTime(start)} – ${formatTime(end)}`
}

export function formatRelative(iso: string): string {
  const d = new Date(iso)
  const now = new Date()
  const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24))
  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return formatDate(iso)
  return formatDate(iso)
}

/** Format duration in seconds; returns "—" for invalid or out-of-range (> 10h) values. */
export function formatDuration(seconds: number | null | undefined): string {
  if (seconds == null || typeof seconds !== 'number' || seconds <= 0) return '—'
  if (seconds > 36000) return '—' // > 10 hours = bad data
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (h > 0 && m > 0) return `${h}h ${m}m`
  if (h > 0) return `${h}h`
  if (m > 0) return `${m}m`
  return '<1m'
}

export function formatDurationMinutes(totalMinutes: number): string {
  if (totalMinutes <= 0 || totalMinutes > 600) return '—' // > 10h in minutes
  if (totalMinutes < 60) return `${totalMinutes}m`
  const h = Math.floor(totalMinutes / 60)
  const m = totalMinutes % 60
  return m ? `${h}h ${m}m` : `${h}h`
}

/** e.g. "Oct 2025" or "Oct 2025 → Jan 2026" */
export function formatDateRange(first: string, last: string): string {
  const f = new Date(first)
  const l = new Date(last)
  const fmtMonth = (d: Date) =>
    fmt(d, 'MMM yyyy')
  if (
    f.getMonth() === l.getMonth() &&
    f.getFullYear() === l.getFullYear()
  ) {
    return fmtMonth(f)
  }
  return `${fmtMonth(f)} → ${fmtMonth(l)}`
}

/** e.g. "Oct 16, 2025" for table column */
export function formatShortDate(iso: string): string {
  return fmt(new Date(iso), 'MMM d, yyyy')
}

/** Format job duration from createdAt to completedAt. Returns "—" if not completed. */
export function formatJobDuration(createdAt: string, completedAt?: string | null): string {
  if (!completedAt) return '—'
  const ms = new Date(completedAt).getTime() - new Date(createdAt).getTime()
  if (ms < 1000) return '<1s'
  const seconds = Math.round(ms / 1000)
  if (seconds < 60) return `${seconds}s`
  const minutes = Math.floor(seconds / 60)
  const secs = seconds % 60
  return secs > 0 ? `${minutes}m ${secs}s` : `${minutes}m`
}
