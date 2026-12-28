import { cn } from '@/lib/cn'

/** Card tátil das opções do check-in (categoria, hábito, modalidade): branco, ou cinza se já foi feita hoje. */
export function optionCardClasses(done: boolean, className: string): string {
  return cn(
    'w-full border-2 border-b-4 border-stroke text-left',
    'transition-[background-color,transform] duration-[120ms] active:scale-[0.99]',
    'disabled:cursor-not-allowed disabled:active:scale-100',
    done ? 'bg-surface-container-low text-on-surface-variant' : 'bg-surface-container-lowest text-on-surface',
    className,
  )
}
