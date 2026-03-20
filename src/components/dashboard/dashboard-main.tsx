import { CallsTable } from '@/components/dashboard/calls-table'
import { DashboardCharts } from '@/components/dashboard/charts'
import { HeroStats } from '@/components/dashboard/hero-stats'
import { TopKeywordsCard } from '@/components/dashboard/top-keywords-card'
import { getDashboardData } from '@/lib/data/dashboard'
import { getTopKeywords } from '@/lib/data/top-keywords'

export async function DashboardMain() {
  const [data, topKeywords] = await Promise.all([
    getDashboardData(),
    getTopKeywords(10),
  ])

  return (
    <main className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <h1 className="bg-gradient-to-r from-[#3B82F6] via-[#6366F1] to-[#8B5CF6] bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">
          Dashboard
        </h1>
        <p className="max-w-xl text-zinc-400">
          Real-time insights from your sales conversations
        </p>
      </div>
      <HeroStats stats={data.stats} />
      <DashboardCharts
        barChart={data.barChart}
        donut={data.donut}
        donutTotal={data.donutTotal}
      />
      <TopKeywordsCard items={topKeywords} />
      <CallsTable rows={data.rows} />
    </main>
  )
}
