import { createServiceRoleSupabaseClient } from '@/lib/supabase'

export type DashboardTableRow = {
  id: string
  file_name: string
  created_at: string
  duration: number | null
  sentiment: string | null
  sentiment_score: number | null
  agent_score: number | null
  status: string
}

export type DashboardStats = {
  totalCalls: number
  totalCallsDelta: number | null
  avgSentiment: number | null
  avgSentimentDelta: number | null
  avgAgentScore: number | null
  avgAgentDelta: number | null
  callsThisWeek: number
  callsThisWeekDelta: number | null
}

export type BarPoint = { name: string; score: number }
export type DonutSlice = { name: string; value: number; key: 'positive' | 'neutral' | 'negative' }

export type DashboardData = {
  stats: DashboardStats
  barChart: BarPoint[]
  donut: DonutSlice[]
  donutTotal: number
  rows: DashboardTableRow[]
}

function percentDelta(current: number, previous: number): number | null {
  if (previous === 0) {
    return current === 0 ? 0 : 100
  }
  return ((current - previous) / previous) * 100
}

function startOfDayUtc(d: Date): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()))
}

function daysAgoUtc(days: number): Date {
  const d = new Date()
  d.setUTCDate(d.getUTCDate() - days)
  return startOfDayUtc(d)
}

type AnalysisRow = {
  sentiment: string | null
  sentiment_score: number | null
  agent_score: number | null
  call_id: string
  created_at?: string
}

function sentimentCategory(a: {
  sentiment: string | null
  sentiment_score: number | null
}): 'positive' | 'neutral' | 'negative' {
  if (a.sentiment_score != null) {
    if (a.sentiment_score >= 66) return 'positive'
    if (a.sentiment_score >= 34) return 'neutral'
    return 'negative'
  }
  const s = (a.sentiment || '').toLowerCase()
  if (
    s.includes('positive') ||
    s.includes('good') ||
    s.includes('strong')
  ) {
    return 'positive'
  }
  if (
    s.includes('negative') ||
    s.includes('poor') ||
    s.includes('weak') ||
    s.includes('bad')
  ) {
    return 'negative'
  }
  return 'neutral'
}

export async function getDashboardData(): Promise<DashboardData> {
  const empty: DashboardData = {
    stats: {
      totalCalls: 0,
      totalCallsDelta: null,
      avgSentiment: null,
      avgSentimentDelta: null,
      avgAgentScore: null,
      avgAgentDelta: null,
      callsThisWeek: 0,
      callsThisWeekDelta: null,
    },
    barChart: [],
    donut: [
      { name: 'Positive', value: 0, key: 'positive' },
      { name: 'Neutral', value: 0, key: 'neutral' },
      { name: 'Negative', value: 0, key: 'negative' },
    ],
    donutTotal: 0,
    rows: [],
  }

  try {
    const supabase = createServiceRoleSupabaseClient()

    const { data: calls, error: callsError } = await supabase
      .from('calls')
      .select('id, file_name, created_at, duration, status')
      .order('created_at', { ascending: false })

    if (callsError) {
      console.error(callsError)
      return empty
    }

    const { data: analyses, error: analysisError } = await supabase
      .from('call_analysis')
      .select('call_id, sentiment, sentiment_score, agent_score, created_at')

    if (analysisError) {
      console.error(analysisError)
    }

    const analysisByCall = new Map<string, AnalysisRow>()
    for (const row of analyses ?? []) {
      if (!row.call_id) continue
      analysisByCall.set(row.call_id, row as AnalysisRow)
    }

    const now = new Date()
    const sevenAgo = daysAgoUtc(7)
    const fourteenAgo = daysAgoUtc(14)
    const thirtyAgo = daysAgoUtc(30)
    const sixtyAgo = daysAgoUtc(60)

    const callsList = calls ?? []
    const totalCalls = callsList.length

    const countBetween = (start: Date, end: Date) =>
      callsList.filter((c) => {
        const t = new Date(c.created_at).getTime()
        return t >= start.getTime() && t < end.getTime()
      }).length

    const thisWeekCount = callsList.filter(
      (c) => new Date(c.created_at) >= sevenAgo,
    ).length
    const prevWeekCount = countBetween(fourteenAgo, sevenAgo)

    const last30 = countBetween(thirtyAgo, now)
    const prev30 = countBetween(sixtyAgo, thirtyAgo)

    const allScores = (analyses ?? [])
      .map((a) => a.sentiment_score)
      .filter((n): n is number => n != null && !Number.isNaN(n))
    const avgSentiment =
      allScores.length > 0
        ? allScores.reduce((a, b) => a + b, 0) / allScores.length
        : null

    const scores7 = (analyses ?? []).filter((a) => {
      const t = a.created_at ? new Date(a.created_at) : null
      return (
        t &&
        t >= sevenAgo &&
        a.sentiment_score != null &&
        !Number.isNaN(a.sentiment_score)
      )
    })
    const scoresPrev7 = (analyses ?? []).filter((a) => {
      const t = a.created_at ? new Date(a.created_at) : null
      return (
        t &&
        t >= fourteenAgo &&
        t < sevenAgo &&
        a.sentiment_score != null &&
        !Number.isNaN(a.sentiment_score)
      )
    })
    const avgSent7 =
      scores7.length > 0
        ? scores7.reduce((s, a) => s + (a.sentiment_score ?? 0), 0) /
          scores7.length
        : null
    const avgSentPrev7 =
      scoresPrev7.length > 0
        ? scoresPrev7.reduce((s, a) => s + (a.sentiment_score ?? 0), 0) /
          scoresPrev7.length
        : null

    const agentAll = (analyses ?? [])
      .map((a) => a.agent_score)
      .filter((n): n is number => n != null && !Number.isNaN(n))
    const avgAgent =
      agentAll.length > 0
        ? agentAll.reduce((a, b) => a + b, 0) / agentAll.length
        : null

    const agent7 = (analyses ?? []).filter((a) => {
      const t = a.created_at ? new Date(a.created_at) : null
      return (
        t &&
        t >= sevenAgo &&
        a.agent_score != null &&
        !Number.isNaN(a.agent_score)
      )
    })
    const agentPrev7 = (analyses ?? []).filter((a) => {
      const t = a.created_at ? new Date(a.created_at) : null
      return (
        t &&
        t >= fourteenAgo &&
        t < sevenAgo &&
        a.agent_score != null &&
        !Number.isNaN(a.agent_score)
      )
    })
    const avgAgent7 =
      agent7.length > 0
        ? agent7.reduce((s, a) => s + (a.agent_score ?? 0), 0) / agent7.length
        : null
    const avgAgentPrev7 =
      agentPrev7.length > 0
        ? agentPrev7.reduce((s, a) => s + (a.agent_score ?? 0), 0) /
          agentPrev7.length
        : null

    const stats: DashboardStats = {
      totalCalls,
      totalCallsDelta:
        last30 === 0 && prev30 === 0 ? null : percentDelta(last30, prev30),
      avgSentiment: avgSentiment != null ? Math.round(avgSentiment) : null,
      avgSentimentDelta:
        avgSent7 != null && avgSentPrev7 != null
          ? percentDelta(avgSent7, avgSentPrev7)
          : null,
      avgAgentScore: avgAgent != null ? Math.round(avgAgent) : null,
      avgAgentDelta:
        avgAgent7 != null && avgAgentPrev7 != null
          ? percentDelta(avgAgent7, avgAgentPrev7)
          : null,
      callsThisWeek: thisWeekCount,
      callsThisWeekDelta:
        prevWeekCount === 0 && thisWeekCount === 0
          ? null
          : percentDelta(thisWeekCount, prevWeekCount),
    }

    const last10 = [...callsList]
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      )
      .slice(0, 10)
      .reverse()

    const barChart: BarPoint[] = last10.map((c, i) => {
      const a = analysisByCall.get(c.id)
      const score = a?.agent_score != null ? Math.round(a.agent_score) : 0
      const short =
        c.file_name.length > 14
          ? `${c.file_name.slice(0, 12)}…`
          : c.file_name || `Call ${i + 1}`
      return { name: short || `#${i + 1}`, score }
    })

    let pos = 0
    let neu = 0
    let neg = 0
    for (const a of analyses ?? []) {
      const cat = sentimentCategory({
        sentiment: a.sentiment,
        sentiment_score: a.sentiment_score,
      })
      if (cat === 'positive') pos += 1
      else if (cat === 'negative') neg += 1
      else neu += 1
    }
    const donutTotal = pos + neu + neg
    const donut: DonutSlice[] = [
      { name: 'Positive', value: pos, key: 'positive' },
      { name: 'Neutral', value: neu, key: 'neutral' },
      { name: 'Negative', value: neg, key: 'negative' },
    ]

    const rows: DashboardTableRow[] = callsList.map((c) => {
      const a = analysisByCall.get(c.id)
      return {
        id: c.id,
        file_name: c.file_name,
        created_at: c.created_at,
        duration: c.duration,
        sentiment: a?.sentiment ?? null,
        sentiment_score: a?.sentiment_score ?? null,
        agent_score: a?.agent_score ?? null,
        status: c.status,
      }
    })

    return {
      stats,
      barChart,
      donut,
      donutTotal,
      rows,
    }
  } catch (e) {
    console.error(e)
    return empty
  }
}
