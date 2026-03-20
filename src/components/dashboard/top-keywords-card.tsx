import { Hash } from 'lucide-react'
import type { KeywordCount } from '@/lib/keywords/aggregate-keywords'

type Props = {
  items: KeywordCount[]
}

export function TopKeywordsCard({ items }: Props) {
  return (
    <section className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 shadow-[0_0_32px_rgba(99,102,241,0.15)] backdrop-blur-md transition duration-300 hover:border-white/15 hover:bg-white/[0.05] hover:shadow-[0_0_40px_rgba(99,102,241,0.22)] hover:ring-1 hover:ring-violet-500/30">
      <div className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-gradient-to-br from-blue-500/10 via-violet-500/10 to-transparent blur-2xl transition duration-500 group-hover:from-blue-500/20 group-hover:via-violet-500/15" />

      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/20 to-violet-500/20 text-violet-300 ring-1 ring-blue-500/25 shadow-[0_0_20px_rgba(59,130,246,0.2)] transition-transform duration-300 group-hover:scale-105">
            <Hash className="size-6" aria-hidden />
          </div>
          <div>
            <h2 className="bg-gradient-to-r from-[#3B82F6] via-[#6366F1] to-[#8B5CF6] bg-clip-text text-lg font-semibold text-transparent">
              Top keywords
            </h2>
            <p className="mt-1 max-w-md text-sm text-zinc-500">
              Most common terms across all analyzed calls (normalized for matching)
            </p>
          </div>
        </div>
      </div>

      <div className="relative mt-6">
        {items.length === 0 ? (
          <div className="flex min-h-[120px] items-center justify-center rounded-xl border border-dashed border-white/10 px-4 py-8 text-center text-sm text-zinc-500">
            No keywords yet — upload calls and run analysis to populate this card.
          </div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {items.map(({ keyword, count }, i) => (
              <li key={`${keyword}-${i}`}>
                <span
                  className="inline-flex w-full min-w-0 items-center justify-between gap-2 rounded-full border border-blue-500/25 bg-gradient-to-r from-blue-500/[0.18] to-violet-500/[0.15] px-3.5 py-2 text-sm font-medium text-blue-50/95 shadow-[0_0_16px_rgba(59,130,246,0.12)] ring-1 ring-inset ring-white/5 transition hover:border-blue-400/35 hover:shadow-[0_0_20px_rgba(99,102,241,0.2)]"
                  title={`${keyword}: ${count} mentions`}
                >
                  <span className="truncate capitalize">{keyword}</span>
                  <span className="shrink-0 tabular-nums text-xs font-semibold text-violet-200/90">
                    ({count})
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
