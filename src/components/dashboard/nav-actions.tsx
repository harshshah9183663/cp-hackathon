'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Database, Loader2, Upload } from 'lucide-react'
import { toast } from 'sonner'

export function DashboardNavActions() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function loadDemo() {
    setLoading(true)
    try {
      const res = await fetch('/api/demo-data', { method: 'POST' })
      const body = (await res.json()) as { error?: string; inserted?: number }
      if (!res.ok) {
        throw new Error(body.error ?? 'Could not load demo data')
      }
      toast.success(
        `Loaded ${body.inserted ?? 5} demo calls — explore the dashboard.`,
      )
      router.refresh()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Demo data failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
      <button
        type="button"
        onClick={() => void loadDemo()}
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-sm font-semibold text-zinc-100 backdrop-blur-md transition hover:border-violet-500/40 hover:bg-violet-500/10 hover:text-white disabled:opacity-50"
      >
        {loading ? (
          <Loader2 className="size-4 animate-spin" aria-hidden />
        ) : (
          <Database className="size-4" aria-hidden />
        )}
        Load Demo Data
      </button>
      <Link
        href="/upload"
        className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#8B5CF6] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition hover:scale-[1.02] hover:shadow-xl hover:shadow-blue-500/30 active:scale-[0.98]"
      >
        <Upload className="size-4" aria-hidden />
        Upload New Call
      </Link>
    </div>
  )
}
