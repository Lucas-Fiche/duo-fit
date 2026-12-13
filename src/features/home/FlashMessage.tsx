import { CircleCheck, X } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router'

/** Estado de navegação usado para exibir uma mensagem de sucesso uma única vez. */
export type FlashState = { flash?: string }

/**
 * Mostra a mensagem enviada pela tela anterior via navigate(..., { state: { flash } }),
 * ex.: "Check-in publicado! +2 pts".
 */
export function FlashMessage() {
  const location = useLocation()
  const navigate = useNavigate()
  const message = (location.state as FlashState | null)?.flash
  if (!message) return null

  // Limpa o state para a mensagem não voltar ao recarregar a página.
  const dismiss = () => navigate(location.pathname, { replace: true, state: null })

  return (
    <div role="status" className="flex items-center gap-3 rounded-lg bg-success-container p-3 text-on-success-container">
      <CircleCheck className="size-5 shrink-0 text-success" aria-hidden />
      <span className="flex-1 text-label-lg">{message}</span>
      <button type="button" aria-label="Fechar" onClick={dismiss} className="inline-flex size-8 items-center justify-center rounded-full">
        <X className="size-4" />
      </button>
    </div>
  )
}
