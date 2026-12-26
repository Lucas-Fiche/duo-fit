import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Props = {
  icon: ReactNode
  /** Fundo do círculo do ícone (ex.: 'bg-success-container'). */
  iconBg?: string
  title: string
  subtitle: ReactNode
  /** Botão compacto à direita. */
  action?: ReactNode
  /** Deixa título e subtítulo quebrarem linha (avisos longos, como "O desafio começa em…"). */
  wrap?: boolean
}

/**
 * Linha do card "Status de Hoje". A minha e a do parceiro têm exatamente a
 * mesma estrutura (ícone + nome + subtítulo à esquerda, botão à direita),
 * então ficam com a mesma altura. Nomes longos são cortados com "…" e
 * nunca empurram o botão.
 */
export function TodayRow({ icon, iconBg = 'bg-surface-container-low', title, subtitle, action, wrap = false }: Props) {
  return (
    <div className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 max-[359px]:gap-2">
      <div className="flex min-w-0 items-center gap-3 max-[359px]:gap-2">
        <span className={cn('inline-flex size-10 shrink-0 items-center justify-center rounded-full', iconBg)}>
          {icon}
        </span>
        <div className="flex min-w-0 flex-col">
          <span
            className={cn(
              'font-display text-title-md font-extrabold tracking-tight text-on-surface',
              !wrap && 'truncate',
            )}
          >
            {title}
          </span>
          <span className={cn('tabular text-xs font-medium text-on-surface-variant', !wrap && 'truncate')}>
            {subtitle}
          </span>
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
