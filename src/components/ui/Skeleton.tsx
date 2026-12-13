import type { CSSProperties } from 'react'
import { cn } from '@/lib/cn'

type SkeletonProps = { className?: string; style?: CSSProperties }

/** Bloco cinza com brilho deslizando, exibido enquanto os dados carregam. */
export function Skeleton({ className, style }: SkeletonProps) {
  // O cn não resolve conflitos: o canto padrão só entra se não vier outro (rounded-full…).
  const radius = className?.includes('rounded') ? '' : 'rounded-md'
  return <div aria-hidden style={style} className={cn('skeleton-shimmer bg-surface-container-high', radius, className)} />
}
