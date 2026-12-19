import { isAndroid } from '@/lib/device'

const NOTE = 'rounded-md border-2 border-coral-line bg-surface-container-lowest p-3 text-body-sm text-on-surface'

/**
 * Instrução pelo menu, para navegadores sem o botão "Instalar" (Firefox,
 * Samsung Internet, Safari do Mac…). Nunca cita o Safari: o passo a passo
 * do iPhone/iPad é outro (IosInstallSteps). O nome da opção muda conforme
 * o aparelho: "tela inicial" no Android, "Instalar app"/"Dock" no computador.
 */
export function MenuInstallHint({ className = NOTE }: { className?: string }) {
  if (isAndroid()) {
    return (
      <p className={className}>
        Abra o menu do navegador (<strong>⋮</strong> ou <strong>☰</strong>) e toque em <strong>“Instalar app”</strong>{' '}
        ou <strong>“Adicionar à tela inicial”</strong>.
      </p>
    )
  }
  return (
    <p className={className}>
      No menu do navegador, procure <strong>“Instalar DuoFit”</strong> ou <strong>“Instalar app”</strong> (no Mac, pode
      aparecer como <strong>“Adicionar ao Dock”</strong>).
    </p>
  )
}
