import { CircleCheck } from 'lucide-react'
import { formatNumber } from '@/constants/activities'
import { cn } from '@/lib/cn'

type Props = {
  label: string
  subtitle: string
  points: number
  selected: boolean
  onSelect: () => void
}

/** Uma opção da meta do casal: intensidade (valor calculado) ou "Personalizada". */
export function GoalCard({ label, subtitle, points, selected, onSelect }: Props) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        'flex items-center gap-3 rounded-md border-2 border-b-4 px-3 py-2.5 text-left',
        'transition-[background-color,border-color,transform] duration-[120ms] active:scale-[0.99]',
        selected ? 'border-tertiary bg-tertiary-soft' : 'border-stroke bg-surface-container-lowest',
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-center gap-1.5 font-display text-title-md tracking-tight text-on-surface">
          {label}
          {selected && <CircleCheck className="size-4 text-tertiary" aria-hidden />}
        </span>
        <span className="text-body-sm text-on-surface-variant">{subtitle}</span>
      </div>
      <span className="tabular shrink-0 font-display text-headline-md font-extrabold text-tertiary">
        {formatNumber(points)}
        <span className="ml-1 text-label-sm font-extrabold text-on-surface-variant">pts</span>
      </span>
    </button>
  )
}
