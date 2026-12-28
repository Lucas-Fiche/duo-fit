import { useState, type FormEvent } from 'react'
import { Mascot } from '@/components/brand/Mascot'
import { Button, ErrorMessage, Sheet, TextField } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useCancelActiveChallenge, useRequestDuelCancel } from '@/hooks/useChallenges'
import { getErrorMessage } from '@/lib/errors'
import { showToast } from '@/lib/toast'
import { CANCEL_PHRASE, matchesCancelPhrase } from './cancelConfirmation'

/**
 * Confirmação do cancelamento: o botão final só libera depois que a pessoa
 * digita "cancelar desafio". Ao cancelar, os guards levam ao Lobby. No Duelo
 * entre Casais, o primeiro casal só registra o pedido; o segundo cancela.
 */
export function CancelChallengeSheet({ onClose }: { onClose: () => void }) {
  const { challenge, duel } = useChallenge()
  const isRequest = duel !== null && !duel.rivalTeam?.cancelRequested
  const cancelNow = useCancelActiveChallenge()
  const request = useRequestDuelCancel()
  const cancel = isRequest ? request : cancelNow
  const [typed, setTyped] = useState('')
  const confirmed = matchesCancelPhrase(typed)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!confirmed) return
    const input = { challengeId: challenge.id, confirmation: typed }
    if (!isRequest) return cancelNow.mutate(input)
    request.mutate(input, {
      onSuccess: () => {
        showToast('Pedido enviado ao outro casal')
        onClose()
      },
    })
  }

  return (
    <Sheet
      hero={<Mascot pose="cancel" className="w-36" />}
      title={isRequest ? 'Pedir para cancelar o desafio?' : 'Tem certeza que deseja cancelar o desafio?'}
      description="Vocês perderão o progresso atual, mas podem começar um novo quando quiserem!"
      onClose={onClose}
      variant="center"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <p className="rounded-md border-2 border-error-line bg-error-container px-3 py-2.5 text-center text-body-sm text-on-error-container">
          {isRequest
            ? `"${challenge.name}" termina, sem vencedor e sem prêmios, quando o outro casal também concordar.`
            : `"${challenge.name}" termina agora para ${duel ? 'os dois casais' : 'os dois'}, sem vencedor e sem prêmios. Não dá para desfazer.`}
        </p>
        <TextField
          label={`Para confirmar, digite “${CANCEL_PHRASE}”`}
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          placeholder={CANCEL_PHRASE}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="done"
        />
        <ErrorMessage message={cancel.error ? getErrorMessage(cancel.error) : null} />
        {/* Ficar é a ação em destaque; cancelar só libera depois da frase digitada. */}
        <div className="flex flex-col gap-2">
          <Button type="button" fullWidth disabled={cancel.isPending} onClick={onClose}>
            Não, continuar firme
          </Button>
          <Button type="submit" variant="danger-outline" fullWidth disabled={!confirmed} isLoading={cancel.isPending}>
            {isRequest ? 'Sim, pedir' : 'Sim, cancelar'}
          </Button>
        </div>
      </form>
    </Sheet>
  )
}
