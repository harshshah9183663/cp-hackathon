'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Copy,
  LayoutDashboard,
  Star,
} from 'lucide-react'
import { toast } from 'sonner'
import type { Call, CallAnalysis, Json } from '@/types'
import { getAgentScoreReasoningDisplay } from '@/lib/analysis/insert-call-analysis'
import { formatDurationMinSec, formatShortDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import { CallAudioPlayer } from '@/components/calls/call-audio-player'
import { DeleteCallButton } from '@/components/calls/delete-call-button'
import { ReanalyzeButton } from '@/components/calls/reanalyze-button'
import { SpeakingRatioCard } from '@/components/calls/speaking-ratio-card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

type Props = {
  call: Call
  analysis: CallAnalysis | null
}

function stringsFromJson(j: Json | null): string[] {
  if (j === null || j === undefined) return []
  if (!Array.isArray(j)) return []
  return j.filter((x): x is string => typeof x === 'string')
}

function sentimentVisual(a: CallAnalysis | null): {
  label: string
  variant: 'positive' | 'neutral' | 'negative' | 'unknown'
} {
  if (!a) {
    return { label: 'No analysis', variant: 'unknown' }
  }
  if (a.sentiment_score != null) {
    if (a.sentiment_score >= 66) {
      return { label: 'Positive', variant: 'positive' }
    }
    if (a.sentiment_score >= 34) {
      return { label: 'Neutral', variant: 'neutral' }
    }
    return { label: 'Negative', variant: 'negative' }
  }
  const s = (a.sentiment || '').toLowerCase()
  if (s.includes('positive') || s.includes('good')) {
    return { label: a.sentiment || 'Positive', variant: 'positive' }
  }
  if (s.includes('negative') || s.includes('bad')) {
    return { label: a.sentiment || 'Negative', variant: 'negative' }
  }
  if (a.sentiment) {
    return { label: a.sentiment, variant: 'neutral' }
  }
  return { label: 'Unknown', variant: 'unknown' }
}

const sentimentStyles: Record<
  'positive' | 'neutral' | 'negative' | 'unknown',
  string
> = {
  positive:
    'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 shadow-[0_0_40px_rgba(34,197,94,0.2)]',
  neutral:
    'border-amber-500/40 bg-amber-500/15 text-amber-200 shadow-[0_0_40px_rgba(234,179,8,0.15)]',
  negative:
    'border-rose-500/40 bg-rose-500/15 text-rose-200 shadow-[0_0_40px_rgba(244,63,94,0.2)]',
  unknown:
    'border-zinc-500/40 bg-zinc-500/10 text-zinc-400 shadow-none',
}

function BigStars({ score }: { score: number | null }) {
  if (score == null) {
    return <span className="text-zinc-500">No score</span>
  }
  const filled = Math.min(5, Math.max(0, Math.round(score / 20)))
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={cn(
            'size-8 sm:size-10',
            i < filled
              ? 'fill-amber-400 text-amber-400 drop-shadow-[0_0_12px_rgba(251,191,36,0.5)]'
              : 'fill-zinc-800 text-zinc-700',
          )}
          aria-hidden
        />
      ))}
    </div>
  )
}

function GlassCard({
  className,
  children,
  glow,
}: {
  className?: string
  children: React.ReactNode
  glow?: boolean
}) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-md transition hover:border-white/15',
        glow &&
          'shadow-[0_0_32px_rgba(59,130,246,0.12)] ring-1 ring-blue-500/20',
        className,
      )}
    >
      {children}
    </div>
  )
}

export function CallDetailView({ call, analysis }: Props) {
  const keywords = useMemo(
    () => stringsFromJson(analysis?.keywords ?? null),
    [analysis?.keywords],
  )
  const topics = useMemo(
    () => stringsFromJson(analysis?.topics ?? null),
    [analysis?.topics],
  )
  const competitors = useMemo(
    () => stringsFromJson(analysis?.competitors ?? null),
    [analysis?.competitors],
  )
  const objections = useMemo(
    () => stringsFromJson(analysis?.objections ?? null),
    [analysis?.objections],
  )
  const followUps = useMemo(
    () => stringsFromJson(analysis?.follow_ups ?? null),
    [analysis?.follow_ups],
  )
  const recommendations = useMemo(
    () => stringsFromJson(analysis?.recommendations ?? null),
    [analysis?.recommendations],
  )

  const [checkedFollowUps, setCheckedFollowUps] = useState<Set<number>>(
    () => new Set(),
  )

  const sent = sentimentVisual(analysis)
  const meetingNotes = analysis?.meeting_notes?.trim() ?? ''

  async function copyNotes() {
    if (!meetingNotes) {
      toast.error('Nothing to copy')
      return
    }
    try {
      await navigator.clipboard.writeText(meetingNotes)
      toast.success('Copied to clipboard')
    } catch {
      toast.error('Could not copy')
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-400 transition hover:text-blue-400"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to Dashboard
        </Link>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <ReanalyzeButton callId={call.id} />
          <DeleteCallButton callId={call.id} redirectTo="/" />
        </div>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid h-auto w-full grid-cols-2 gap-1 p-1.5 lg:grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="transcript">Transcript & Keywords</TabsTrigger>
          <TabsTrigger value="business">Business Analysis</TabsTrigger>
          <TabsTrigger value="followups">Follow-ups & AI Notes</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="space-y-1 border-b border-white/10 pb-6">
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {call.file_name}
            </h1>
            <p className="text-sm text-zinc-500">
              {formatShortDate(call.created_at)}
            </p>
            <p className="mt-2 text-sm text-zinc-400">
              Duration:{' '}
              <span className="font-semibold text-zinc-200">
                {formatDurationMinSec(call.duration)}
              </span>
            </p>
          </div>

          {call.audio_url ? (
            <CallAudioPlayer src={call.audio_url} className="max-w-2xl" />
          ) : null}

          <div className="grid gap-6 lg:grid-cols-2">
            <GlassCard className="flex flex-col items-center justify-center gap-4 text-center lg:items-start lg:text-left">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Sentiment
              </p>
              <span
                className={cn(
                  'inline-flex rounded-2xl border px-8 py-4 text-2xl font-bold',
                  sentimentStyles[sent.variant],
                )}
              >
                {sent.label}
              </span>
              {analysis?.sentiment_score != null && (
                <p className="text-sm text-zinc-500">
                  Score:{' '}
                  <span className="font-mono text-zinc-300">
                    {analysis.sentiment_score}
                  </span>
                  /100
                </p>
              )}
            </GlassCard>

            <GlassCard className="flex flex-col justify-center gap-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Agent score
              </p>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
                <span className="bg-gradient-to-br from-white to-zinc-400 bg-clip-text text-5xl font-bold tabular-nums text-transparent sm:text-6xl">
                  {analysis?.agent_score != null
                    ? analysis.agent_score
                    : '—'}
                </span>
                <BigStars score={analysis?.agent_score ?? null} />
              </div>
            </GlassCard>
          </div>

          <SpeakingRatioCard
            callId={call.id}
            audioUrl={call.audio_url}
            agentPercent={call.agent_speak_percent}
            customerPercent={call.customer_speak_percent}
            agentTimeSeconds={call.agent_speak_seconds}
            customerTimeSeconds={call.customer_speak_seconds}
          />

          <GlassCard className="border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-transparent">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-400/90">
              Why this score
            </p>
            <p className="mt-3 text-sm leading-relaxed text-zinc-300">
              {getAgentScoreReasoningDisplay(analysis) ||
                'No reasoning stored for this call yet. Use Re-analyze to generate analysis.'}
            </p>
          </GlassCard>

          <GlassCard
            glow
            className="border-blue-500/20 bg-gradient-to-br from-blue-500/5 to-violet-500/5"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-400/90">
              Summary
            </p>
            <p className="mt-4 text-base leading-relaxed text-zinc-300">
              {analysis?.summary?.trim() || 'No summary available yet.'}
            </p>
          </GlassCard>
        </TabsContent>

        <TabsContent value="transcript" className="space-y-6">
          <GlassCard>
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Transcript
            </p>
            <div className="mt-4 max-h-[400px] overflow-y-auto rounded-xl border border-white/10 bg-black/40 p-4 text-sm leading-relaxed text-zinc-300 [scrollbar-color:rgba(255,255,255,0.15)_transparent] [scrollbar-width:thin]">
              {call.transcript?.trim() ? (
                <p className="whitespace-pre-wrap">{call.transcript}</p>
              ) : (
                <p className="text-zinc-600">No transcript available.</p>
              )}
            </div>
          </GlassCard>

          <GlassCard>
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Keywords
            </p>
            {keywords.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {keywords.map((k) => (
                  <span
                    key={k}
                    className="rounded-full bg-gradient-to-r from-blue-500/25 to-violet-500/25 px-3 py-1 text-xs font-medium text-blue-100 ring-1 ring-blue-500/30"
                  >
                    {k}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-zinc-600">No keywords extracted.</p>
            )}
          </GlassCard>

          <GlassCard>
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Topics
            </p>
            {topics.length > 0 ? (
              <ul className="mt-4 list-inside list-disc space-y-2 text-zinc-300">
                {topics.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-zinc-600">No topics listed.</p>
            )}
          </GlassCard>

          <GlassCard>
            <p className="text-xs font-semibold uppercase tracking-wider text-rose-400/80">
              Competitors
            </p>
            {competitors.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {competitors.map((c) => (
                  <span
                    key={c}
                    className="rounded-full border border-rose-500/35 bg-rose-500/15 px-3 py-1 text-xs font-medium text-rose-200"
                  >
                    {c}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-zinc-500">
                No competitors mentioned
              </p>
            )}
          </GlassCard>
        </TabsContent>

        <TabsContent value="business" className="space-y-6">
          <GlassCard>
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Objections
            </p>
            {objections.length > 0 ? (
              <ul className="mt-4 space-y-3">
                {objections.map((o) => (
                  <li
                    key={o}
                    className="flex gap-3 rounded-xl border border-amber-500/15 bg-amber-500/5 px-4 py-3 text-sm text-zinc-300"
                  >
                    <AlertTriangle
                      className="mt-0.5 size-5 shrink-0 text-amber-500"
                      aria-hidden
                    />
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-zinc-600">
                No objections recorded.
              </p>
            )}
          </GlassCard>

          <GlassCard>
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Budget
            </p>
            <div className="mt-4 overflow-hidden rounded-xl border border-white/10">
              <table className="w-full text-left text-sm">
                <tbody>
                  <tr className="border-b border-white/10 bg-white/[0.02]">
                    <th className="w-1/3 px-4 py-3 font-medium text-zinc-500">
                      Discussed
                    </th>
                    <td className="px-4 py-3">
                      {analysis?.budget_discussed === true ? (
                        <span className="inline-flex rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                          Yes
                        </span>
                      ) : analysis?.budget_discussed === false ? (
                        <span className="inline-flex rounded-full border border-zinc-500/40 bg-zinc-500/10 px-2.5 py-0.5 text-xs font-semibold text-zinc-400">
                          No
                        </span>
                      ) : (
                        <span className="text-zinc-600">—</span>
                      )}
                    </td>
                  </tr>
                  <tr className="bg-black/20">
                    <th className="align-top px-4 py-3 font-medium text-zinc-500">
                      Details
                    </th>
                    <td className="px-4 py-3 text-zinc-300">
                      {analysis?.budget_details?.trim() || (
                        <span className="text-zinc-600">No details.</span>
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </GlassCard>
        </TabsContent>

        <TabsContent value="followups" className="space-y-6">
          <Link
            href="/"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:border-blue-500/30 hover:bg-blue-500/10 sm:w-auto"
          >
            <LayoutDashboard className="size-4" aria-hidden />
            Back to Dashboard
          </Link>

          <GlassCard>
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Follow-up actions
            </p>
            {followUps.length > 0 ? (
              <ul className="mt-4 space-y-3">
                {followUps.map((item, i) => {
                  const done = checkedFollowUps.has(i)
                  return (
                    <li
                      key={`${item}-${i}`}
                      className="flex items-start gap-3 rounded-xl border border-white/10 bg-black/30 px-4 py-3"
                    >
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={done}
                        onClick={() => {
                          setCheckedFollowUps((prev) => {
                            const next = new Set(prev)
                            if (next.has(i)) next.delete(i)
                            else next.add(i)
                            return next
                          })
                        }}
                        className={cn(
                          'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded border transition',
                          done
                            ? 'border-blue-500 bg-blue-500 text-white'
                            : 'border-zinc-600 bg-transparent hover:border-zinc-500',
                        )}
                      >
                        {done ? (
                          <Check className="size-3.5" strokeWidth={3} />
                        ) : null}
                      </button>
                      <span
                        className={cn(
                          'text-sm text-zinc-300',
                          done && 'text-zinc-500 line-through',
                        )}
                      >
                        {item}
                      </span>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-zinc-600">
                No follow-ups suggested.
              </p>
            )}
          </GlassCard>

          {recommendations.length > 0 && (
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Recommendations
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {recommendations.map((r) => (
                  <GlassCard
                    key={r}
                    glow
                    className="border-blue-500/25 bg-gradient-to-br from-blue-500/10 to-transparent p-4"
                  >
                    <p className="text-sm leading-relaxed text-blue-50/95">
                      {r}
                    </p>
                  </GlassCard>
                ))}
              </div>
            </div>
          )}

          <GlassCard>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Meeting notes
              </p>
              <button
                type="button"
                onClick={() => void copyNotes()}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-zinc-200 transition hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-white"
              >
                <Copy className="size-3.5" aria-hidden />
                Copy
              </button>
            </div>
            <textarea
              readOnly
              value={meetingNotes || 'No meeting notes.'}
              className="mt-4 min-h-[160px] w-full resize-y rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm leading-relaxed text-zinc-300 outline-none ring-blue-500/30 focus-visible:ring-2"
            />
          </GlassCard>
        </TabsContent>
      </Tabs>
    </div>
  )
}
