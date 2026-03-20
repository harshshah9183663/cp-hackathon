-- Persist diarized utterances (AssemblyAI) for recalculation / audit
ALTER TABLE public.calls
  ADD COLUMN IF NOT EXISTS diarized_utterances jsonb;

COMMENT ON COLUMN public.calls.diarized_utterances IS
  'Speaker diarization segments: [{ speaker, start, end }] (ms from AssemblyAI)';
