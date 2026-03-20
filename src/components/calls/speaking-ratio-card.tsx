'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Mic2 } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

function BlockBar({ percent }: { percent: number }) {
  const segments = 12
  const filled = Math.min(
    segments,
    Math.max(0, Math.round((percent / 100) * segments)),
  )
  return (
    <span
      className="inline font-mono text-[10px] leading-none tracking-tighter text-zinc-500 sm:text-[11px]"
      aria-hidden
    >
      {Array.from({ length: segments }, (_, i) => (i < filled ? '█' : '░')).join(
        '',
      )}
    </span>
  )
}

export type SpeakingRatioProps = {
  callId: string
  /** Public URL AssemblyAI can fetch; without it, diarization cannot run from the API. */
  audioUrl: string | null | undefined
  agentPercent: number | null | undefined
  customerPercent: number | null | undefined
  agentTimeSeconds?: number | null
  customerTimeSeconds?: number | null
  className?: string
}

function formatTalkTime(seconds: number | null | undefined): string | null {
  if (seconds == null || !Number.isFinite(seconds) || seconds < 0) return null
  const whole = Math.round(seconds)
  const mins = Math.floor(whole / 60)
  const secs = whole % 60
  return `${mins}m ${secs.toString().padStart(2, '0')}s`
}

/**
 * “Speaking Ratio” card — matches dashboard GlassCard (gradient + glow) + progress bars.
 * Percentages come from DB fields populated by diarization after analysis.
 */
export function SpeakingRatioCard({
  callId,
  audioUrl,
  agentPercent,
  customerPercent,
  agentTimeSeconds,
  customerTimeSeconds,
  className,
}: SpeakingRatioProps) {
  const router = useRouter()
  const [computing, setComputing] = useState(false)

  const agent =
    agentPercent != null && Number.isFinite(agentPercent) ? agentPercent : null
  const customer =
    customerPercent != null && Number.isFinite(customerPercent)
      ? customerPercent
      : null

  const hasData = agent != null || customer != null
  const a = agent ?? 0
  const c = customer ?? 0
  const agentLabel = formatTalkTime(agentTimeSeconds)
  const customerLabel = formatTalkTime(customerTimeSeconds)

  async function computeSpeakingRatio() {
    setComputing(true)
    try {
      const res = await fetch('/api/analyze-call', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ call_id: callId }),
      })
      const body = (await res.json()) as {
        error?: string
        agentPercent?: number
        customerPercent?: number
      }
      if (!res.ok) {
        throw new Error(body.error ?? 'Could not analyze speakers')
      }
      toast.success('Speaking ratio updated')
      router.refresh()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Analysis failed')
    } finally {
      setComputing(false)
    }
  }

  return (
    <div
      className={cn(
        'rounded-2xl border border-blue-500/20 bg-gradient-to-br from-blue-500/5 to-violet-500/5 p-6 backdrop-blur-md shadow-[0_0_32px_rgba(59,130,246,0.12)] ring-1 ring-blue-500/20 transition hover:border-white/15',
        className,
      )}
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-blue-400/90">
        Speaking Ratio
      </p>
      <p className="mt-1 text-sm text-zinc-500">
        Agent (A) vs customer (B) from diarized transcription
      </p>

      {!hasData ? (
        <div className="mt-6 space-y-4">
          <p className="text-sm leading-relaxed text-zinc-400">
            Ratios are computed with AssemblyAI after upload, or you can run them
            here. Set <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-xs">ASSEMBLYAI_API_KEY</code>{' '}
            and apply the speaker columns migration if analysis fails.
          </p>
          {audioUrl?.trim() ? (
            <button
              type="button"
              disabled={computing}
              onClick={() => void computeSpeakingRatio()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-blue-500/35 bg-blue-500/10 px-4 py-3 text-sm font-semibold text-blue-100 transition hover:border-blue-400/50 hover:bg-blue-500/15 disabled:opacity-50 sm:w-auto"
            >
              {computing ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              ) : (
                <Mic2 className="size-4" aria-hidden />
              )}
              {computing ? 'Analyzing…' : 'Compute speaking ratio'}
            </button>
          ) : (
            <p className="text-sm text-amber-200/90">
              This call has no public <span className="font-mono text-xs">audio_url</span>.
              Upload again with storage configured so the recording is reachable for
              diarization.
            </p>
          )}
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-medium text-blue-300">Agent</span>
              <div className="flex min-w-0 flex-1 items-center justify-end gap-2 sm:justify-center sm:px-2">
                <BlockBar percent={a} />
              </div>
              <span className="tabular-nums text-zinc-300">
                {a.toFixed(1)}%
                {agentLabel ? (
                  <span className="ml-2 text-xs text-zinc-500">
                    · {agentLabel}
                  </span>
                ) : null}
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-400 transition-[width] duration-500"
                style={{ width: `${Math.min(100, Math.max(0, a))}%` }}
              />
            </div>
          </div>

          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-medium text-violet-300">Customer</span>
              <div className="flex min-w-0 flex-1 items-center justify-end gap-2 sm:justify-center sm:px-2">
                <BlockBar percent={c} />
              </div>
              <span className="tabular-nums text-zinc-300">
                {c.toFixed(1)}%
                {customerLabel ? (
                  <span className="ml-2 text-xs text-zinc-500">
                    · {customerLabel}
                  </span>
                ) : null}
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500 transition-[width] duration-500"
                style={{ width: `${Math.min(100, Math.max(0, c))}%` }}
              />
            </div>
          </div>

          {audioUrl?.trim() ? (
            <button
              type="button"
              disabled={computing}
              onClick={() => void computeSpeakingRatio()}
              className="text-xs font-medium text-zinc-500 underline-offset-2 transition hover:text-zinc-300 hover:underline disabled:opacity-50"
            >
              {computing ? 'Refreshing…' : 'Recompute'}
            </button>
          ) : null}
        </div>
      )}
    </div>
  )
}
