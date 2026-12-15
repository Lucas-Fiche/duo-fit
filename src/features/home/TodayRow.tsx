import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Props = {
  icon: ReactNode
  title: string
  subtitle?: string
  action?: ReactNode
  /** Fundo do círculo do ícone (ex.: 'bg-success-container'). */
  iconBg?: string
  /** Ilustração à direita do texto, numa caixa fixa de 96×64 (ex.: mascote). */
  media?: ReactNode
  /** Conteúdo extra embaixo da linha, em largura total (ex.: botão de cutucar). */
  children?: ReactNode
}

/** Linha do card "Status de Hoje": ícone num círculo suave + texto + ação à direita. */
export function TodayRow({
  icon,
  title,
  subtitle,
  action,
  iconBg = 'bg-surface-container-low',
  media,
  children,
}: Props) {
  return (
    <div className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0">
      <div className="flex items-center gap-3">
        <span className={cn('inline-flex size-10 shrink-0 items-center justify-center rounded-full', iconBg)}>
          {icon}
        </span>
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="font-display text-title-md tracking-tight text-on-surface">{title}</span>
          {subtitle && <span className="text-body-sm text-on-surface-variant">{subtitle}</span>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
        {media && <span className="flex h-16 w-24 shrink-0 items-center justify-center">{media}</span>}
      </div>
      {children}
    </div>
  )
}
