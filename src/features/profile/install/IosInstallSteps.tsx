import { Share, SquarePlus } from 'lucide-react'
import { getIosBrowser } from '@/lib/device'
import { InstallSteps, StepIcon } from './InstallSteps'

/**
 * iPhone/iPad: o Safari não instala com 1 toque, então mostramos o passo a
 * passo do botão Compartilhar. Chrome/Firefox no iPhone também instalam
 * assim (iOS 16.4+), mas o ícone fica na barra do próprio navegador. O
 * navegador de dentro do Instagram/Facebook não instala.
 */
export function IosInstallSteps() {
  const browser = getIosBrowser()

  if (browser === 'in-app') {
    return (
      <p className="rounded-md border-2 border-coral-line bg-surface-container-lowest p-3 text-body-sm text-on-surface">
        Abra esta página no <strong>Safari</strong> para instalar: toque no menu <strong>•••</strong> e escolha “Abrir no
        navegador”.
      </p>
    )
  }

  const where = browser === 'safari' ? 'na barra do Safari' : 'na barra do navegador'

  return (
    <InstallSteps
      steps={[
        <>
          Toque no ícone de <strong>Compartilhar</strong>{' '}
          <StepIcon>
            <Share className="size-4" aria-hidden />
          </StepIcon>{' '}
          (quadrado com seta para cima) {where}.
        </>,
        <>
          Role e toque em{' '}
          <StepIcon>
            <SquarePlus className="size-4" aria-hidden />
          </StepIcon>{' '}
          <strong>“Adicionar à Tela de Início”</strong>.
        </>,
        <>
          Confirme tocando em <strong>“Adicionar”</strong>.
        </>,
      ]}
    />
  )
}
