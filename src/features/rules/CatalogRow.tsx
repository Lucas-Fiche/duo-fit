import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type CatalogRowProps = {
  icon: ReactNode
  /** Fundo e cor do círculo do ícone. */
  iconClass: string
  name: string
  details: string
  points: string
  pointsClass: string
}

/** Linha do Catálogo de Pontos: ícone, nome, detalhe curto e pontos em destaque à direita. */
export function CatalogRow({ icon, iconClass, name, details, points, pointsClass }: CatalogRowProps) {
  return (
    <li className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
      <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-full', iconClass)}>{icon}</span>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-display text-title-md tracking-tight text-on-surface">{name}</span>
        <span className="truncate text-body-sm text-on-surface-variant">{details}</span>
      </div>
      <span className={cn('tabular font-display text-title-md font-extrabold whitespace-nowrap', pointsClass)}>
        {points}
      </span>
    </li>
  )
}
