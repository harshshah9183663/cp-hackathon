import { BarChart3, Heart, Phone, Star } from 'lucide-react'
import type { DashboardStats } from '@/lib/data/dashboard'
import { DeltaBadge } from './delta-badge'

type Props = {
  stats: DashboardStats
}

const cards = [
  {
    key: 'total' as const,
    label: 'Total Calls',
    icon: Phone,
    glow: 'shadow-[0_0_32px_rgba(59,130,246,0.25)]',
    ring: 'group-hover:ring-blue-500/40',
    iconBg: 'bg-blue-500/15 text-blue-400',
  },
  {
    key: 'sentiment' as const,
    label: 'Avg Sentiment Score',
    icon: Heart,
    glow: 'shadow-[0_0_32px_rgba(34,197,94,0.2)]',
    ring: 'group-hover:ring-emerald-500/40',
    iconBg: 'bg-emerald-500/15 text-emerald-400',
  },
  {
    key: 'agent' as const,
    label: 'Avg Agent Score',
    icon: Star,
    glow: 'shadow-[0_0_32px_rgba(234,179,8,0.2)]',
    ring: 'group-hover:ring-amber-500/40',
    iconBg: 'bg-amber-500/15 text-amber-400',
  },
  {
    key: 'week' as const,
    label: 'Calls This Week',
    icon: BarChart3,
    glow: 'shadow-[0_0_32px_rgba(139,92,246,0.25)]',
    ring: 'group-hover:ring-violet-500/40',
    iconBg: 'bg-violet-500/15 text-violet-400',
  },
]

function valueFor(stats: DashboardStats, key: (typeof cards)[number]['key']) {
  switch (key) {
    case 'total':
      return stats.totalCalls.toLocaleString()
    case 'sentiment':
      return stats.avgSentiment != null ? `${stats.avgSentiment}` : '—'
    case 'agent':
      return stats.avgAgentScore != null ? `${stats.avgAgentScore}` : '—'
    case 'week':
      return stats.callsThisWeek.toLocaleString()
    default:
      return '—'
  }
}

function deltaFor(stats: DashboardStats, key: (typeof cards)[number]['key']) {
  switch (key) {
    case 'total':
      return stats.totalCallsDelta
    case 'sentiment':
      return stats.avgSentimentDelta
    case 'agent':
      return stats.avgAgentDelta
    case 'week':
      return stats.callsThisWeekDelta
    default:
      return null
  }
}

export function HeroStats({ stats }: Props) {
  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((c) => {
        const Icon = c.icon
        return (
          <div
            key={c.key}
            className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-white/15 hover:bg-white/[0.06] ${c.glow} ${c.ring} hover:ring-1`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-zinc-400">{c.label}</p>
                <p className="mt-3 bg-gradient-to-br from-white to-zinc-300 bg-clip-text text-3xl font-bold tabular-nums tracking-tight text-transparent">
                  {valueFor(stats, c.key)}
                </p>
                <div className="mt-3">
                  <DeltaBadge delta={deltaFor(stats, c.key)} />
                </div>
              </div>
              <div
                className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${c.iconBg} transition-transform duration-300 group-hover:scale-110`}
              >
                <Icon className="size-6" aria-hidden />
              </div>
            </div>
            <div
              className="pointer-events-none absolute -right-8 -top-8 size-32 rounded-full bg-gradient-to-br from-white/5 to-transparent opacity-0 blur-2xl transition duration-500 group-hover:opacity-100"
              aria-hidden
            />
          </div>
        )
      })}
    </section>
  )
}
