import { cn } from '@/lib/cn'

export type CardTone = 'default' | 'coral' | 'teal' | 'blue' | 'cooperative' | 'danger'

/**
 * Cor de fundo + cor da borda de cada tom de card. A forma (borda de 2px,
 * base de 4px, cantos de 16px) é a mesma para todos: só a cor muda.
 */
const CARD_TONES: Record<CardTone, string> = {
  default: 'bg-surface-container-lowest border-stroke',
  coral: 'bg-primary-soft border-coral-line',
  teal: 'bg-secondary-soft border-teal-line',
  blue: 'bg-blue-soft border-blue-line',
  cooperative: 'bg-tertiary-soft border-tertiary-line',
  danger: 'bg-surface-container-lowest border-error-line',
}

/** Classes do card tátil (também usadas em botões/links com cara de card). */
export function cardClasses({ tone = 'default', className }: { tone?: CardTone; className?: string } = {}) {
  return cn('rounded-2xl border-2 border-b-4', CARD_TONES[tone], className)
}
