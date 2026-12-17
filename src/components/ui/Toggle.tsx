import { cn } from '@/lib/cn'

/** Cor do interruptor ligado: roxo (padrão), coral (treinos) ou azul (Meta de Água). */
type ToggleTone = 'tertiary' | 'coral' | 'water'

const TONE_ON: Record<ToggleTone, string> = {
  tertiary: 'bg-tertiary',
  coral: 'bg-coral',
  water: 'bg-water-shade',
}

type ToggleProps = {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  disabled?: boolean
  tone?: ToggleTone
  className?: string
}

/** Interruptor (roxo por padrão: opções cooperativas/ajustes). */
export function Toggle({ checked, onChange, label, disabled, tone = 'tertiary', className }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-[120ms]',
        checked ? TONE_ON[tone] : 'bg-surface-container-highest',
        'disabled:opacity-50',
        className,
      )}
    >
      <span
        className={cn(
          'inline-block size-5 rounded-full bg-white shadow transition-transform duration-[120ms]',
          checked ? 'translate-x-6' : 'translate-x-1',
        )}
      />
    </button>
  )
}
