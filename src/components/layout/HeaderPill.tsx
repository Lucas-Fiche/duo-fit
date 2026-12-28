import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

/** Forma das pílulas abaixo do título (a que abre "Seus desafios" soma a base tátil). */
export const HEADER_PILL =
  'inline-flex items-center gap-1 rounded-full border-2 border-stroke bg-surface-container-lowest px-2 py-1 font-display text-label-lg font-extrabold'

/** Pílula discreta com ícone abaixo do título ("39 dias restantes"). */
export function HeaderPill({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <span className={`${HEADER_PILL} text-on-surface-variant`}>
      <Icon className="size-4 text-primary" aria-hidden />
      <span className="tabular">{children}</span>
    </span>
  )
}
