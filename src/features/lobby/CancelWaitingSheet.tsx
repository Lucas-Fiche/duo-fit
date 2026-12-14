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
      title="Cancelar este desafio?"
      description={`"${challengeName}" será cancelado e o código de convite deixará de funcionar.`}
      onClose={onClose}
    >
      <ErrorMessage message={cancel.error ? getErrorMessage(cancel.error) : null} />
      <div className="flex flex-col gap-2">
        <Button variant="danger" fullWidth isLoading={cancel.isPending} onClick={() => cancel.mutate(challengeId)}>
          Sim, cancelar desafio
        </Button>
        <Button variant="tonal" fullWidth disabled={cancel.isPending} onClick={onClose}>
          Voltar
        </Button>
      </div>
    </Sheet>
  )
}
