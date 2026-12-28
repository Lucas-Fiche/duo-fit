import { CircleCheck } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react'
import { dismissToast, getToast, subscribeToast } from '@/lib/toast'

const TOAST_DURATION_MS = 3000

/**
 * Onde os avisos de showToast() aparecem: no topo, centralizado, abaixo da
 * área segura (notch/Dynamic Island). z-[60] fica acima da navegação, do
 * botão "+" e dos botões flutuantes (z-10/z-20). pointer-events-none: não
 * bloqueia toques no cabeçalho por baixo. O popover põe o aviso na mesma camada
 * dos modais (<dialog>), por cima do que estiver aberto; em navegador antigo,
 * sem popover, ele só não aparece sobre um modal.
 */
export function ToastHost() {
  const toast = useSyncExternalStore(subscribeToast, getToast, getToast)
  const popoverRef = useRef<HTMLDivElement>(null)

  // Reabre a cada aviso: quem abre por último fica por cima (inclusive de um modal aberto depois do anterior).
  useLayoutEffect(() => {
    const popover = popoverRef.current
    if (!toast || !popover?.showPopover) return
    popover.showPopover()
    return () => popover.hidePopover()
  }, [toast])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => dismissToast(toast.id), TOAST_DURATION_MS)
    return () => window.clearTimeout(timer)
  }, [toast])

  return (
    // A região existe sempre (vazia quando não há aviso): leitores de tela anunciam o texto novo.
    <div role="status" aria-live="polite">
      {toast && (
        <div
          ref={popoverRef}
          popover="manual"
          className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+12px)] bottom-auto z-[60] m-0 flex w-full max-w-none justify-center overflow-visible border-0 bg-transparent px-4 py-0"
        >
          <span
            key={toast.id}
            className="toast-in inline-flex max-w-[calc(100vw-32px)] items-center gap-2 rounded-full border-2 border-b-4 border-success-line bg-success-container px-4 py-2 font-display text-label-lg font-extrabold text-on-success-container shadow-[0_6px_16px_-4px_rgb(25_28_29/0.25)]"
          >
            <CircleCheck className="size-4 shrink-0 text-success" aria-hidden />
            <span className="truncate">{toast.text}</span>
          </span>
        </div>
      )}
    </div>
  )
}
