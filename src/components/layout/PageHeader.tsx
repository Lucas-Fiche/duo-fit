import type { ReactNode } from 'react'

type PageHeaderProps = {
  /** Texto pequeno acima do título ("Painel do casal"). */
  eyebrow?: string
  title: string
  /** Conteúdo à direita (badge, botão). */
  action?: ReactNode
}

export function PageHeader({ eyebrow, title, action }: PageHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-3 px-4 pt-6 pb-3">
      <div className="flex min-w-0 flex-col gap-1">
        {eyebrow && <span className="font-display text-label-lg font-extrabold text-on-surface-variant">{eyebrow}</span>}
        {/* Título grande e pesado (Nunito 900), como os títulos do Apple Fitness. */}
        <h1 className="font-display text-[28px] leading-[34px] font-black tracking-tight text-balance text-on-surface">
          {title}
        </h1>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  )
}
