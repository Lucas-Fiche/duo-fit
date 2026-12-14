import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Props = {
  icon: ReactNode
  title: string
  subtitle?: string
  action?: ReactNode
  /** Fundo do círculo do ícone (ex.: 'bg-success-container'). */
  iconBg?: string
  /** Conteúdo extra embaixo da linha (ex.: mascote + botão de cutucar). */
  children?: ReactNode
}

/** Linha do card "Status de Hoje": ícone num círculo suave + texto + ação à direita. */
export function TodayRow({ icon, title, subtitle, action, iconBg = 'bg-surface-container-low', children }: Props) {
  return (
    <div className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0">
      <div className="flex items-center gap-3">
        <span className={cn('inline-flex size-10 shrink-0 items-center justify-center rounded-full', iconBg)}>
          {icon}
        </span>
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="font-display text-title-md tracking-tight text-on-surface">{title}</span>
          {subtitle && <span className="text-body-sm text-on-surface-variant">{subtitle}</span>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      {children}
    </div>
  )
}
