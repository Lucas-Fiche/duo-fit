import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'
import { cardClasses, type CardTone } from './cardStyles'

type CardProps = HTMLAttributes<HTMLElement> & { tone?: CardTone }

/** Card tátil: borda nítida de 2px, base de 4px e cantos de 16px (sem sombra difusa). */
export function Card({ tone, className, ...rest }: CardProps) {
  return <section className={cardClasses({ tone, className: cn('p-4', className) })} {...rest} />
}

/** Título de card ("Placar Competitivo", "1. Básico"). */
export function CardTitle({ className, ...rest }: HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={cn('font-display text-title-md tracking-tight text-on-surface', className)} {...rest} />
}
