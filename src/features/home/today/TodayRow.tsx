import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Props = {
  /** À esquerda: a foto com o status do dia (ou um ícone, nos avisos). */
  media: ReactNode
  title: string
  /** Minha linha: "(Você)" depois do nome, sempre inteiro mesmo com o nome cortado. */
  isMe?: boolean
  subtitle: ReactNode
  /** Botão compacto à direita. */
  action?: ReactNode
  /** Deixa título e subtítulo quebrarem linha (avisos longos, como "O desafio começa em…"). */
  wrap?: boolean
}

/**
 * Linha do card "Status de Hoje". A minha e a do parceiro têm exatamente a
 * mesma estrutura (foto + nome + subtítulo à esquerda, botão à direita),
 * então ficam com a mesma altura. Nomes longos são cortados com "…" e
 * nunca empurram o botão.
 */
export function TodayRow({ media, title, isMe = false, subtitle, action, wrap = false }: Props) {
  return (
    <div className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 max-[389px]:gap-2">
      <div className="flex min-w-0 items-center gap-3">
        {media}
        <div className="flex min-w-0 flex-col">
          <span className="flex font-display text-title-md font-extrabold tracking-tight text-on-surface">
            <span className={cn(!wrap && 'truncate')}>{title}</span>
            {isMe && <span className="shrink-0 whitespace-pre"> (Você)</span>}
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
