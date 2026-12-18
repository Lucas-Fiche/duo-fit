import { cn } from '@/lib/cn'
import { ProgressGloss } from './ProgressGloss'
import { COOP_FILL, PROGRESS_FILL_DEPTH, PROGRESS_TRACK } from './progressStyles'

type ProgressBarProps = {
  value: number
  max: number
  tone?: 'coral' | 'teal' | 'cooperative' | 'water'
  label: string
  /**
   * Barra de destaque (ex.: Livro de Conquistas): o mesmo acabamento 3D da
   * Meta Cooperativa (16px, relevo na base e brilho no topo).
   */
  thick?: boolean
  className?: string
}

const FILL = {
  coral: 'bg-coral',
  teal: 'bg-teal-accent',
  cooperative: COOP_FILL,
  water: 'bg-water-shade',
}

/** Abaixo disso (em %) o brilho ficaria só um ponto; igual à Meta Cooperativa. */
const GLOSS_MIN_PERCENT = 8

/** Barra de progresso em pílula (Livro de Conquistas, meta de água, progresso do Setup). */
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
        'relative w-full',
        thick ? PROGRESS_TRACK : 'h-2 overflow-hidden rounded-full bg-surface-container-high',
        className,
      )}
    >
      <div
        className={cn(
          'h-full rounded-full transition-[width] duration-[240ms] ease-enter',
          FILL[tone],
          thick && PROGRESS_FILL_DEPTH,
        )}
        style={{ width: `${percent}%` }}
      />
      {thick && percent >= GLOSS_MIN_PERCENT && (
        <ProgressGloss to={percent} className="transition-[width] duration-[240ms] ease-enter" />
      )}
    </div>
  )
}
