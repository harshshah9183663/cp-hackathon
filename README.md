# Sales Call AI (CallIQ)

CallIQ is a Next.js App Router application for uploading sales call recordings, transcribing them, and generating AI-powered call insights for teams.

## What this app does

- Uploads audio calls (`.mp3`, `.mp4`, `.wav`, `.m4a`)
- Transcribes audio with OpenAI Whisper
- Analyzes calls with GPT (sentiment, agent score, summary, keywords, topics, objections, follow-ups)
- Stores recordings in Supabase Storage and metadata in Supabase tables
- Shows dashboard insights (stats, charts, recent calls, top keywords)
- Shows call detail pages with transcript, analysis, and speaking ratio (Agent vs Customer)

## Tech stack

- Next.js 16 (App Router) + TypeScript (strict)
- Tailwind CSS
- Supabase (Postgres + Storage)
- OpenAI API (Whisper + GPT)
- AssemblyAI (speaker diarization)
- Recharts + shadcn/ui primitives

## Project structure

- `src/app` - pages and API routes
- `src/components` - reusable UI components
- `src/lib` - services, data loaders, helpers
- `src/types` - shared TypeScript types
- `supabase/migrations` - SQL migrations

## Required environment variables

Create `.env.local` with:

```bash
OPENAI_API_KEY=your_openai_key
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
ASSEMBLYAI_API_KEY=your_assemblyai_key
```

## Database setup

You need at least:

- `calls` table
- `call_analysis` table
- `audio-files` storage bucket (public, for playable URLs)

Run all SQL files from `supabase/migrations`.

Important: for speaking ratio fields, run:

- `supabase/migrations/20250321100000_speaker_diarization.sql`

This adds:

- `agent_speak_seconds`
- `customer_speak_seconds`
- `agent_speak_percent`
- `customer_speak_percent`
- `speaker_total_seconds`

## Install and run

```bash
npm install
npm run dev
```

App runs at [http://localhost:3000](http://localhost:3000).

## Build and production check

```bash
npm run build
npm run start
```

## Main API routes

- `POST /api/transcribe` - upload + transcribe + analyze call
- `POST /api/analyze` - run GPT analysis for a transcript
- `POST /api/reanalyze` - rerun analysis for an existing call
- `POST /api/analyze-call` - run AssemblyAI diarization and save speaking ratios
- `GET /api/dashboard/top-keywords` - aggregated top keywords across all calls

## Notes

- Speaking ratio requires both:
  - `ASSEMBLYAI_API_KEY`
  - speaker diarization migration applied
- If `audio_url` is missing on a call, browser playback and remote diarization may fail.
