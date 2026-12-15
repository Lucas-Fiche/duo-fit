import { useState, type FormEvent } from 'react'
import { Mascot } from '@/components/brand/Mascot'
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
      hero={<Mascot pose="cancel" className="w-36" />}
      title="Tem certeza que deseja cancelar o desafio?"
      description="Vocês perderão o progresso atual, mas podem começar um novo quando quiserem!"
      onClose={onClose}
      variant="center"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <p className="rounded-md border-2 border-error-line bg-error-container px-3 py-2.5 text-center text-body-sm text-on-error-container">
          {`"${challenge.name}" termina agora para os dois, sem vencedor e sem prêmios. Não dá para desfazer.`}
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
            Sim, cancelar
          </Button>
        </div>
      </form>
    </Sheet>
  )
}
