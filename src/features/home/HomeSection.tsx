import type { ReactNode } from 'react'

type Props = {
  title: string
  /** Texto curto à direita do título (ex.: quem lidera, dia da semana). */
  aside?: ReactNode
  /** Ícone antes do título. */
  icon?: ReactNode
  /** Nome acessível da seção (padrão: o título). */
  label?: string
  children: ReactNode
}

/**
 * Seção da Home no estilo Apple Fitness: o título fica direto no fundo da
 * página (sem caixa em volta) e só o conteúdo vai em card. Dá respiro e
 * evita a tela virar uma pilha de caixas.
 */
export function HomeSection({ title, aside, icon, label, children }: Props) {
  return (
    <section aria-label={label ?? title} className="flex flex-col gap-2.5">
      <header className="flex items-end justify-between gap-3 px-1">
        <h2 className="flex items-center gap-2 font-display text-headline-md tracking-tight text-on-surface">
          {icon}
          {title}
        </h2>
        {aside && <div className="shrink-0 pb-0.5 text-label-lg text-on-surface-variant">{aside}</div>}
      </header>
      {children}
    </section>
  )
}
