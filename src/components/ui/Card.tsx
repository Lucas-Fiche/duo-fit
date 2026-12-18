import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'
import { cardClasses, type CardTone } from './cardStyles'

type CardProps = HTMLAttributes<HTMLElement> & { tone?: CardTone }

/**
 * Card tátil: borda nítida de 2px, base de 4px e cantos de 16px (sem sombra difusa).
 * O padding base é p-4. Para mudar, use px-/py-/pt-/pb- (vencem o p-4 no CSS);
 * um p-* menor (ex.: p-3.5) perderia para o p-4, porque o cn() não resolve conflitos.
 */
export function Card({ tone, className, ...rest }: CardProps) {
  return <section className={cardClasses({ tone, className: cn('p-4', className) })} {...rest} />
}
