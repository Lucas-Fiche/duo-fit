import { cn } from '@/lib/cn'

type ToggleProps = {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  disabled?: boolean
  className?: string
}

/** Interruptor roxo (padrão do design system para opções cooperativas/ajustes). */
export function Toggle({ checked, onChange, label, disabled, className }: ToggleProps) {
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
        checked ? 'bg-tertiary' : 'bg-surface-container-highest',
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
