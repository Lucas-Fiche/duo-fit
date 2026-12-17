import type { ReactNode } from 'react'

/** Subtítulo de cada bloco do seletor ("Mais frequentes", "Hábitos Diários"…). */
export function PickerTitle({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h3 id={id} className="px-1 font-display text-title-md tracking-tight text-on-surface-variant">
      {children}
    </h3>
  )
}
