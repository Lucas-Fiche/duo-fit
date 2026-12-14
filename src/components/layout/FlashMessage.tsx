import { CircleCheck, Info, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { cn } from '@/lib/cn'

/**
 * Estado de navegação usado para exibir uma mensagem uma única vez.
 * `success` (padrão): "Check-in publicado!". `info`: explica um
 * redirecionamento ("Você já está num desafio em andamento...").
 */
export type FlashState = { flash?: string; tone?: 'success' | 'info' }

/** Mostra a mensagem enviada pela tela anterior via navigate(..., { state: { flash } }). */
export function FlashMessage() {
  const location = useLocation()
  const navigate = useNavigate()
  const state = location.state as FlashState | null

  // Copia a mensagem para cá (ajuste de estado durante a renderização) e, em
  // seguida, apaga o state do histórico: o navegador guarda esse state ao
  // recarregar, e a mensagem voltaria a cada atualização da página.
  const [shown, setShown] = useState<(FlashState & { key: string }) | null>(null)
  if (state?.flash && shown?.key !== location.key) setShown({ ...state, key: location.key })

  const hasFlashInHistory = Boolean(state?.flash)
  useEffect(() => {
    if (hasFlashInHistory) void navigate(location.pathname + location.search, { replace: true, state: null })
  }, [hasFlashInHistory, location.pathname, location.search, navigate])

  if (!shown?.flash) return null

  const isInfo = shown.tone === 'info'
  const Icon = isInfo ? Info : CircleCheck
  const dismiss = () => setShown(null)

  return (
    <div
      role="status"
      className={cn(
        'flex items-center gap-3 rounded-2xl border-2 p-3',
        isInfo
          ? 'border-teal-line bg-secondary-soft text-on-surface'
          : 'border-success-line bg-success-container text-on-success-container',
      )}
    >
      <Icon className={cn('size-5 shrink-0', isInfo ? 'text-secondary' : 'text-success')} aria-hidden />
      <span className="flex-1 font-display text-label-lg font-extrabold">{shown.flash}</span>
      <button type="button" aria-label="Fechar" onClick={dismiss} className="inline-flex size-8 items-center justify-center rounded-full">
        <X className="size-4" />
      </button>
    </div>
  )
}
