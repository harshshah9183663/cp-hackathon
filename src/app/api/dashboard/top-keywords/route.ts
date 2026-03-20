import { NextResponse, type NextRequest } from 'next/server'
import { getTopKeywords } from '@/lib/data/top-keywords'

export const runtime = 'nodejs'

/**
 * GET /api/dashboard/top-keywords?limit=10
 *
 * Returns aggregated keyword frequencies across all calls (from `call_analysis.keywords`).
 */
export async function GET(request: NextRequest) {
  try {
    const raw = request.nextUrl.searchParams.get('limit')
    const limit = raw ? Number.parseInt(raw, 10) : 10
    const safeLimit = Number.isFinite(limit) ? limit : 10

    const items = await getTopKeywords(safeLimit)
    return NextResponse.json(items)
  } catch (e) {
    console.error(e)
    return NextResponse.json(
      { error: 'Failed to load top keywords' },
      { status: 500 },
    )
  }
}
