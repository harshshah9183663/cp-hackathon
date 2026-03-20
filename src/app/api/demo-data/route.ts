import { NextResponse } from 'next/server'
import { insertCallAnalysisRow } from '@/lib/analysis/insert-call-analysis'
import { DEMO_SAMPLES } from '@/lib/demo-data'
import { createServiceRoleSupabaseClient } from '@/lib/supabase'

export const runtime = 'nodejs'
export const maxDuration = 60

export async function POST() {
  try {
    const supabase = createServiceRoleSupabaseClient()
    let inserted = 0

    for (const sample of DEMO_SAMPLES) {
      const { data: callRow, error: callError } = await supabase
        .from('calls')
        .insert({
          file_name: sample.file_name,
          transcript: sample.transcript,
          duration: sample.duration,
          status: 'completed',
        })
        .select('id')
        .single()

      if (callError || !callRow) {
        console.error(callError)
        return NextResponse.json(
          { error: callError?.message ?? 'Failed to insert demo call' },
          { status: 500 },
        )
      }

      const a = sample.analysis
      const { error: analysisError } = await insertCallAnalysisRow(supabase, {
        call_id: callRow.id,
        sentiment: a.sentiment,
        sentiment_score: a.sentiment_score,
        agent_score: a.agent_score,
        agent_score_reasoning: a.agent_score_reasoning,
        summary: a.summary,
        keywords: a.keywords,
        topics: a.topics,
        competitors: a.competitors,
        objections: a.objections,
        budget_discussed: a.budget_discussed,
        budget_details: a.budget_details,
        follow_ups: a.follow_ups,
        recommendations: a.recommendations,
        meeting_notes: a.meeting_notes,
      })

      if (analysisError) {
        console.error(analysisError)
        await supabase.from('calls').delete().eq('id', callRow.id)
        return NextResponse.json(
          {
            error: analysisError.message || 'Failed to insert demo analysis',
          },
          { status: 500 },
        )
      }

      inserted += 1
    }

    return NextResponse.json({ ok: true, inserted })
  } catch (e) {
    console.error(e)
    const message = e instanceof Error ? e.message : 'Demo data failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
