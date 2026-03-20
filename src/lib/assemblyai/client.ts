const BASE = 'https://api.assemblyai.com/v2'

function getApiKey(): string {
  const key = process.env.ASSEMBLYAI_API_KEY
  if (!key?.trim()) {
    throw new Error('ASSEMBLYAI_API_KEY is not set')
  }
  return key.trim()
}

function headers(): HeadersInit {
  return {
    authorization: getApiKey(),
    'content-type': 'application/json',
  }
}

export type AssemblyUtterance = {
  start: number
  end: number
  speaker: string
  text?: string
}

export type AssemblyTranscriptResponse = {
  id: string
  status: 'queued' | 'processing' | 'completed' | 'error'
  error?: string
  utterances?: AssemblyUtterance[]
}

/**
 * Submit a transcript job using a publicly reachable audio URL.
 */
export async function submitTranscriptWithDiarization(
  audioUrl: string,
): Promise<string> {
  const res = await fetch(`${BASE}/transcript`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({
      audio_url: audioUrl,
      speaker_labels: true,
    }),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(
      `AssemblyAI submit failed (${res.status}): ${text.slice(0, 500)}`,
    )
  }

  const data = (await res.json()) as { id?: string }
  if (!data.id) {
    throw new Error('AssemblyAI did not return transcript id')
  }
  return data.id
}

/**
 * Upload raw bytes when no public URL is available (returns upload URL for transcript).
 */
export async function uploadAudioBuffer(
  buffer: Buffer,
  contentType: string,
): Promise<string> {
  const type = contentType || 'application/octet-stream'
  const body = new Blob([new Uint8Array(buffer)], { type })
  const res = await fetch(`${BASE}/upload`, {
    method: 'POST',
    headers: {
      authorization: getApiKey(),
      'content-type': type,
    },
    body,
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(
      `AssemblyAI upload failed (${res.status}): ${text.slice(0, 500)}`,
    )
  }

  const data = (await res.json()) as { upload_url?: string }
  if (!data.upload_url) {
    throw new Error('AssemblyAI upload did not return upload_url')
  }
  return data.upload_url
}

export async function submitTranscriptFromUploadUrl(
  uploadUrl: string,
): Promise<string> {
  const res = await fetch(`${BASE}/transcript`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({
      audio_url: uploadUrl,
      speaker_labels: true,
    }),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(
      `AssemblyAI submit failed (${res.status}): ${text.slice(0, 500)}`,
    )
  }

  const data = (await res.json()) as { id?: string }
  if (!data.id) {
    throw new Error('AssemblyAI did not return transcript id')
  }
  return data.id
}

export async function fetchTranscript(
  transcriptId: string,
): Promise<AssemblyTranscriptResponse> {
  const res = await fetch(`${BASE}/transcript/${transcriptId}`, {
    headers: { authorization: getApiKey() },
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(
      `AssemblyAI poll failed (${res.status}): ${text.slice(0, 500)}`,
    )
  }

  return (await res.json()) as AssemblyTranscriptResponse
}

const POLL_MS = 2500
const MAX_WAIT_MS = 9 * 60 * 1000

export async function waitForTranscriptCompletion(
  transcriptId: string,
): Promise<AssemblyTranscriptResponse> {
  const start = Date.now()
  for (;;) {
    if (Date.now() - start > MAX_WAIT_MS) {
      throw new Error('AssemblyAI transcript timed out')
    }

    const data = await fetchTranscript(transcriptId)

    if (data.status === 'completed') {
      return data
    }
    if (data.status === 'error') {
      throw new Error(data.error || 'AssemblyAI transcription error')
    }

    await new Promise((r) => setTimeout(r, POLL_MS))
  }
}
