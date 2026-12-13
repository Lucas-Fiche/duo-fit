/**
 * Instalação do PWA ("Adicionar à tela inicial").
 *
 * O Chrome/Android dispara o evento `beforeinstallprompt` uma única vez,
 * logo que a página carrega. Por isso este módulo é importado no main.tsx:
 * guardamos o evento aqui e a tela de Perfil usa quando o usuário tocar
 * em "Instalar". O Safari (iPhone) não tem esse evento: lá a instalação é
 * manual pelo botão Compartilhar.
 */

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export type InstallState = 'installed' | 'available' | 'ios' | 'unsupported'

let deferredPrompt: BeforeInstallPromptEvent | null = null
let installedNow = false
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

function isStandalone(): boolean {
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true
  return iosStandalone || window.matchMedia('(display-mode: standalone)').matches
}

function isIos(): boolean {
  // iPadOS se apresenta como Mac, mas tem tela touch.
  return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault() // impede o banner automático; mostramos nosso botão
  deferredPrompt = event as BeforeInstallPromptEvent
  notify()
})

window.addEventListener('appinstalled', () => {
  deferredPrompt = null
  installedNow = true
  notify()
})

export function getInstallState(): InstallState {
  if (installedNow || isStandalone()) return 'installed'
  if (deferredPrompt) return 'available'
  if (isIos()) return 'ios'
  return 'unsupported'
}

export function subscribeInstallState(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Abre o diálogo de instalação do navegador. */
export async function promptInstall(): Promise<void> {
  if (!deferredPrompt) return
  const prompt = deferredPrompt
  deferredPrompt = null // o mesmo evento só pode ser usado uma vez
  await prompt.prompt()
  await prompt.userChoice
  notify()
}
