-- Add agent score reasoning (run in Supabase SQL editor if not using CLI migrations)
alter table public.call_analysis
  add column if not exists agent_score_reasoning text;

-- If PostgREST still errors, wait ~1 min or restart the project / run:
-- NOTIFY pgrst, 'reload schema';
