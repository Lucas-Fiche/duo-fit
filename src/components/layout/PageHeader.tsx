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
        {eyebrow && <span className="text-label-sm text-on-surface-variant">{eyebrow}</span>}
        <h1 className="text-headline-lg text-balance text-on-surface">{title}</h1>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  )
}
