import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { useVisualViewport } from '@/hooks/useVisualViewport'
import { cn } from '@/lib/cn'
import { IconButton } from './IconButton'

type SheetProps = {
  title: string
  description?: string
  /** Ilustração acima do título (ex.: mascote). Com ela, o cabeçalho fica centralizado. */
  hero?: ReactNode
  onClose: () => void
  children: ReactNode
  /** Rodapé fixo (ex.: botão "Concluir"): fica sempre visível enquanto o conteúdo rola. */
  footer?: ReactNode
  /** Altura fixa: para listas filtradas, a folha não "pula" a cada letra digitada. */
  fullHeight?: boolean
  /**
   * "sheet" (padrão): folha que sobe de baixo. "center": modal centralizado,
   * preso à área visível da tela e com "X" para fechar. Use "center" sempre
   * que houver campo de texto: com o teclado aberto, a folha de baixo ficava
   * atrás dele (ou "flutuando" no meio da tela, no iPhone).
   */
  variant?: 'sheet' | 'center'
}

/** Fundo escuro com leve desfoque, igual em todos os modais. */
const BACKDROP = 'backdrop:bg-slate-900/50 backdrop:backdrop-blur-[2px]'

/**
 * Modal do app (usa o <dialog> nativo, que já cuida do foco, do fundo escuro
 * e da tecla Esc). Renderize só quando estiver aberto: ele abre sozinho ao
 * montar. Para fechar, o componente pai deixa de renderizá-lo (Esc e o "X"
 * chamam onClose).
 */
export function Sheet({
  title,
  description,
  hero,
  onClose,
  children,
  footer,
  fullHeight,
  variant = 'sheet',
}: SheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const titleId = useId()
  const isCenter = variant === 'center'
  const viewport = useVisualViewport(isCenter)
  // Com o teclado aberto (ou tela muito baixa), o mascote sai para sobrar espaço ao formulário.
  const compact = viewport.keyboardOpen || viewport.height < 460

  useEffect(() => {
    dialogRef.current?.showModal()
    // Foco no título, e não no 1º campo: no celular o teclado não sobe sozinho
    // cobrindo o modal, e o leitor de tela anuncia o título. preventScroll: o
    // foco não pode rolar o miolo e cortar a ilustração do topo.
    titleRef.current?.focus({ preventScroll: true })

    // Trava a rolagem da página de trás enquanto o modal está aberto (no iPhone,
    // arrastar até o fim rolava a tela por baixo).
    const root = document.documentElement
    const previous = [root.style.overflow, document.body.style.overflow]
    root.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    return () => {
      root.style.overflow = previous[0]
      document.body.style.overflow = previous[1]
    }
  }, [])

  const showHero = Boolean(hero) && !(isCenter && compact)

  const header = (
    <div
      className={cn(
        'flex flex-col gap-1',
        Boolean(hero) && 'items-center text-center',
        // Espaço para o "X" não ficar por cima do título.
        isCenter && (hero ? 'px-8' : 'pr-10'),
      )}
    >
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
  )

  const body = (
    <div
      className={cn(
        'flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-5',
        // Sem rodapé, a folha de baixo respeita a barra de gestos do iPhone.
        !footer && !isCenter && 'pb-[max(1.25rem,env(safe-area-inset-bottom))]',
      )}
    >
      {showHero && !isCenter && <div className="flex justify-center">{hero}</div>}
      {header}
      {children}
    </div>
  )

  const footerBlock = footer && (
    <div
      className={cn(
        'shrink-0 border-t-2 border-stroke bg-surface-container-lowest px-5 pt-3',
        isCenter ? 'pb-4' : 'pb-[max(1rem,env(safe-area-inset-bottom))]',
      )}
    >
      {footer}
    </div>
  )

  if (isCenter) {
    return (
      <dialog
        ref={dialogRef}
        onClose={onClose}
        aria-labelledby={titleId}
        // O <dialog> vira uma "moldura" transparente do tamanho da área visível
        // (top/height vêm do visualViewport): o cartão fica centralizado nela e
        // nunca vai para trás do teclado.
        style={{ top: viewport.top, height: viewport.height }}
        className={cn(
          'fixed inset-x-0 bottom-auto m-0 max-h-none w-full max-w-none flex-col items-center justify-center overflow-visible border-0 bg-transparent px-4 open:flex',
          compact ? 'py-3' : 'pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]',
          BACKDROP,
        )}
      >
        {/* Mascote espiando por cima do cartão (fica atrás da borda, como no login). */}
        {showHero && <div className="-mb-7 flex w-full max-w-md shrink-0 justify-center">{hero}</div>}
        <div
          className={cn(
            'relative flex max-h-full min-h-0 w-full max-w-md flex-col overflow-hidden rounded-3xl border-2 border-b-4 border-stroke bg-surface-container-lowest',
            fullHeight && 'h-full',
          )}
        >
          <IconButton label="Fechar" onClick={onClose} className="absolute top-3 right-3 z-10">
            <X className="size-5" aria-hidden />
          </IconButton>
          {body}
          {footerBlock}
        </div>
      </dialog>
    )
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby={titleId}
      // Altura máxima: com ilustração e conteúdo, a folha não pode passar da
      // tela em celulares menores. Quem rola é o miolo, para o rodapé ficar
      // fixo. "open:flex" porque fechado o <dialog> some.
      className={cn(
        'mx-auto mt-auto mb-0 max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border-2 border-b-0 border-stroke bg-surface-container-lowest p-0 open:flex',
        BACKDROP,
        fullHeight && 'h-[90dvh]',
      )}
    >
      {body}
      {footerBlock}
    </dialog>
  )
}
