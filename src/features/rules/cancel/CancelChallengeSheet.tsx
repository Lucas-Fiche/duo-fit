import { useState, type FormEvent } from 'react'
import { Button, ErrorMessage, Sheet, TextField } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useCancelActiveChallenge } from '@/hooks/useChallenges'
import { getErrorMessage } from '@/lib/errors'
import { CANCEL_PHRASE, matchesCancelPhrase } from './cancelConfirmation'

/**
 * Confirmação do cancelamento: o botão final só libera depois que a pessoa
 * digita "cancelar desafio". Ao cancelar, os guards levam ao Lobby.
 */
export function CancelChallengeSheet({ onClose }: { onClose: () => void }) {
  const { challenge } = useChallenge()
  const cancel = useCancelActiveChallenge()
  const [typed, setTyped] = useState('')
  const confirmed = matchesCancelPhrase(typed)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!confirmed) return
    cancel.mutate({ challengeId: challenge.id, confirmation: typed })
  }

  return (
    <Sheet
      title="Cancelar desafio?"
      description={`"${challenge.name}" termina agora para vocês dois, sem vencedor e sem prêmios. Não dá para desfazer.`}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
        <div className="flex flex-col gap-2">
          <Button type="submit" variant="danger" fullWidth disabled={!confirmed} isLoading={cancel.isPending}>
            Cancelar desafio definitivamente
          </Button>
          <Button type="button" variant="tonal" fullWidth disabled={cancel.isPending} onClick={onClose}>
            Voltar
          </Button>
        </div>
      </form>
    </Sheet>
  )
}
