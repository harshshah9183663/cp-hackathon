type Props = {
  delta: number | null
  label?: string
}

export function DeltaBadge({ delta, label = 'vs prior period' }: Props) {
  if (delta === null || Number.isNaN(delta)) {
    return (
      <span className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] font-medium text-zinc-500">
        —
      </span>
    )
  }
  const positive = delta >= 0
  const v =
    Math.abs(delta) >= 10 ? Math.round(delta) : Math.round(delta * 10) / 10
  const pct = `${delta > 0 ? '+' : ''}${v}%`
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
        positive
          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
          : 'border-rose-500/30 bg-rose-500/10 text-rose-400'
      }`}
      title={label}
    >
      <span aria-hidden>{positive ? '↑' : '↓'}</span>
      {pct}
    </span>
  )
}
