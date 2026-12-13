import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Tone = 'neutral' | 'coral' | 'teal' | 'cooperative' | 'success' | 'warning'

const TONES: Record<Tone, string> = {
  neutral: 'bg-surface-container-low text-on-surface-variant',
  coral: 'bg-primary-soft text-primary',
  teal: 'bg-secondary-soft text-secondary',
  cooperative: 'bg-tertiary-container text-tertiary',
  success: 'bg-success-container text-success',
  warning: 'bg-warning-container text-warning',
}

/** Etiqueta pequena em pílula ("Contabilizado", "Restam 2", "Lucas +4 pts"). */
export function Badge({ tone = 'neutral', className, children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        'tabular inline-flex items-center gap-1 rounded-full px-2 py-1 text-label-sm whitespace-nowrap',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
