/** Display as "X min Y sec" or "Y sec" if under 1 minute */
export function formatDurationMinSec(seconds: number | null): string {
  if (seconds == null || seconds < 0) return '—'
  const total = Math.floor(seconds)
  const m = Math.floor(total / 60)
  const s = total % 60
  if (m === 0) {
    return `${s} sec`
  }
  return `${m} min ${s} sec`
}

/** Legacy mm:ss (kept for any callers) */
export function formatDurationSeconds(seconds: number | null): string {
  if (seconds == null || seconds < 0) return '—'
  const m = Math.floor(seconds / 60)
  const sec = Math.floor(seconds % 60)
  return `${m}:${sec.toString().padStart(2, '0')}`
}

export function formatShortDate(iso: string): string {
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(iso))
}
