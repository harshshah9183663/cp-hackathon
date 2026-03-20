import { Loader2 } from 'lucide-react'

export function DashboardPageFallback() {
  return (
    <main className="relative mx-auto flex min-h-[60vh] max-w-7xl flex-col items-center justify-center gap-4 px-4 py-24 sm:px-6 lg:px-8">
      <Loader2
        className="size-12 animate-spin text-blue-500"
        aria-hidden
      />
      <p className="text-sm font-medium text-zinc-400">Loading dashboard…</p>
    </main>
  )
}
