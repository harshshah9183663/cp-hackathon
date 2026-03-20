import type { Json } from '@/types'

export type KeywordCount = {
  keyword: string
  count: number
}

/**
 * Normalizes a keyword for deduplication (trim + lowercase).
 */
export function normalizeKeyword(raw: string): string {
  return raw.trim().toLowerCase()
}

/**
 * Parses a `call_analysis.keywords` JSON value into a list of non-empty strings.
 */
export function keywordsFromJson(value: Json | null | undefined): string[] {
  if (value === null || value === undefined) return []
  if (!Array.isArray(value)) return []
  return value.filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
}

/**
 * Merges keyword arrays from many analyses into frequency counts (normalized keys).
 */
export function countKeywordsFromRows(
  rows: Array<{ keywords: Json | null | undefined }>,
): Map<string, number> {
  const counts = new Map<string, number>()
  for (const row of rows) {
    const list = keywordsFromJson(row.keywords ?? null)
    for (const k of list) {
      const key = normalizeKeyword(k)
      if (!key) continue
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
  }
  return counts
}

/**
 * Sorts by count descending, then keyword ascending; returns top `limit` entries.
 */
export function topKeywordsFromCounts(
  counts: Map<string, number>,
  limit: number,
): KeywordCount[] {
  const sorted = [...counts.entries()].sort((a, b) => {
    if (b[1] !== a[1]) return b[1] - a[1]
    return a[0].localeCompare(b[0])
  })
  return sorted.slice(0, Math.max(0, limit)).map(([keyword, count]) => ({
    keyword,
    count,
  }))
}
