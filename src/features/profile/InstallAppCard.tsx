import { CircleCheck, Download, Share, Smartphone } from 'lucide-react'
import { Button, Card } from '@/components/ui'
import { useInstallPrompt } from '@/hooks/useInstallPrompt'

/**
 * "Instalar App (PWA)". Cada navegador instala de um jeito:
 *  - Chrome/Android: botão abre o diálogo de instalação;
 *  - iPhone (Safari): só manualmente, então mostramos o passo a passo;
 *  - já instalado: some o botão.
 */
export function InstallAppCard() {
  const { state, install } = useInstallPrompt()

  if (state === 'installed') {
    return (
      <Card className="flex items-center gap-3">
        <CircleCheck className="size-5 shrink-0 text-success" aria-hidden />
        <p className="text-body-md text-on-surface">O DuoFit já está instalado neste aparelho.</p>
      </Card>
    )
  }

  return (
    <Card className="flex flex-col gap-3 border border-primary/15 bg-primary-soft">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary">
          <Smartphone className="size-5" aria-hidden />
        </span>
        <div className="flex flex-col gap-0.5">
          <h2 className="text-title-md text-on-surface">Instalar App (PWA)</h2>
          <p className="text-body-sm text-on-surface-variant">
            Instale na tela inicial para abrir o DuoFit como um app, em tela cheia e com acesso rápido.
          </p>
        </div>
      </div>

      {state === 'available' && (
        <Button fullWidth leftIcon={<Download className="size-4" />} onClick={() => void install()}>
          Instalar na tela inicial
        </Button>
      )}

      {state === 'ios' && (
        <ol className="flex flex-col gap-1 rounded-md bg-surface-container-lowest px-3 py-2 text-body-sm text-on-surface">
          <li className="flex items-center gap-1">
            1. No Safari, toque em <Share className="size-4 text-primary" aria-label="Compartilhar" />
          </li>
          <li>2. Escolha “Adicionar à Tela de Início”</li>
        </ol>
      )}

      {state === 'unsupported' && (
        <p className="rounded-md bg-surface-container-lowest px-3 py-2 text-body-sm text-on-surface">
          Abra o menu do navegador e procure “Instalar app” ou “Adicionar à tela inicial”.
        </p>
      )}
    </Card>
  )
}
