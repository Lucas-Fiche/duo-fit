import { useSyncExternalStore } from 'react'
import { getInstallState, promptInstall, subscribeInstallState } from '@/lib/pwaInstall'

/** Estado da instalação do app + função para abrir o diálogo do navegador. */
export function useInstallPrompt() {
  const state = useSyncExternalStore(subscribeInstallState, getInstallState)
  return { state, install: promptInstall }
}
