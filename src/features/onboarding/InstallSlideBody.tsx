import { CircleCheck, Share, SquarePlus } from 'lucide-react'
import { InstallSteps, StepIcon } from '@/features/profile/install/InstallSteps'
import { isIos } from '@/lib/device'
import type { InstallScenario } from './installScenario'

const NOTE =
  'rounded-2xl border-2 border-coral-line bg-surface-container-lowest p-3 text-left text-body-sm text-on-surface'

/** Miolo do slide de instalação (abaixo do título), conforme o aparelho. */
export function InstallSlideBody({ scenario, showLinkField }: { scenario: InstallScenario; showLinkField: boolean }) {
  if (scenario === 'in-app') {
    return (
      <div className="flex flex-col gap-3">
        <p className={NOTE}>
          Para instalar o DuoFit, toque no menu <strong>(•••)</strong> e escolha{' '}
          <strong>{isIos() ? 'Abrir no Safari' : 'Abrir no Chrome'}</strong>. Ou copie o link e cole no navegador.
        </p>
        {showLinkField && (
          <input
            readOnly
            aria-label="Link do DuoFit"
            value={window.location.href}
            onFocus={(event) => event.currentTarget.select()}
            className="h-11 w-full rounded-md border-2 border-stroke bg-surface-container-low px-3 text-body-sm text-on-surface"
          />
        )}
      </div>
    )
  }

  if (scenario === 'installed') {
    return (
      <p className="flex items-center justify-center gap-2 font-display text-title-md text-success">
        <CircleCheck className="size-5" aria-hidden /> Pronto para usar
      </p>
    )
  }

  if (scenario === 'ios') {
    return (
      <div className="flex flex-col gap-2 text-left">
        <InstallSteps
          steps={[
            <>
              Toque em{' '}
              <StepIcon>
                <Share className="size-4" aria-hidden />
              </StepIcon>{' '}
              <strong>Compartilhar</strong>
            </>,
            <>
              Escolha{' '}
              <StepIcon>
                <SquarePlus className="size-4" aria-hidden />
              </StepIcon>{' '}
              <strong>“Adicionar à Tela de Início”</strong>
            </>,
            <>
              Confirme tocando em <strong>“Adicionar”</strong>
            </>,
          ]}
        />
        <p className="text-center text-body-sm text-on-surface-variant">
          Depois, abra o DuoFit pelo ícone na tela inicial.
        </p>
      </div>
    )
  }

  if (scenario === 'fallback') {
    return (
      <p className={NOTE}>
        Abra o menu do navegador e procure <strong>“Instalar app”</strong> ou{' '}
        <strong>“Adicionar à Tela de Início”</strong>.
      </p>
    )
  }

  return null // prompt: o botão "Instalar DuoFit" fica na base
}
