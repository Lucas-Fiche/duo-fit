import { Mascot } from '@/components/brand/Mascot'
import { Button, ErrorMessage, Sheet } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useCancelChallenge, useLeaveChallenge } from '@/hooks/useChallenges'
import { getErrorMessage } from '@/lib/errors'

/**
 * Confirmação para deixar a sala de espera: quem criou cancela o desafio para
 * todos; quem entrou por convite só libera o próprio lugar. Usa a folha do app
 * em vez do window.confirm, que alguns navegadores (WebViews e apps
 * instalados) bloqueiam em silêncio.
 */
export function ExitWaitingSheet({ onClose }: { onClose: () => void }) {
  const { challenge, me } = useChallenge()
  const isCreator = challenge.created_by === me.user_id
  const cancel = useCancelChallenge()
  const leave = useLeaveChallenge()
  const action = isCreator ? cancel : leave

  return (
    <Sheet
      hero={<Mascot pose="cancel" className="w-36" />}
      title={isCreator ? 'Tem certeza que deseja cancelar o desafio?' : 'Sair do desafio?'}
      description={
        isCreator
          ? `O convite de "${challenge.name}" vai parar de funcionar, mas vocês podem começar um novo quando quiserem!`
          : `Seu lugar em "${challenge.name}" volta a ficar livre. Para entrar de novo, use o convite outra vez.`
      }
      onClose={onClose}
    >
      <ErrorMessage message={action.error ? getErrorMessage(action.error) : null} />
      {/* Ficar é a ação em destaque; sair fica em branco com texto vermelho. */}
      <div className="flex flex-col gap-2">
        <Button fullWidth disabled={action.isPending} onClick={onClose}>
          Não, continuar firme
        </Button>
        <Button
          variant="danger-outline"
          fullWidth
          isLoading={action.isPending}
          onClick={() => action.mutate(challenge.id)}
        >
          {isCreator ? 'Sim, cancelar' : 'Sim, sair'}
        </Button>
      </div>
    </Sheet>
  )
}
