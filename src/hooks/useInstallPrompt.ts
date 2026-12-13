import { useState, useSyncExternalStore } from 'react'
import { getInstallState, promptInstall, subscribeInstallState } from '@/lib/pwaInstall'

/** Estado da instalação do app + função para abrir o diálogo do navegador. */
export function useInstallPrompt() {
  const state = useSyncExternalStore(subscribeInstallState, getInstallState)
  // true enquanto o diálogo do navegador está aberto (evita toque duplo).
  const [isPrompting, setIsPrompting] = useState(false)

  async function install() {
    setIsPrompting(true)
    try {
      await promptInstall()
    } finally {
      setIsPrompting(false)
    }
  }

  return { state, install, isPrompting }
}
