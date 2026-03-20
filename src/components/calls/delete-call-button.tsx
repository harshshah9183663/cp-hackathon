'use client'

import type { MouseEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

const CONFIRM_MESSAGE =
  'Are you sure you want to delete this call?\nThis cannot be undone.'

type Props = {
  callId: string
  /** If set, navigate after successful delete (e.g. "/" from detail page) */
  redirectTo?: string
  /** Use inside clickable table row */
  stopRowClick?: boolean
  className?: string
  size?: 'sm' | 'md'
}

export function DeleteCallButton({
  callId,
  redirectTo,
  stopRowClick,
  className,
  size = 'md',
}: Props) {
  const router = useRouter()

  async function handleClick(e: MouseEvent<HTMLButtonElement>) {
    if (stopRowClick) {
      e.stopPropagation()
    }
    if (!window.confirm(CONFIRM_MESSAGE)) {
      return
    }
    try {
      const res = await fetch(`/api/calls/${callId}`, { method: 'DELETE' })
      const body = (await res.json()) as { error?: string }
      if (!res.ok) {
        throw new Error(body.error ?? 'Delete failed')
      }
      toast.success('Call deleted successfully')
      if (redirectTo !== undefined) {
        router.push(redirectTo)
      }
      router.refresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed')
    }
  }

  const iconClass = size === 'sm' ? 'size-4' : 'size-4 sm:size-5'
  const pad = size === 'sm' ? 'p-1.5' : 'p-2'

  return (
    <button
      type="button"
      onClick={(e) => void handleClick(e)}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-400 transition hover:border-rose-500/50 hover:bg-rose-500/20 hover:text-rose-300',
        pad,
        className,
      )}
      aria-label="Delete call"
    >
      <Trash2 className={iconClass} aria-hidden />
    </button>
  )
}
