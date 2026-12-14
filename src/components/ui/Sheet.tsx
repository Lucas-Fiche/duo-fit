import { useEffect, useId, useRef, type ReactNode } from 'react'

type SheetProps = {
  title: string
  description?: string
  onClose: () => void
  children: ReactNode
}

/**
 * Folha que sobe da parte de baixo da tela (usa o <dialog> nativo, que já
 * cuida do foco, do fundo escuro e da tecla Esc). Renderize só quando
 * estiver aberta: ela abre sozinha ao montar. Para fechar, o componente
 * pai deixa de renderizá-la (a tecla Esc chama onClose).
 */
export function Sheet({ title, description, onClose, children }: SheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    dialogRef.current?.showModal()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby={titleId}
      className="mx-auto mt-auto mb-0 w-full max-w-md rounded-t-3xl border-2 border-b-0 border-stroke bg-surface-container-lowest p-0 backdrop:bg-on-surface/40"
    >
      <div className="flex flex-col gap-4 p-5 pb-safe">
        <div className="flex flex-col gap-1">
          <h2 id={titleId} className="font-display text-headline-md tracking-tight text-on-surface">
            {title}
          </h2>
          {description && <p className="text-body-sm text-on-surface-variant">{description}</p>}
        </div>
        {children}
      </div>
    </dialog>
  )
}
