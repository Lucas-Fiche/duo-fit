import { CircleCheck, Download, Smartphone } from 'lucide-react'
import { Button, Card } from '@/components/ui'
import { useInstallPrompt } from '@/hooks/useInstallPrompt'
import { IosInstallSteps } from './IosInstallSteps'

/**
 * "Instalar App (PWA)". Se adapta ao aparelho e ao estado da instalação:
 *  - aberto pelo ícone (já instalado): o card não aparece;
 *  - acabou de instalar: confirmação;
 *  - Chrome (Android/computador): botão que abre o diálogo de instalação;
 *  - iPhone/iPad: passo a passo do Compartilhar;
 *  - outros navegadores: instrução curta pelo menu.
 */
export function InstallAppCard() {
  const { state, install, isPrompting } = useInstallPrompt()

  if (state === 'standalone') return null

  if (state === 'just-installed') {
    return (
      <Card className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-success-container text-success">
          <CircleCheck className="size-5" aria-hidden />
        </span>
        <p className="text-body-md text-on-surface">
          <strong>DuoFit instalado!</strong> Abra pelo ícone na tela inicial.
        </p>
      </Card>
    )
  }

  return (
    <Card tone="coral" className="flex flex-col gap-3">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-coral text-white">
          <Smartphone className="size-5" aria-hidden />
        </span>
        <div className="flex flex-col gap-0.5">
          <h2 className="font-display text-title-md tracking-tight text-on-surface">Instalar App (PWA)</h2>
          <p className="text-body-sm text-on-surface-variant">
            Instale na tela inicial para abrir o DuoFit como um app, em tela cheia e com acesso rápido.
          </p>
        </div>
      </div>

      {state === 'available' && (
        <Button fullWidth isLoading={isPrompting} leftIcon={<Download className="size-5" />} onClick={() => void install()}>
          Instalar DuoFit agora
        </Button>
      )}

      {state === 'ios' && <IosInstallSteps />}

      {state === 'unsupported' && (
        <p className="rounded-md border-2 border-coral-line bg-surface-container-lowest p-3 text-body-sm text-on-surface">
          Abra o menu do navegador e procure “Instalar app” ou “Adicionar à tela inicial”.
        </p>
      )}
    </Card>
  )
}
