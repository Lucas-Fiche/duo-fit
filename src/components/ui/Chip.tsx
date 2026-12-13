import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

type ChipProps = ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean }

/** Pílula selecionável (filtros do Feed, duração 30/60/90 dias). */
export function Chip({ selected, className, type = 'button', ...rest }: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={cn(
        'h-9 rounded-full px-4 text-label-lg whitespace-nowrap transition duration-[120ms]',
        selected
          ? 'bg-on-surface text-surface-container-lowest'
          : 'bg-surface-container-low text-on-surface hover:bg-surface-container',
        className,
      )}
      {...rest}
    />
  )
}
