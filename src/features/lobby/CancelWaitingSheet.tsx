import { Mascot } from '@/components/brand/Mascot'
import { Button, ErrorMessage, Sheet } from '@/components/ui'
import { useCancelChallenge } from '@/hooks/useChallenges'
import { getErrorMessage } from '@/lib/errors'

type Props = {
  challengeId: string
  challengeName: string
  onClose: () => void
}

/**
 * Confirmação de cancelar na sala de espera. Usa a folha do app em vez do
 * window.confirm, que alguns navegadores (WebViews e apps instalados)
 * bloqueiam em silêncio: era por isso que o botão "não fazia nada".
 */
export function CancelWaitingSheet({ challengeId, challengeName, onClose }: Props) {
  const cancel = useCancelChallenge()

  return (
    <Sheet
      hero={<Mascot pose="cancel" className="w-36" />}
      title="Tem certeza que deseja cancelar o desafio?"
      description={`O código de convite de "${challengeName}" vai parar de funcionar, mas vocês podem começar um novo quando quiserem!`}
      onClose={onClose}
    >
      <ErrorMessage message={cancel.error ? getErrorMessage(cancel.error) : null} />
      {/* Ficar é a ação em destaque; cancelar fica em branco com texto vermelho. */}
      <div className="flex flex-col gap-2">
        <Button fullWidth disabled={cancel.isPending} onClick={onClose}>
          Não, continuar firme
        </Button>
        <Button
          variant="danger-outline"
          fullWidth
          isLoading={cancel.isPending}
          onClick={() => cancel.mutate(challengeId)}
        >
          Sim, cancelar
        </Button>
      </div>
    </Sheet>
  )
}
