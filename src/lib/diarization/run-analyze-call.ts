import {
  submitTranscriptFromUploadUrl,
  submitTranscriptWithDiarization,
  uploadAudioBuffer,
  waitForTranscriptCompletion,
} from '@/lib/assemblyai/client'
import {
  calculateSpeakerPercentages,
  calculateSpeakerTime,
  type DiarizedUtterance,
  type SpeakerRatioResult,
  type SpeakerTimeResult,
} from '@/lib/diarization/calculate-speaker-percentages'
import { createServiceRoleSupabaseClient } from '@/lib/supabase'

export type AnalyzeCallResult = SpeakerRatioResult &
  SpeakerTimeResult & { callId: string }

/**
 * Runs AssemblyAI diarization for a call, persists ratios on `calls`, returns JSON-safe result.
 * Prefer `audio_url` (public). If missing, optional `audioBuffer` + `contentType` uploads to AssemblyAI.
 */
export async function runAnalyzeCall(options: {
  callId: string
  audioUrl?: string | null
  audioBuffer?: Buffer
  fileName?: string
  contentType?: string
}): Promise<AnalyzeCallResult> {
  const { callId, audioUrl, audioBuffer, fileName, contentType } = options

  let transcriptId: string

  if (audioUrl?.trim()) {
    transcriptId = await submitTranscriptWithDiarization(audioUrl.trim())
  } else if (audioBuffer?.length) {
    const ct =
      contentType ||
      (fileName?.toLowerCase().endsWith('.wav')
        ? 'audio/wav'
        : 'application/octet-stream')
    const uploadUrl = await uploadAudioBuffer(audioBuffer, ct)
    transcriptId = await submitTranscriptFromUploadUrl(uploadUrl)
  } else {
    throw new Error('No audio_url or audio buffer available for diarization')
  }

  const completed = await waitForTranscriptCompletion(transcriptId)
  const utterances: DiarizedUtterance[] = (completed.utterances ?? []).map(
    (u) => ({
      start: u.start,
      end: u.end,
      speaker: u.speaker,
    }),
  )

  const ratio = calculateSpeakerPercentages(utterances)
  const times = calculateSpeakerTime(utterances)

  const supabase = createServiceRoleSupabaseClient()
  const { error } = await supabase
    .from('calls')
    .update({
      agent_speak_seconds: ratio.agentTimeSeconds,
      customer_speak_seconds: ratio.customerTimeSeconds,
      agent_speak_percent: ratio.agentPercent,
      customer_speak_percent: ratio.customerPercent,
      speaker_total_seconds: ratio.totalDurationSeconds,
      diarized_utterances: utterances,
    })
    .eq('id', callId)

  if (error) {
    console.error('Failed to save speaker ratios:', error)
    throw new Error(error.message || 'Could not save diarization to database')
  }

  return { ...ratio, ...times, callId }
}
