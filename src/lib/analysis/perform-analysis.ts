import { z } from 'zod'
import { openai } from '@/lib/openai'
import { createServiceRoleSupabaseClient } from '@/lib/supabase'
import { insertCallAnalysisRow } from '@/lib/analysis/insert-call-analysis'
import { runAnalyzeCall } from '@/lib/diarization/run-analyze-call'

const analysisJsonSchema = z.object({
  sentiment: z.string().nullable().optional(),
  sentiment_score: z.number().int().min(0).max(100).nullable().optional(),
  agent_score: z.number().int().min(0).max(100).nullable().optional(),
  agent_score_reasoning: z.string().nullable().optional(),
  summary: z.string().nullable().optional(),
  keywords: z.array(z.string()).nullable().optional(),
  topics: z.array(z.string()).nullable().optional(),
  competitors: z.array(z.string()).nullable().optional(),
  objections: z.array(z.string()).nullable().optional(),
  budget_discussed: z.boolean().nullable().optional(),
  budget_details: z.string().nullable().optional(),
  follow_ups: z.array(z.string()).nullable().optional(),
  recommendations: z.array(z.string()).nullable().optional(),
  meeting_notes: z.string().nullable().optional(),
})

export type AnalysisPayload = z.infer<typeof analysisJsonSchema>

export async function performAnalysis(
  callId: string,
  transcript: string,
): Promise<void> {
  const supabase = createServiceRoleSupabaseClient()

  let analysisPayload: AnalysisPayload = {
    summary: transcript.slice(0, 2000) || null,
  }

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content:
            'You are a sales call analyst. Reply with a single JSON object only, no markdown.',
        },
        {
          role: 'user',
          content: `Analyze this sales call transcript. Return JSON with keys: sentiment (string), sentiment_score (0-100 integer), agent_score (0-100 integer), agent_score_reasoning (string: 2-4 sentences explaining why the agent score was assigned, citing specific behaviors from the call), summary (string), keywords (string array), topics (string array), competitors (string array: named competitors or alternatives the prospect mentioned—use [] if none named), objections (string array), budget_discussed (boolean), budget_details (string or null), follow_ups (string array), recommendations (string array), meeting_notes (string). Transcript:\n\n${transcript}`,
        },
      ],
      response_format: { type: 'json_object' },
    })

    const raw = completion.choices[0]?.message?.content
    if (raw) {
      try {
        const parsedJson = JSON.parse(raw) as unknown
        const safe = analysisJsonSchema.safeParse(parsedJson)
        if (safe.success) {
          analysisPayload = safe.data
        }
      } catch {
        /* invalid JSON */
      }
    }
  } catch (e) {
    console.error('GPT analysis failed:', e)
  }

  const insertRow = {
    call_id: callId,
    sentiment: analysisPayload.sentiment ?? null,
    sentiment_score: analysisPayload.sentiment_score ?? null,
    agent_score: analysisPayload.agent_score ?? null,
    agent_score_reasoning: analysisPayload.agent_score_reasoning ?? null,
    summary: analysisPayload.summary ?? null,
    keywords: analysisPayload.keywords ?? null,
    topics: analysisPayload.topics ?? null,
    competitors: analysisPayload.competitors ?? null,
    objections: analysisPayload.objections ?? null,
    budget_discussed: analysisPayload.budget_discussed ?? null,
    budget_details: analysisPayload.budget_details ?? null,
    follow_ups: analysisPayload.follow_ups ?? null,
    recommendations: analysisPayload.recommendations ?? null,
    meeting_notes: analysisPayload.meeting_notes ?? null,
  }

  const { error: analysisError } = await insertCallAnalysisRow(
    supabase,
    insertRow,
  )

  if (analysisError) {
    console.error(analysisError)
    await supabase.from('calls').update({ status: 'failed' }).eq('id', callId)
    throw new Error(analysisError.message || 'Could not save analysis')
  }

  const { error: completeError } = await supabase
    .from('calls')
    .update({ status: 'completed' })
    .eq('id', callId)

  if (completeError) {
    console.error(completeError)
    throw new Error('Could not update call status')
  }

  // Speaking ratio from diarized audio (AssemblyAI) — needs public audio_url
  const { data: audioRow } = await supabase
    .from('calls')
    .select('audio_url')
    .eq('id', callId)
    .maybeSingle()

  if (audioRow?.audio_url?.trim()) {
    try {
      await runAnalyzeCall({ callId, audioUrl: audioRow.audio_url })
    } catch (e) {
      console.warn('Speaker diarization after analysis (non-fatal):', e)
    }
  }
}
