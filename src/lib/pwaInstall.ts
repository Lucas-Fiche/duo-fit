import { isIos, isStandalone } from './device'

/**
 * Instalação do PWA ("Adicionar à tela inicial").
 *
 * O Chrome (Android e computador) dispara o evento `beforeinstallprompt`
 * uma única vez, logo que a página carrega. Por isso este módulo é
 * importado no main.tsx: guardamos o evento aqui, antes de a pessoa abrir
 * o Perfil, e o card usa quando ela tocar em "Instalar DuoFit agora".
 * O Safari (iPhone/iPad) não tem esse evento: lá a instalação é manual,
 * pelo botão Compartilhar.
 */

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

/**
 *  - standalone: o app já foi aberto pelo ícone (nada a instalar);
 *  - just-installed: acabou de instalar por esta aba do navegador;
 *  - available: dá para instalar com 1 toque (temos o evento guardado);
 *  - ios: iPhone/iPad, instalação manual;
 *  - unsupported: outros navegadores (ou o evento já foi usado/recusado).
 */
export type InstallState = 'standalone' | 'just-installed' | 'available' | 'ios' | 'unsupported'

let deferredPrompt: BeforeInstallPromptEvent | null = null
let installedNow = false
// true enquanto o diálogo do navegador está aberto: o botão continua na tela.
let prompting = false
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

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
  if (isStandalone()) return 'standalone'
  if (installedNow) return 'just-installed'
  if (deferredPrompt || prompting) return 'available'
  if (isIos()) return 'ios'
  return 'unsupported'
}

export function subscribeInstallState(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/**
 * Abre o diálogo de instalação do navegador e espera a resposta.
 * O mesmo evento só pode ser usado uma vez: depois dele o prompt é limpo.
 * Se a pessoa recusar, o card cai na instrução genérica (instalar pelo menu).
 */
export async function promptInstall(): Promise<void> {
  if (!deferredPrompt) return
  const prompt = deferredPrompt
  deferredPrompt = null
  prompting = true
  try {
    await prompt.prompt()
    const { outcome } = await prompt.userChoice
    // Alguns navegadores demoram a disparar o "appinstalled"; o "aceito" já basta.
    if (outcome === 'accepted') installedNow = true
  } finally {
    prompting = false
    notify()
  }
}
