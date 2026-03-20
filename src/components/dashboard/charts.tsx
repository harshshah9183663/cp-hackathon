'use client'

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { BarPoint, DonutSlice } from '@/lib/data/dashboard'

const DONUT_COLORS: Record<DonutSlice['key'], string> = {
  positive: '#22C55E',
  neutral: '#EAB308',
  negative: '#EF4444',
}

const tooltipSurface = {
  backgroundColor: '#18181b',
  border: '1px solid #3f3f46',
  borderRadius: 8,
}

type Props = {
  barChart: BarPoint[]
  donut: DonutSlice[]
  donutTotal: number
}

export function DashboardCharts({ barChart, donut, donutTotal }: Props) {
  const donutData = donut.filter((d) => d.value > 0)

  return (
    <section className="grid gap-6 lg:grid-cols-2">
      <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md transition duration-300 hover:border-white/15 hover:bg-white/[0.05]">
        <div className="mb-6">
          <h2 className="bg-gradient-to-r from-[#3B82F6] to-[#8B5CF6] bg-clip-text text-lg font-semibold text-transparent">
            Agent scores (last 10 calls)
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            Performance trend across recent conversations
          </p>
        </div>
        <div className="h-[280px] w-full">
          {barChart.length === 0 ? (
            <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-white/10 text-sm text-zinc-500">
              No calls yet — upload audio to see scores here.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={barChart}
                margin={{ top: 8, right: 8, left: -8, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#27272a"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#a1a1aa', fontSize: 11 }}
                  axisLine={{ stroke: '#3f3f46' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#a1a1aa', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(59,130,246,0.08)' }}
                  contentStyle={tooltipSurface}
                  labelStyle={{ color: '#e4e4e7' }}
                  formatter={(value) => [value ?? '—', 'Score']}
                />
                <Bar
                  dataKey="score"
                  fill="#3B82F6"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={48}
                  isAnimationActive
                  animationDuration={900}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md transition duration-300 hover:border-white/15 hover:bg-white/[0.05]">
        <div className="mb-2">
          <h2 className="bg-gradient-to-r from-[#8B5CF6] to-[#3B82F6] bg-clip-text text-lg font-semibold text-transparent">
            Sentiment distribution
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            Green / yellow / red based on scores & labels
          </p>
        </div>
        <div className="relative min-h-[300px]">
          {donutTotal === 0 ? (
            <div className="flex h-[300px] items-center justify-center rounded-xl border border-dashed border-white/10 text-sm text-zinc-500">
              No analyzed calls yet.
            </div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={donutData.length ? donutData : donut}
                    cx="50%"
                    cy="50%"
                    innerRadius={72}
                    outerRadius={100}
                    paddingAngle={4}
                    dataKey="value"
                    nameKey="name"
                    isAnimationActive
                    animationDuration={900}
                  >
                    {(donutData.length ? donutData : donut).map((entry) => (
                      <Cell
                        key={entry.key}
                        fill={DONUT_COLORS[entry.key]}
                        stroke="rgba(0,0,0,0.2)"
                        strokeWidth={1}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={tooltipSurface}
                    formatter={(value, name) => [`${value ?? 0} calls`, name]}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-4">
                <span className="text-3xl font-bold tabular-nums text-white">
                  {donutTotal}
                </span>
                <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                  total
                </span>
              </div>
            </>
          )}
        </div>
        <div className="mt-2 flex flex-wrap justify-center gap-4 text-xs text-zinc-400">
          <span className="flex items-center gap-1.5">
            <span
              className="size-2 rounded-full bg-[#22C55E]"
              aria-hidden
            />
            Positive
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className="size-2 rounded-full bg-[#EAB308]"
              aria-hidden
            />
            Neutral
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className="size-2 rounded-full bg-[#EF4444]"
              aria-hidden
            />
            Negative
          </span>
        </div>
      </div>
    </section>
  )
}
