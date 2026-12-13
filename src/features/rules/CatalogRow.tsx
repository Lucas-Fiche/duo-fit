import type { ReactNode } from 'react'

type CatalogRowProps = {
  icon: ReactNode
  name: string
  details: string
  points: string
}

/** Linha do Catálogo de Pontos: ícone, nome, regras e pontos à direita. */
export function CatalogRow({ icon, name, details, points }: CatalogRowProps) {
  return (
    <li className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-container-low">{icon}</span>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-label-lg text-on-surface">{name}</span>
        <span className="text-body-sm text-on-surface-variant">{details}</span>
      </div>
      <span className="font-display text-label-lg whitespace-nowrap text-on-surface">{points}</span>
    </li>
  )
}
