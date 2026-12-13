import { Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/cn'

type StepperProps = {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  label: string
  valueClassName?: string
}

/** Contador "−  3  +" (Days Off por pessoa, bônus de treino junto). */
export function Stepper({ value, onChange, min = 0, max = 99, step = 1, label, valueClassName }: StepperProps) {
  const buttonClass =
    'inline-flex size-8 items-center justify-center rounded-full bg-surface-container-low text-on-surface disabled:opacity-40'

  return (
    <div className="flex items-center gap-2" role="group" aria-label={label}>
      <button
        type="button"
        className={buttonClass}
        aria-label={`Diminuir ${label}`}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - step))}
      >
        <Minus className="size-4" />
      </button>
      <span className={cn('tabular w-6 text-center font-mono text-mono-md', valueClassName)} aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className={buttonClass}
        aria-label={`Aumentar ${label}`}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + step))}
      >
        <Plus className="size-4" />
      </button>
    </div>
  )
}
