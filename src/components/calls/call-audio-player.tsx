'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { cn } from '@/lib/utils'

function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

type Props = {
  src: string
  className?: string
}

export function CallAudioPlayer({ src, className }: Props) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [current, setCurrent] = useState(0)
  const [duration, setDuration] = useState(0)
  const [loaded, setLoaded] = useState(false)

  const toggle = useCallback(() => {
    const el = audioRef.current
    if (!el) return
    if (playing) {
      void el.pause()
    } else {
      void el.play()
    }
  }, [playing])

  useEffect(() => {
    const el = audioRef.current
    if (!el) return

    const onTime = () => setCurrent(el.currentTime)
    const onMeta = () => {
      setDuration(el.duration || 0)
      setLoaded(true)
    }
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    const onEnded = () => {
      setPlaying(false)
      setCurrent(0)
    }

    el.addEventListener('timeupdate', onTime)
    el.addEventListener('loadedmetadata', onMeta)
    el.addEventListener('durationchange', onMeta)
    el.addEventListener('play', onPlay)
    el.addEventListener('pause', onPause)
    el.addEventListener('ended', onEnded)

    return () => {
      el.removeEventListener('timeupdate', onTime)
      el.removeEventListener('loadedmetadata', onMeta)
      el.removeEventListener('durationchange', onMeta)
      el.removeEventListener('play', onPlay)
      el.removeEventListener('pause', onPause)
      el.removeEventListener('ended', onEnded)
    }
  }, [src])

  function onSeek(pct: number) {
    const el = audioRef.current
    if (!el || !duration) return
    el.currentTime = Math.max(0, Math.min(1, pct)) * duration
  }

  const progressPct = duration > 0 ? current / duration : 0

  return (
    <div
      className={cn(
        'rounded-2xl border border-white/10 bg-black/40 p-4 backdrop-blur-md',
        className,
      )}
    >
      <audio ref={audioRef} src={src} preload="metadata" className="hidden" />

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => void toggle()}
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#3B82F6] to-[#8B5CF6] text-white shadow-lg shadow-blue-500/25 transition hover:scale-[1.03] active:scale-[0.98]"
          aria-label={playing ? 'Pause' : 'Play'}
        >
          {playing ? (
            <Pause className="size-5" fill="currentColor" />
          ) : (
            <Play className="size-5 translate-x-0.5" fill="currentColor" />
          )}
        </button>

        <div className="min-w-0 flex-1 space-y-2">
          <div
            className="group relative h-2 w-full cursor-pointer rounded-full bg-zinc-800"
            role="slider"
            tabIndex={0}
            aria-valuenow={Math.round(progressPct * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect()
              const pct = (e.clientX - rect.left) / rect.width
              onSeek(pct)
            }}
            onKeyDown={(e) => {
              const step = 0.05
              if (e.key === 'ArrowRight') onSeek(progressPct + step)
              if (e.key === 'ArrowLeft') onSeek(progressPct - step)
            }}
          >
            <div
              className="pointer-events-none absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-blue-500 to-violet-500 transition-[width] duration-100"
              style={{ width: `${loaded ? progressPct * 100 : 0}%` }}
            />
          </div>

          <div className="flex justify-between font-mono text-xs tabular-nums text-zinc-500">
            <span className="text-zinc-400">{formatClock(current)}</span>
            <span>{formatClock(duration)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
