import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Props = {
  title: string
  /** Texto curto à direita do título (ex.: quem lidera, dia da semana). */
  aside?: ReactNode
  /** Ícone antes do título. */
  icon?: ReactNode
  /** Nome acessível da seção (padrão: o título). */
  label?: string
  /** id do título (para aria-labelledby de controles dentro da seção). */
  titleId?: string
  className?: string
  children: ReactNode
}

/**
 * Seção de página no estilo Apple Fitness: o título fica direto no fundo da
 * página (sem caixa em volta) e só o conteúdo vai em card. Dá respiro e
 * evita a tela virar uma pilha de caixas.
 */
export function PageSection({ title, aside, icon, label, titleId, className, children }: Props) {
  return (
    <section aria-label={label ?? title} className={cn('flex flex-col gap-2.5', className)}>
      <header className="flex items-end justify-between gap-3 px-1">
        <h2
          id={titleId}
          className="flex items-center gap-2 font-display text-headline-md tracking-tight text-on-surface"
        >
          {icon}
          {title}
        </h2>
        {aside && <div className="shrink-0 pb-0.5 text-label-lg text-on-surface-variant">{aside}</div>}
      </header>
      {children}
    </section>
  )
}
