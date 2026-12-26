import { MoreVertical, Trash2 } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { cn } from '@/lib/cn'

type CheckInMenuProps = {
  onRemove: () => void
  /** Card de Treino em Casal (degradê): ícone branco. */
  onColor?: boolean
}

/**
 * Botão "⋮" dos meus check-ins com o menu "Remover check-in". Fecha ao tocar
 * fora, com Esc, ao rolar a tela ou ao escolher. A remoção em si passa pela
 * confirmação do FeedList.
 */
export function CheckInMenu({ onRemove, onColor = false }: CheckInMenuProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const itemRef = useRef<HTMLButtonElement>(null)
  const menuId = useId()

  useEffect(() => {
    if (!open) return
    itemRef.current?.focus()
    const close = () => setOpen(false)
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      close()
      triggerRef.current?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('scroll', close, { passive: true })
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('scroll', close)
    }
  }, [open])

  return (
    <div ref={rootRef} className="relative -mr-2 shrink-0 self-start">
      <button
        ref={triggerRef}
        type="button"
        aria-label="Mais opções do check-in"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          'flex size-9 items-center justify-center rounded-full transition-colors',
          onColor
            ? 'text-white/80 hover:bg-black/20 hover:text-white'
            : 'text-outline hover:bg-surface-container hover:text-on-surface-variant',
        )}
      >
        <MoreVertical className="size-5" aria-hidden />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="Opções do check-in"
          className="absolute top-full right-0 z-30 mt-1 min-w-[180px] rounded-2xl border-2 border-b-4 border-stroke bg-surface-container-lowest p-1.5 shadow-lg"
        >
          <button
            ref={itemRef}
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false)
              onRemove()
            }}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left whitespace-nowrap font-display text-label-lg font-extrabold text-error hover:bg-error-container"
          >
            <Trash2 className="size-4" aria-hidden />
            Remover check-in
          </button>
        </div>
      )}
    </div>
  )
}
