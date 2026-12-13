import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

/** Card branco padrão: cantos de 16px e sombra suave. */
export function Card({ className, ...rest }: HTMLAttributes<HTMLElement>) {
  return <section className={cn('rounded-lg bg-surface-container-lowest p-4 shadow-card', className)} {...rest} />
}

/** Título de card ("Placar Competitivo (X1)", "1. Básico"). */
export function CardTitle({ className, ...rest }: HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={cn('font-display text-title-md text-on-surface', className)} {...rest} />
}
