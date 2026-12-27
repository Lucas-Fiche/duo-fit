import { Pencil } from 'lucide-react'
import { TextField } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import { MAX_COOP_GOAL } from '@/lib/coopGoal'
import { InlineForm, InlineFormButton } from './InlineForm'
import { coopGoalInputError } from './draftValidation'
import { getDraftCoopGoal, parseGoalInput, type ChallengeDraft } from './useChallengeDraft'

type Props = {
  draft: ChallengeDraft
  onChange: (patch: Partial<ChallengeDraft>) => void
  /** Erro da tentativa de criar com uma meta digitada e não adicionada. */
  error?: string
}

/**
 * Botão "Personalizar meta de pontos", no mesmo padrão da "Nova recompensa":
 * a meta digitada só passa a valer (e ganha um card) ao tocar em "Adicionar".
 */
export function CustomGoalForm({ draft, onChange, error }: Props) {
  const text = draft.goalInput
  if (text === null) {
    return (
      // Começa do valor que está valendo agora, para o casal só ajustar.
      <InlineFormButton tone="cooperative" onClick={() => onChange({ goalInput: String(getDraftCoopGoal(draft)) })}>
        <Pencil className="size-4" aria-hidden /> Personalizar meta de pontos
      </InlineFormButton>
    )
  }

  const inputError = coopGoalInputError(text)

  return (
    <InlineForm
      label="Personalizar meta de pontos"
      tone="cooperative"
      canSubmit={text.trim() !== '' && !inputError}
      onSubmit={() => onChange({ coopGoalMode: 'custom', customCoopGoal: parseGoalInput(text), goalInput: null })}
      onCancel={() => onChange({ goalInput: null })}
    >
      <TextField
        id="coop-goal"
        label="Meta de pontos"
        type="number"
        inputMode="numeric"
        value={text}
        onChange={(e) => onChange({ goalInput: e.target.value })}
        error={inputError ?? error}
        hint={`De 1 a ${formatNumber(MAX_COOP_GOAL)} pontos.`}
      />
    </InlineForm>
  )
}
