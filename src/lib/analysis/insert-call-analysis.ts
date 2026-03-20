import type { SupabaseClient } from '@supabase/supabase-js'

const REASONING_LEADER = 'Agent score reasoning:\n'

export type CallAnalysisInsert = {
  call_id: string
  sentiment: string | null
  sentiment_score: number | null
  agent_score: number | null
  agent_score_reasoning: string | null
  summary: string | null
  keywords: unknown
  topics: unknown
  competitors: unknown
  objections: unknown
  budget_discussed: boolean | null
  budget_details: string | null
  follow_ups: unknown
  recommendations: unknown
  meeting_notes: string | null
}

function mergeReasoningIntoMeetingNotes(
  reasoning: string | null,
  meetingNotes: string | null,
): string | null {
  const parts: string[] = []
  if (reasoning?.trim()) {
    parts.push(`${REASONING_LEADER}${reasoning.trim()}`)
  }
  if (meetingNotes?.trim()) {
    parts.push(meetingNotes.trim())
  }
  return parts.length ? parts.join('\n\n') : null
}

function isAgentScoreReasoningSchemaError(message: string): boolean {
  const m = message.toLowerCase()
  return (
    m.includes('agent_score_reasoning') ||
    (m.includes('schema cache') && m.includes('call_analysis'))
  )
}

/**
 * Inserts call_analysis. If `agent_score_reasoning` is missing in the DB
 * (migration not applied / stale PostgREST cache), retries without that
 * column and stores reasoning inside meeting_notes instead.
 */
export async function insertCallAnalysisRow(
  supabase: SupabaseClient,
  row: CallAnalysisInsert,
): Promise<{ error: { message: string } | null }> {
  const { error: first } = await supabase.from('call_analysis').insert(row)

  if (!first) {
    return { error: null }
  }

  if (!isAgentScoreReasoningSchemaError(first.message)) {
    return { error: first }
  }

  const {
    agent_score_reasoning: reasoning,
    meeting_notes: notes,
    ...withoutReasoningCol
  } = row

  const mergedNotes = mergeReasoningIntoMeetingNotes(reasoning, notes)

  const { error: second } = await supabase
    .from('call_analysis')
    .insert({
      ...withoutReasoningCol,
      meeting_notes: mergedNotes,
    })

  return { error: second }
}

/** Read reasoning from dedicated column or legacy meeting_notes prefix */
export function getAgentScoreReasoningDisplay(
  analysis: {
    agent_score_reasoning?: string | null
    meeting_notes?: string | null
  } | null,
): string | null {
  if (!analysis) return null
  const direct = analysis.agent_score_reasoning?.trim()
  if (direct) return direct

  const notes = analysis.meeting_notes ?? ''
  if (!notes.startsWith(REASONING_LEADER)) return null

  const body = notes.slice(REASONING_LEADER.length)
  const split = body.indexOf('\n\n')
  const reasoningOnly = split === -1 ? body : body.slice(0, split)
  return reasoningOnly.trim() || null
}
