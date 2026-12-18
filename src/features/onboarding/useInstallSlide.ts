import { useState } from 'react'
import { useCopyFeedback } from '@/hooks/useCopyFeedback'
import { useInstallPrompt } from '@/hooks/useInstallPrompt'
import { getInstallScenario } from './installScenario'

/**
 * Estado do slide de instalação. O evento do Chrome já foi guardado no
 * carregamento do app (lib/pwaInstall, importado no main.tsx), então o
 * botão "Instalar DuoFit" funciona mesmo com o tutorial baixado depois.
 */
export function useInstallSlide() {
  const { state, install, isPrompting } = useInstallPrompt()
  const scenario = getInstallScenario(state)
  const { copied, copy } = useCopyFeedback(2500)
  // Sem permissão de área de transferência: mostra o link para copiar à mão.
  const [showLinkField, setShowLinkField] = useState(false)

  async function copyLink() {
    const ok = await copy(window.location.href)
    if (!ok) setShowLinkField(true)
  }

  return { scenario, install, isPrompting, copied, copyLink, showLinkField }
}

export type InstallSlideState = ReturnType<typeof useInstallSlide>
