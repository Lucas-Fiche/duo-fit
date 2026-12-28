import { Info } from 'lucide-react'
import type { ReactNode } from 'react'

/** Aviso roxo do Novo Check-in: ícone de informação e um texto curto. */
export function InfoNotice({ children, role }: { children: ReactNode; role?: 'status' }) {
  return (
    <div
      role={role}
      className="flex items-start gap-2 rounded-2xl border-2 border-tertiary-line bg-tertiary-soft p-3 text-body-sm text-on-tertiary-container"
    >
      <Info className="mt-px size-4 shrink-0 text-tertiary" aria-hidden />
      <span>{children}</span>
    </div>
  )
}
