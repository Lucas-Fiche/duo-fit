import { cn } from '@/lib/cn'

/** Bloco cinza pulsante exibido enquanto os dados carregam. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('animate-pulse rounded-md bg-surface-container-high', className)} />
}
