import { isInAppBrowser } from '@/lib/device'
import type { InstallState } from '@/lib/pwaInstall'

/**
 * O que o slide de instalação mostra:
 *  - in-app: navegador de dentro do WhatsApp/Instagram (não instala) → abrir no Safari/Chrome;
 *  - prompt: Chrome/Android com o evento guardado → botão "Instalar DuoFit";
 *  - installed: acabou de instalar por esta aba → confirmação;
 *  - ios: Safari do iPhone/iPad → passo a passo do Compartilhar;
 *  - fallback: outros navegadores, ou o diálogo já foi recusado → instrução pelo menu.
 */
export type InstallScenario = 'in-app' | 'prompt' | 'installed' | 'ios' | 'fallback'

export function getInstallScenario(state: InstallState): InstallScenario {
  if (state === 'just-installed') return 'installed'
  if (isInAppBrowser()) return 'in-app'
  if (state === 'available') return 'prompt'
  if (state === 'ios') return 'ios'
  return 'fallback'
}

/** Título e texto do slide de instalação em cada cenário. */
type InstallCopy = { title: string; text: string }

const COPY: Record<InstallScenario, InstallCopy> = {
  'in-app': {
    title: 'Abra no navegador para instalar',
    text: 'Você abriu pelo link de outro aplicativo, e por aqui não dá para instalar.',
  },
  prompt: {
    title: 'Instale o DuoFit no seu celular',
    text: 'Abre mais rápido, em tela cheia e funciona melhor mesmo com sinal fraco na academia.',
  },
  installed: { title: 'DuoFit instalado!', text: 'Agora é só abrir pelo ícone na tela inicial.' },
  ios: {
    title: 'Adicione o DuoFit à Tela de Início',
    text: 'Abre mais rápido, em tela cheia, como um app.',
  },
  fallback: {
    title: 'Instale o DuoFit no seu celular',
    text: 'Abre mais rápido, em tela cheia e funciona melhor mesmo com sinal fraco na academia.',
  },
}

export function installCopy(scenario: InstallScenario): InstallCopy {
  return COPY[scenario]
}
