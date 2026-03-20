import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { performAnalysis } from '@/lib/analysis/perform-analysis'
import { createServiceRoleSupabaseClient } from '@/lib/supabase'

export const runtime = 'nodejs'
export const maxDuration = 300

const bodySchema = z.object({
  call_id: z.string().uuid(),
})

export async function POST(request: NextRequest) {
  try {
    const json: unknown = await request.json()
    const parsed = bodySchema.safeParse(json)
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid body: expected { call_id }' },
        { status: 400 },
      )
    }

    const { call_id: callId } = parsed.data
    const supabase = createServiceRoleSupabaseClient()

    const { data: call, error: callError } = await supabase
      .from('calls')
      .select('id, transcript')
      .eq('id', callId)
      .maybeSingle()

    if (callError || !call) {
      return NextResponse.json({ error: 'Call not found' }, { status: 404 })
    }

    const transcript = call.transcript?.trim()
    if (!transcript) {
      return NextResponse.json(
        { error: 'No transcript available for this call' },
        { status: 400 },
      )
    }

    await supabase.from('calls').update({ status: 'processing' }).eq('id', callId)

    const { error: delError } = await supabase
      .from('call_analysis')
      .delete()
      .eq('call_id', callId)

    if (delError) {
      console.error(delError)
      return NextResponse.json(
        { error: 'Could not clear previous analysis' },
        { status: 500 },
      )
    }

    try {
      await performAnalysis(callId, transcript)
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Re-analysis failed'
      return NextResponse.json({ error: message }, { status: 500 })
    }

    return NextResponse.json({ ok: true, call_id: callId })
  } catch (e) {
    console.error(e)
    const message = e instanceof Error ? e.message : 'Re-analysis failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
