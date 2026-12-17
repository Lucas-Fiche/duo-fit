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
  /** Cor dos botões "−" e "+" (ex.: borda e ícone na cor do hábito). */
  buttonClassName?: string
  /** Texto do valor (padrão: o número). Ex.: 2 → "+2 pts". */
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
  buttonClassName,
  formatValue,
}: StepperProps) {
  // Teclinhas táteis "−" e "+" (mesmo efeito de afundar dos botões).
  // Cor sob medida vem depois e troca a borda/ícone padrão (o cn não mescla classes).
  const buttonClass = cn(
    'press-3d inline-flex size-9 items-center justify-center rounded-md border-2 bg-surface-container-lowest [--press-depth:2px] disabled:opacity-40',
    buttonClassName || 'border-stroke text-on-surface',
  )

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
      <span
        className={cn(
          'tabular text-center font-display text-title-md font-extrabold',
          // Texto formatado ("+0,5 pt") precisa de mais espaço que um número.
          formatValue ? 'w-16 whitespace-nowrap' : 'w-7',
          valueClassName,
        )}
        aria-live="polite"
      >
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
