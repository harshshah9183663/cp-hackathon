import Link from 'next/link'
import { DashboardNavActions } from '@/components/dashboard/nav-actions'

export function DashboardNav() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-[#0A0A0A]/80 backdrop-blur-xl">
      <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-2">
          <span className="bg-gradient-to-r from-[#3B82F6] to-[#8B5CF6] bg-clip-text text-xl font-bold tracking-tight text-transparent">
            CallIQ
          </span>
        </Link>
        <DashboardNavActions />
      </div>
    </header>
  )
}
