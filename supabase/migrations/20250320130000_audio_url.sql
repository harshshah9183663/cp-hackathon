-- Run in Supabase SQL editor
ALTER TABLE public.calls ADD COLUMN IF NOT EXISTS audio_url text;

-- Create Storage bucket "audio-files" in Dashboard → Storage (public bucket recommended for getPublicUrl).
-- Or run (adjust if your project already has policies):
-- INSERT INTO storage.buckets (id, name, public) VALUES ('audio-files', 'audio-files', true)
-- ON CONFLICT (id) DO NOTHING;
