'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, Star } from 'lucide-react'
import type { DashboardTableRow } from '@/lib/data/dashboard'
import { DeleteCallButton } from '@/components/calls/delete-call-button'
import { formatDurationMinSec, formatShortDate } from '@/lib/format'

type Props = {
  rows: DashboardTableRow[]
}

function sentimentCategory(row: DashboardTableRow): {
  label: string
  className: string
} {
  if (row.sentiment_score != null) {
    if (row.sentiment_score >= 66) {
      return { label: 'Positive', className: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' }
    }
    if (row.sentiment_score >= 34) {
      return { label: 'Neutral', className: 'bg-amber-500/15 text-amber-400 border-amber-500/30' }
    }
    return { label: 'Negative', className: 'bg-rose-500/15 text-rose-400 border-rose-500/30' }
  }
  const s = (row.sentiment || '').toLowerCase()
  if (s.includes('positive') || s.includes('good')) {
    return { label: 'Positive', className: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' }
  }
  if (s.includes('negative') || s.includes('bad')) {
    return { label: 'Negative', className: 'bg-rose-500/15 text-rose-400 border-rose-500/30' }
  }
  if (row.sentiment) {
    return { label: row.sentiment.slice(0, 24), className: 'bg-zinc-500/15 text-zinc-300 border-zinc-500/30' }
  }
  return { label: '—', className: 'bg-zinc-500/10 text-zinc-500 border-zinc-500/20' }
}

function AgentStars({ score }: { score: number | null }) {
  if (score == null) {
    return <span className="text-zinc-600">—</span>
  }
  const filled = Math.min(5, Math.max(0, Math.round(score / 20)))
  return (
    <div className="flex items-center gap-0.5" aria-label={`Agent score ${score} out of 100`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`size-4 shrink-0 ${
            i < filled
              ? 'fill-amber-400 text-amber-400'
              : 'fill-zinc-800 text-zinc-700'
          }`}
          aria-hidden
        />
      ))}
      <span className="ml-2 text-xs tabular-nums text-zinc-500">{score}</span>
    </div>
  )
}

function statusBadge(status: string) {
  const s = status.toLowerCase()
  if (s === 'completed') {
    return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
  }
  if (s === 'processing' || s === 'pending') {
    return 'bg-blue-500/15 text-blue-400 border-blue-500/30'
  }
  if (s === 'failed') {
    return 'bg-rose-500/15 text-rose-400 border-rose-500/30'
  }
  return 'bg-zinc-500/15 text-zinc-400 border-zinc-500/30'
}

export function CallsTable({ rows }: Props) {
  const router = useRouter()
  const [q, setQ] = useState('')

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase()
    if (!query) return rows
    return rows.filter((r) => r.file_name.toLowerCase().includes(query))
  }, [rows, q])

  return (
    <section className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md">
      <div className="flex flex-col gap-4 border-b border-white/10 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-lg font-semibold text-transparent">
            Recent calls
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            Click a row to open the call detail
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            placeholder="Search by file name..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-4 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none ring-0 transition focus:border-blue-500/50 focus:bg-white/[0.07]"
          />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 text-xs font-semibold uppercase tracking-wider text-zinc-500">
              <th className="px-6 py-4">Call name</th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Duration</th>
              <th className="px-6 py-4">Sentiment</th>
              <th className="px-6 py-4">Agent score</th>
              <th className="px-6 py-4">Status</th>
              <th className="w-14 px-3 py-4 text-right" aria-label="Actions">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-6 py-16 text-center text-zinc-500"
                >
                  {rows.length === 0
                    ? 'No calls yet. Upload your first recording.'
                    : 'No calls match your search.'}
                </td>
              </tr>
            ) : (
              filtered.map((row, i) => {
                const sent = sentimentCategory(row)
                return (
                  <tr
                    key={row.id}
                    onClick={() => router.push(`/calls/${row.id}`)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        router.push(`/calls/${row.id}`)
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    className={`cursor-pointer border-b border-white/5 transition-colors hover:bg-white/[0.06] focus-visible:bg-white/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500/50 ${
                      i % 2 === 0 ? 'bg-[#0A0A0A]/80' : 'bg-zinc-950/40'
                    }`}
                  >
                    <td className="max-w-[220px] truncate px-6 py-4 font-medium text-zinc-200">
                      {row.file_name}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-zinc-400">
                      {formatShortDate(row.created_at)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-xs text-zinc-400">
                      {formatDurationMinSec(row.duration)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${sent.className}`}
                      >
                        {sent.label}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <AgentStars score={row.agent_score} />
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${statusBadge(row.status)}`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="px-3 py-4 text-right">
                      <DeleteCallButton
                        callId={row.id}
                        stopRowClick
                        size="sm"
                      />
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
