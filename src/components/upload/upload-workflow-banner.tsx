import { Fragment } from 'react'
import { ArrowRight } from 'lucide-react'

const STEPS = [
  { step: 1, label: 'Upload Audio' },
  { step: 2, label: 'Transcribe' },
  { step: 3, label: 'AI Analysis' },
  { step: 4, label: 'Get Insights' },
  { step: 5, label: 'View Dashboard' },
] as const

export function UploadWorkflowBanner() {
  return (
    <div className="mb-8 w-full overflow-hidden rounded-2xl border border-zinc-200/80 bg-white/60 p-4 shadow-lg shadow-blue-500/5 backdrop-blur-md dark:border-zinc-700/50 dark:bg-zinc-900/40">
      <p className="mb-4 text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
        How it works
      </p>
      <div className="flex flex-wrap items-start justify-center gap-y-4 md:flex-nowrap md:items-center md:justify-between md:gap-2">
        {STEPS.map((s, i) => (
          <Fragment key={s.step}>
            <div className="flex min-w-[72px] flex-col items-center gap-2 px-1 sm:px-2">
              <div className="flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-[#3B82F6] to-[#8B5CF6] text-sm font-bold text-white shadow-lg shadow-blue-500/30 ring-2 ring-white/30 dark:ring-zinc-800">
                {s.step}
              </div>
              <span className="max-w-[92px] text-center text-[11px] font-medium leading-tight text-zinc-700 dark:text-zinc-200 sm:max-w-none sm:text-xs">
                {s.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <ArrowRight
                className="mt-4 hidden size-5 shrink-0 text-blue-500/70 md:block dark:text-violet-400/80"
                aria-hidden
              />
            )}
          </Fragment>
        ))}
      </div>
    </div>
  )
}
