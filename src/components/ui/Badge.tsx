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

/**
 * Etiqueta pequena ("Contabilizado", "Restam 2"). Cantos de 8px em vez de
 * pílula: com várias na tela, as pílulas competiam com os botões.
 */
export function Badge({ tone = 'neutral', className, children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-lg px-2 py-1 font-display text-label-sm font-extrabold whitespace-nowrap',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
