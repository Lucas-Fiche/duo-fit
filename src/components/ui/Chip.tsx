import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

type ChipProps = ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean }

/**
 * Opção selecionável tátil (filtros do Feed, duração 30/60/90 dias).
 * Selecionada: borda e base coral sobre fundo coral clarinho.
 */
export function Chip({ selected, className, type = 'button', ...rest }: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={cn(
        'press-3d h-9 rounded-md border-2 px-3.5 font-display text-label-lg font-extrabold whitespace-nowrap [--press-depth:2px]',
        selected
          ? 'border-coral bg-primary-soft text-primary [--press-shade:var(--color-coral)]'
          : 'border-stroke bg-surface-container-lowest text-on-surface-variant hover:text-on-surface',
        className,
      )}
      {...rest}
    />
  )
}
