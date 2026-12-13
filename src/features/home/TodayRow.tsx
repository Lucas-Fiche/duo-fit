import type { ReactNode } from 'react'

type Props = {
  icon: ReactNode
  title: string
  subtitle?: string
  action?: ReactNode
}

/** Linha do card "Status de Hoje" (ícone + texto + ação à direita). */
export function TodayRow({ icon, title, subtitle, action }: Props) {
  return (
    <div className="flex items-center gap-3 rounded-md bg-surface-container-low px-3 py-2.5">
      <span className="shrink-0">{icon}</span>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-body-md text-on-surface">{title}</span>
        {subtitle && <span className="tabular text-body-sm text-on-surface-variant">{subtitle}</span>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

/** Link/botão compacto usado nas ações das linhas ("Fazer agora →"). */
export const rowActionClass =
  'inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-label-sm text-primary bg-primary-soft disabled:opacity-60'
