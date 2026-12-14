import { useEffect, useId, useRef, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

type SheetProps = {
  title: string
  description?: string
  /** Ilustração acima do título (ex.: mascote). Com ela, o cabeçalho fica centralizado. */
  hero?: ReactNode
  onClose: () => void
  children: ReactNode
}

/**
 * Folha que sobe da parte de baixo da tela (usa o <dialog> nativo, que já
 * cuida do foco, do fundo escuro e da tecla Esc). Renderize só quando
 * estiver aberta: ela abre sozinha ao montar. Para fechar, o componente
 * pai deixa de renderizá-la (a tecla Esc chama onClose).
 */
export function Sheet({ title, description, hero, onClose, children }: SheetProps) {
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
      // Altura máxima + rolagem: com ilustração, campos e o teclado aberto, a
      // folha não pode passar da tela em celulares menores.
      className="mx-auto mt-auto mb-0 max-h-[90dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-3xl border-2 border-b-0 border-stroke bg-surface-container-lowest p-0 backdrop:bg-on-surface/40"
    >
      <div className="flex flex-col gap-4 p-5 pb-safe">
        {hero && <div className="flex justify-center">{hero}</div>}
        <div className={cn('flex flex-col gap-1', Boolean(hero) && 'items-center text-center')}>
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
