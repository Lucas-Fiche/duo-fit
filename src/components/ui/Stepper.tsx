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
  /** Largura do valor do meio (sem tailwind-merge: troque aqui, não em valueClassName). */
  valueWidthClassName?: string
  /** Texto exibido no meio (ex.: 2500 → "2,5 L"). Padrão: o próprio número. */
  formatValue?: (value: number) => string
}

/** Contador "−  3  +" (Days Off por pessoa, bônus de treino junto). */
export function Stepper({
  value,
  onChange,
  min = 0,
  max = 99,
  step = 1,
  label,
  valueClassName,
  valueWidthClassName = 'w-7',
  formatValue,
}: StepperProps) {
  // Teclinhas táteis "−" e "+" (mesmo efeito de afundar dos botões).
  const buttonClass =
    'press-3d inline-flex size-9 items-center justify-center rounded-md border-2 border-stroke bg-surface-container-lowest text-on-surface [--press-depth:2px] disabled:opacity-40'

  return (
    <div className="flex items-center gap-2 pb-0.5" role="group" aria-label={label}>
      <button
        type="button"
        className={buttonClass}
        aria-label={`Diminuir ${label}`}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - step))}
      >
        <Minus className="size-4" />
      </button>
      <span className={cn(
          'tabular text-center font-display text-title-md font-extrabold',
          valueWidthClassName,
          valueClassName,
        )} aria-live="polite">
        {formatValue ? formatValue(value) : value}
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
