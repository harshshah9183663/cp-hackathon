import { NextResponse, type NextRequest } from 'next/server'
import { toFile } from 'openai'
import { getAudioDurationSeconds } from '@/lib/audio-duration'
import { openai } from '@/lib/openai'
import { createServiceRoleSupabaseClient } from '@/lib/supabase'
import { runAnalyzeCall } from '@/lib/diarization/run-analyze-call'
import { uploadCallAudioToStorage } from '@/lib/storage-audio'

export const runtime = 'nodejs'
export const maxDuration = 300

const MAX_BYTES = 25 * 1024 * 1024
const ALLOWED_EXT = new Set(['.mp3', '.mp4', '.wav', '.m4a'])

function extension(name: string): string {
  const i = name.lastIndexOf('.')
  return i >= 0 ? name.slice(i).toLowerCase() : ''
}

export async function POST(request: NextRequest) {
  let callId: string | null = null

  try {
    const formData = await request.formData()
    const file = formData.get('file')

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Missing file' }, { status: 400 })
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: 'File must be 25MB or smaller' },
        { status: 400 },
      )
    }

    const ext = extension(file.name)
    if (!ALLOWED_EXT.has(ext)) {
      return NextResponse.json(
        { error: 'Allowed types: .mp3, .mp4, .wav, .m4a' },
        { status: 400 },
      )
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const durationSeconds = await getAudioDurationSeconds(buffer, file.name)

    const uploadable = await toFile(buffer, file.name, { type: file.type })

    const transcription = await openai.audio.transcriptions.create({
      file: uploadable,
      model: 'whisper-1',
    })

    const transcriptText = transcription.text?.trim() ?? ''

    const supabase = createServiceRoleSupabaseClient()

    const { data: callRow, error: insertError } = await supabase
      .from('calls')
      .insert({
        file_name: file.name,
        transcript: transcriptText || null,
        status: 'processing',
        duration: durationSeconds,
        audio_url: null,
      })
      .select('id')
      .single()

    if (insertError || !callRow) {
      console.error(insertError)
      return NextResponse.json(
        { error: 'Could not save call to database' },
        { status: 500 },
      )
    }

    callId = callRow.id
    const id = callRow.id

    const uploaded = await uploadCallAudioToStorage(
      supabase,
      id,
      buffer,
      file.name,
      file.type || 'application/octet-stream',
    )

    if (uploaded?.publicUrl) {
      const { error: urlErr } = await supabase
        .from('calls')
        .update({ audio_url: uploaded.publicUrl })
        .eq('id', id)
      if (urlErr) {
        console.error('Failed to save audio_url:', urlErr)
      }
    } else {
      console.warn(
        'Audio upload skipped or failed — ensure bucket "audio-files" exists and is public.',
      )
    }

    const analyzeUrl = new URL('/api/analyze', request.nextUrl.origin)
    let analyzeRes: Response
    try {
      analyzeRes = await fetch(analyzeUrl.toString(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          call_id: callId,
          transcript: transcriptText,
        }),
      })
    } catch (fetchErr) {
      console.error('Analyze request failed:', fetchErr)
      await supabase.from('calls').update({ status: 'failed' }).eq('id', callId)
      return NextResponse.json(
        {
          error:
            fetchErr instanceof Error
              ? fetchErr.message
              : 'Could not reach analyze endpoint',
        },
        { status: 500 },
      )
    }

    if (!analyzeRes.ok) {
      let errMessage = 'Analysis failed'
      try {
        const errBody = (await analyzeRes.json()) as { error?: string }
        if (typeof errBody.error === 'string') {
          errMessage = errBody.error
        }
      } catch {
        /* use default */
      }
      await supabase.from('calls').update({ status: 'failed' }).eq('id', callId)
      return NextResponse.json({ error: errMessage }, { status: 500 })
    }

    // When there is no public URL, performAnalysis cannot run diarization; use upload buffer.
    if (!uploaded?.publicUrl) {
      try {
        await runAnalyzeCall({
          callId: id,
          audioBuffer: buffer,
          fileName: file.name,
          contentType: file.type || undefined,
        })
      } catch (diarErr) {
        console.warn('AssemblyAI speaker diarization failed (non-fatal):', diarErr)
      }
    }

    return NextResponse.json({
      call_id: callId,
      transcript: transcriptText,
    })
  } catch (e) {
    console.error(e)
    if (callId) {
      try {
        const supabase = createServiceRoleSupabaseClient()
        await supabase.from('calls').update({ status: 'failed' }).eq('id', callId)
      } catch {
        /* ignore */
      }
    }
    const message = e instanceof Error ? e.message : 'Transcription failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
