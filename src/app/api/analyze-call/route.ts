import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { runAnalyzeCall } from '@/lib/diarization/run-analyze-call'
import { createServiceRoleSupabaseClient } from '@/lib/supabase'

export const runtime = 'nodejs'
export const maxDuration = 300

const bodySchema = z.object({
  call_id: z.string().uuid(),
})

/**
 * POST /api/analyze-call
 * Body: { call_id: string }
 *
 * Submits call audio to AssemblyAI with speaker diarization, waits for completion,
 * computes agent/customer speaking ratios, saves to `calls`, returns JSON.
 *
 * @example
 * ```ts
 * const res = await fetch('/api/analyze-call', {
 *   method: 'POST',
 *   headers: { 'Content-Type': 'application/json' },
 *   body: JSON.stringify({ call_id: callId }),
 * })
 * const data = await res.json()
 * ```
 */
export async function POST(request: NextRequest) {
  try {
    const json: unknown = await request.json()
    const parsed = bodySchema.safeParse(json)
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid body: expected { call_id: uuid }' },
        { status: 400 },
      )
    }

    const { call_id: callId } = parsed.data
    const supabase = createServiceRoleSupabaseClient()

    const { data: call, error: callErr } = await supabase
      .from('calls')
      .select('id, audio_url')
      .eq('id', callId)
      .maybeSingle()

    if (callErr || !call) {
      return NextResponse.json({ error: 'Call not found' }, { status: 404 })
    }

    if (!call.audio_url?.trim()) {
      return NextResponse.json(
        {
          error:
            'Call has no audio_url. Ensure the recording is stored in Supabase Storage.',
        },
        { status: 400 },
      )
    }

    const result = await runAnalyzeCall({
      callId,
      audioUrl: call.audio_url,
    })

    return NextResponse.json({
      ok: true,
      callId: result.callId,
      /** Utterance durations in ms (from diarization) */
      agentTime: result.agentTime,
      customerTime: result.customerTime,
      totalTime: result.totalTime,
      totalDurationSeconds: result.totalDurationSeconds,
      agentTimeSeconds: result.agentTimeSeconds,
      customerTimeSeconds: result.customerTimeSeconds,
      agentPercent: result.agentPercent,
      customerPercent: result.customerPercent,
    })
  } catch (e) {
    console.error(e)
    const message =
      e instanceof Error ? e.message : 'Speaker analysis failed'
    const status =
      message.includes('ASSEMBLYAI_API_KEY') ||
      message.includes('No audio_url')
        ? 400
        : 500
    return NextResponse.json({ error: message }, { status })
  }
}
