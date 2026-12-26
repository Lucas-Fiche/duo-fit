import type { ReactNode } from 'react'

/** Barra fixa no rodapé para o botão principal de telas de formulário. A página usa `pb-action-bar` para não ficar atrás dela. */
export function BottomActionBar({ children }: { children: ReactNode }) {
  return (
    <div className="pb-safe fixed inset-x-0 bottom-0 z-20 border-t-2 border-stroke bg-surface-container-lowest">
      <div className="mx-auto max-w-md px-4 py-3">{children}</div>
    </div>
  )
}
