/** Matches JSONB columns from Supabase */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

/** Row shape for `public.calls` */
export interface Call {
  id: string
  file_name: string
  transcript: string | null
  duration: number | null
  /** Public URL of the recording in Supabase Storage */
  audio_url?: string | null
  /** AssemblyAI diarization: agent (speaker A) talk time (seconds) */
  agent_speak_seconds?: number | null
  customer_speak_seconds?: number | null
  agent_speak_percent?: number | null
  customer_speak_percent?: number | null
  /** Total diarized speech duration used for ratios (seconds) */
  speaker_total_seconds?: number | null
  /** Raw diarized segments from AssemblyAI (ms timestamps) */
  diarized_utterances?: Json | null
  status: string
  created_at: string
}

/** Row shape for `public.call_analysis` */
export interface CallAnalysis {
  id: string
  call_id: string
  sentiment: string | null
  sentiment_score: number | null
  agent_score: number | null
  /** Why the agent score was assigned (from AI analysis) */
  agent_score_reasoning?: string | null
  summary: string | null
  keywords: Json | null
  topics: Json | null
  competitors: Json | null
  objections: Json | null
  budget_discussed: boolean | null
  budget_details: string | null
  follow_ups: Json | null
  recommendations: Json | null
  meeting_notes: string | null
  created_at: string
}

/** Client-side upload / processing UI state */
export type UploadStatus =
  | 'idle'
  | 'uploading'
  | 'processing'
  | 'success'
  | 'error'
