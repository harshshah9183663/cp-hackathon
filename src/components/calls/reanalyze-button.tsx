'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'

type Props = {
  callId: string
}

export function ReanalyzeButton({ callId }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleReanalyze() {
    setLoading(true)
    try {
      const res = await fetch('/api/reanalyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ call_id: callId }),
      })
      const body = (await res.json()) as { error?: string }
      if (!res.ok) {
        throw new Error(body.error ?? 'Re-analysis failed')
      }
      toast.success('Call re-analyzed')
      router.refresh()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Re-analysis failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleReanalyze()}
      disabled={loading}
      className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-sm font-semibold text-zinc-100 backdrop-blur-md transition hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-white disabled:opacity-50"
    >
      {loading ? (
        <Loader2 className="size-4 animate-spin" aria-hidden />
      ) : (
        <RefreshCw className="size-4" aria-hidden />
      )}
      Re-analyze
    </button>
  )
}
