import { LoaderCircle } from 'lucide-react'
import { cn } from '@/lib/cn'

export function Spinner({ className }: { className?: string }) {
  return <LoaderCircle aria-hidden className={cn('size-5 animate-spin', className)} />
}

/** Tela inteira de carregamento (usada enquanto a sessão/desafio carregam). */
export function FullScreenLoader({ label = 'Carregando…' }: { label?: string }) {
  return (
    <div role="status" className="flex min-h-dvh flex-col items-center justify-center gap-3 text-on-surface-variant">
      <Spinner className="size-8 text-primary" />
      <span className="text-body-sm">{label}</span>
    </div>
  )
}
