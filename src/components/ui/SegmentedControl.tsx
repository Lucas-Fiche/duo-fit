import { cn } from '@/lib/cn'

type Option<T extends string> = {
  value: T
  label: string
  /** Chamado quando o dedo encosta (ou o foco chega) na opção, antes do toque terminar. */
  onIntent?: () => void
}

type SegmentedControlProps<T extends string> = {
  options: Option<T>[]
  value: T
  onChange: (value: T) => void
  ariaLabel: string
  className?: string
}

/** Seletor segmentado ("Feed | Evolução", "Entrar | Criar conta"). */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn('flex gap-1 rounded-2xl border-2 border-stroke bg-surface-container-low p-1', className)}
    >
      {options.map((option) => {
        const isActive = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(option.value)}
            onPointerDown={option.onIntent}
            onFocus={option.onIntent}
            className={cn(
              'h-9 flex-1 rounded-md font-display text-label-lg font-extrabold transition-colors duration-[120ms]',
              // Aba ativa = "tecla" branca com base cinza, como os botões.
              isActive
                ? 'bg-surface-container-lowest text-on-surface shadow-[0_2px_0_0_var(--color-stroke)] ring-2 ring-stroke'
                : 'text-on-surface-variant hover:text-on-surface',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
