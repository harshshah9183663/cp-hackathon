import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { performAnalysis } from '@/lib/analysis/perform-analysis'

export const runtime = 'nodejs'
export const maxDuration = 300

const bodySchema = z.object({
  call_id: z.string().uuid(),
  transcript: z.string(),
})

export async function POST(request: NextRequest) {
  try {
    let payload: z.infer<typeof bodySchema>
    try {
      const json: unknown = await request.json()
      const parsed = bodySchema.safeParse(json)
      if (!parsed.success) {
        return NextResponse.json(
          { error: 'Invalid body: expected { call_id, transcript }' },
          { status: 400 },
        )
      }
      payload = parsed.data
    } catch {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
    }

    const { call_id: callId, transcript } = payload

    try {
      await performAnalysis(callId, transcript)
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Analysis failed'
      return NextResponse.json({ error: message }, { status: 500 })
    }

    return NextResponse.json({ ok: true, call_id: callId })
  } catch (e) {
    console.error(e)
    const message = e instanceof Error ? e.message : 'Analysis failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
