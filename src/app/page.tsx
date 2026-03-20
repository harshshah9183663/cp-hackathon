import { Suspense } from 'react'
import { DashboardMain } from '@/components/dashboard/dashboard-main'
import { DashboardPageFallback } from '@/components/dashboard/dashboard-page-fallback'
import { DashboardNav } from '@/components/dashboard/nav'

export const metadata = {
  title: 'CallIQ – Dashboard',
  description: 'Sales call intelligence dashboard',
}

export const dynamic = 'force-dynamic'

export default function Home() {
  return (
    <div className="min-h-full flex-1 bg-[#0A0A0A] font-sans text-zinc-100">
      <DashboardNav />
      <Suspense fallback={<DashboardPageFallback />}>
        <DashboardMain />
      </Suspense>
    </div>
  )
}
