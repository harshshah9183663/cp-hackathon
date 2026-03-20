-- Speaker diarization (AssemblyAI) — run in Supabase SQL editor
ALTER TABLE public.calls
  ADD COLUMN IF NOT EXISTS agent_speak_seconds integer,
  ADD COLUMN IF NOT EXISTS customer_speak_seconds integer,
  ADD COLUMN IF NOT EXISTS agent_speak_percent double precision,
  ADD COLUMN IF NOT EXISTS customer_speak_percent double precision,
  ADD COLUMN IF NOT EXISTS speaker_total_seconds double precision;

COMMENT ON COLUMN public.calls.agent_speak_seconds IS 'Agent (speaker A) talking time in whole seconds';
COMMENT ON COLUMN public.calls.customer_speak_seconds IS 'Customer (speaker B) talking time in whole seconds';
