import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

/** Card branco tátil: borda nítida de 2px, base de 4px e cantos de 16px (sem sombra difusa). */
export function Card({ className, ...rest }: HTMLAttributes<HTMLElement>) {
  return <section className={cn('card-tactile p-4', className)} {...rest} />
}

/** Título de card ("Placar Competitivo", "1. Básico"). */
export function CardTitle({ className, ...rest }: HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={cn('font-display text-title-md tracking-tight text-on-surface', className)} {...rest} />
}
