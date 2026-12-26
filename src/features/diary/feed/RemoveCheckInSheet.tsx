import { Button, ErrorMessage, Sheet } from '@/components/ui'
import { getErrorMessage } from '@/lib/errors'
import type { FeedItem } from '@/types/domain'

type RemoveCheckInSheetProps = {
  item: FeedItem
  partnerName: string | null
  /** Só no Duelo no Casal: a remoção também muda a Meta Cooperativa. */
  hasCoopGoal: boolean
  /** Nome do outro desafio, se este check-in vale lá também. */
  otherChallengeName: string | null
  isPending: boolean
  error: unknown
  onConfirm: (fromBoth: boolean) => void
  onCancel: () => void
}

/** Confirmação de "Remover check-in": a ação é permanente e recalcula tudo. */
export function RemoveCheckInSheet({
  item,
  partnerName,
  hasCoopGoal,
  otherChallengeName,
  isPending,
  error,
  onConfirm,
  onCancel,
}: RemoveCheckInSheetProps) {
  const activityName = item.modality_name ?? item.activity?.name ?? 'Atividade'
  // Treino em Casal: o do parceiro continua, só o bônus do casal sai.
  const togetherNote =
    item.trained_together && partnerName
      ? ` O treino continua valendo para ${partnerName}, mas o bônus de Treino em Casal sai.`
      : ''

  return (
    <Sheet
      title="Remover check-in?"
      description={`“${activityName}” será apagado para sempre. Pontos,${hasCoopGoal ? ' Meta Cooperativa,' : ''} sequência e conquistas serão atualizados automaticamente.${togetherNote}`}
      // Durante a remoção, Esc e o fundo não fecham (o resultado ainda não chegou).
      onClose={isPending ? () => undefined : onCancel}
    >
      <div className="flex flex-col gap-2">
        <ErrorMessage message={error ? getErrorMessage(error) : null} />
        {otherChallengeName ? (
          <>
            <p className="pb-1 text-body-md text-on-surface">
              Ele também vale em <strong>{otherChallengeName}</strong>. Remover de lá também?
            </p>
            <Button variant="danger" fullWidth isLoading={isPending} onClick={() => onConfirm(true)}>
              Remover dos dois
            </Button>
            <Button variant="danger-outline" fullWidth disabled={isPending} onClick={() => onConfirm(false)}>
              Só deste desafio
            </Button>
          </>
        ) : (
          <Button variant="danger" fullWidth isLoading={isPending} onClick={() => onConfirm(false)}>
            Sim, remover
          </Button>
        )}
        <Button variant="tonal" fullWidth disabled={isPending} onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </Sheet>
  )
}
