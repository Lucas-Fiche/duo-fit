import { cn } from '@/lib/cn'

type ProgressBarProps = {
  value: number
  max: number
  tone?: 'coral' | 'teal' | 'cooperative'
  label: string
  className?: string
}

const FILL = {
  coral: 'bg-primary',
  teal: 'bg-teal-accent',
  cooperative: 'bg-tertiary',
}

/** Barra de progresso em pílula (Meta Cooperativa, progresso do Setup). */
export function ProgressBar({ value, max, tone = 'cooperative', label, className }: ProgressBarProps) {
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn('h-2 w-full overflow-hidden rounded-full bg-surface-container-high', className)}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-[240ms] ease-enter', FILL[tone])}
        style={{ width: `${percent}%` }}
      />
    </div>
  )
}
