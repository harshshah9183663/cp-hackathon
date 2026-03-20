import {
  countKeywordsFromRows,
  topKeywordsFromCounts,
  type KeywordCount,
} from '@/lib/keywords/aggregate-keywords'
import { createServiceRoleSupabaseClient } from '@/lib/supabase'

const DEFAULT_LIMIT = 10
const MAX_LIMIT = 50

export type { KeywordCount as TopKeywordItem }

/**
 * Loads all `call_analysis.keywords` rows and returns the most frequent keywords.
 */
export async function getTopKeywords(
  limit: number = DEFAULT_LIMIT,
): Promise<KeywordCount[]> {
  const capped = Math.min(Math.max(1, limit), MAX_LIMIT)

  try {
    const supabase = createServiceRoleSupabaseClient()
    const { data, error } = await supabase
      .from('call_analysis')
      .select('keywords')

    if (error) {
      console.error('getTopKeywords:', error)
      return []
    }

    const counts = countKeywordsFromRows(data ?? [])
    return topKeywordsFromCounts(counts, capped)
  } catch (e) {
    console.error(e)
    return []
  }
}
