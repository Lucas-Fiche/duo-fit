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
    <div role="tablist" aria-label={ariaLabel} className={cn('flex rounded-full bg-surface-container-low p-1', className)}>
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
              'h-9 flex-1 rounded-full text-label-lg transition duration-[120ms]',
              isActive ? 'bg-surface-container-lowest text-on-surface shadow-card' : 'text-on-surface-variant',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
