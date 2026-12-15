import { cn } from '@/lib/cn'

type ProgressBarProps = {
  value: number
  max: number
  tone?: 'coral' | 'teal' | 'cooperative' | 'water'
  label: string
  /** Barra mais grossa (h-4), para destaque (ex.: Livro de Conquistas). */
  thick?: boolean
  className?: string
}

const FILL = {
  coral: 'bg-coral',
  teal: 'bg-teal-accent',
  cooperative: 'bg-tertiary',
  water: 'bg-water-shade',
}

/** Barra de progresso em pílula (Meta Cooperativa, progresso do Setup). */
export function ProgressBar({ value, max, tone = 'cooperative', label, thick, className }: ProgressBarProps) {
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn(
        'w-full overflow-hidden rounded-full bg-surface-container-high',
        thick ? 'h-4' : 'h-2',
        className,
      )}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-[240ms] ease-enter', FILL[tone])}
        style={{ width: `${percent}%` }}
      />
    </div>
  )
}
