import { useEffect, useId, useRef, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

type SheetProps = {
  title: string
  description?: string
  /** Ilustração acima do título (ex.: mascote). Com ela, o cabeçalho fica centralizado. */
  hero?: ReactNode
  onClose: () => void
  children: ReactNode
  /** Rodapé fixo (ex.: botão "Concluir"): fica sempre visível enquanto o conteúdo rola. */
  footer?: ReactNode
  /** Altura fixa (90% da tela): para listas filtradas, a folha não "pula" a cada letra digitada. */
  fullHeight?: boolean
}

/**
 * Folha que sobe da parte de baixo da tela (usa o <dialog> nativo, que já
 * cuida do foco, do fundo escuro e da tecla Esc). Renderize só quando
 * estiver aberta: ela abre sozinha ao montar. Para fechar, o componente
 * pai deixa de renderizá-la (a tecla Esc chama onClose).
 */
export function Sheet({ title, description, hero, onClose, children, footer, fullHeight }: SheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const titleId = useId()

  useEffect(() => {
    dialogRef.current?.showModal()
    // Foco no título, e não no 1º campo: no celular o teclado não sobe sozinho
    // cobrindo a folha, e o leitor de tela anuncia o título.
    titleRef.current?.focus()

    // Trava a rolagem da página de trás enquanto a folha está aberta (no iPhone,
    // arrastar a folha até o fim rolava a tela por baixo).
    const root = document.documentElement
    const previous = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = previous
    }
  }, [])

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby={titleId}
      // Altura máxima: com ilustração, campos e o teclado aberto, a folha não
      // pode passar da tela em celulares menores. Quem rola é o miolo (abaixo),
      // para o rodapé ficar fixo. "open:flex" porque fechado o <dialog> some.
      className={cn(
        'mx-auto mt-auto mb-0 max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border-2 border-b-0 border-stroke bg-surface-container-lowest p-0 backdrop:bg-on-surface/40 open:flex',
        fullHeight && 'h-[90dvh]',
      )}
    >
      <div
        className={cn(
          'flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-5',
          // Sem rodapé, o próprio conteúdo respeita a barra de gestos do iPhone.
          !footer && 'pb-[max(1.25rem,env(safe-area-inset-bottom))]',
        )}
      >
        {hero && <div className="flex justify-center">{hero}</div>}
        <div className={cn('flex flex-col gap-1', Boolean(hero) && 'items-center text-center')}>
          <h2
            ref={titleRef}
            id={titleId}
            tabIndex={-1}
            className="font-display text-headline-md tracking-tight text-on-surface outline-none"
          >
            {title}
          </h2>
          {description && <p className="text-body-sm text-on-surface-variant">{description}</p>}
        </div>
        {children}
      </div>
      {footer && (
        <div className="shrink-0 border-t-2 border-stroke bg-surface-container-lowest px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {footer}
        </div>
      )}
    </dialog>
  )
}
