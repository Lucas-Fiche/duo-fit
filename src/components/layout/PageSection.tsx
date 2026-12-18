import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Props = {
  title: string
  /** Texto curto à direita do título (ex.: quem lidera, dia da semana). */
  aside?: ReactNode
  /**
   * Alinhamento do aside com o título: na base (padrão) ou no centro. No
   * centro, o título fica numa linha só e é o aside que encolhe (ele deve
   * cortar o próprio texto com reticências).
   */
  alignAside?: 'end' | 'center'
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
export function PageSection({ title, aside, alignAside = 'end', icon, label, titleId, className, children }: Props) {
  return (
    <section aria-label={label ?? title} className={cn('flex flex-col gap-2.5', className)}>
      <header className={cn('flex justify-between gap-3 px-1', alignAside === 'center' ? 'items-center' : 'items-end')}>
        <h2
          id={titleId}
          className={cn(
            'flex items-center gap-2 font-display text-headline-md tracking-tight text-on-surface',
            alignAside === 'center' && 'shrink-0 whitespace-nowrap',
          )}
        >
          {icon}
          {title}
        </h2>
        {aside && (
          <div
            className={cn(
              'text-label-lg text-on-surface-variant',
              alignAside === 'end' ? 'shrink-0 pb-0.5' : 'flex min-w-0 justify-end',
            )}
          >
            {aside}
          </div>
        )}
      </header>
      {children}
    </section>
  )
}
