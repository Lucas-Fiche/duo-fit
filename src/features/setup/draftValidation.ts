import { WORKOUT_CATEGORIES } from '@/constants/activityCatalog'
import { formatNumber } from '@/constants/activities'
import { MAX_COOP_GOAL } from '@/lib/coopGoal'
import { todayIn } from '@/lib/dates'
import { teamNameError } from '@/lib/teamDraft'
import { parseGoalInput, type ChallengeDraft } from './useChallengeDraft'

/**
 * Erro da meta personalizada. `onSubmit: false` é a checagem ao digitar:
 * campo vazio ainda não é erro (a pessoa pode estar apagando para reescrever).
 */
export function coopGoalInputError(text: string, { onSubmit }: { onSubmit: boolean }): string | undefined {
  if (!text.trim()) return onSubmit ? 'Informe a meta de pontos do casal.' : undefined
  const value = parseGoalInput(text)
  if (!(value > 0)) return 'A meta precisa ser maior que 0.'
  if (value > MAX_COOP_GOAL) return `A meta máxima é ${formatNumber(MAX_COOP_GOAL)} pontos.`
  return undefined
}

/**
 * Campos com erro mostrado logo embaixo deles, na ordem da tela; "other"
 * (categorias) vai para o rodapé.
 */
export type DraftField = 'teamName' | 'name' | 'startDate' | 'winnerReward' | 'coopGoal' | 'coopReward' | 'other'

export type DraftError = { field: DraftField; message: string }

/** Problemas da etapa 1: só o nome do casal pode faltar (cor e mascote já vêm marcados). */
export function validateModeStep(draft: ChallengeDraft): DraftError[] {
  const message = draft.mode === 'teams' ? teamNameError(draft.team.name) : undefined
  return message ? [{ field: 'teamName', message }] : []
}

/** Problemas da etapa 2 que impedem criar o desafio, na ordem da tela (vazia = pode criar). */
export function validateDraft(draft: ChallengeDraft): DraftError[] {
  const errors: DraftError[] = []
  const other = (message: string) => errors.push({ field: 'other', message })

  if (!draft.name.trim()) errors.push({ field: 'name', message: 'Dê um nome ao desafio.' })
  if (!draft.startDate || draft.startDate < todayIn()) {
    errors.push({ field: 'startDate', message: 'A data de início não pode estar no passado.' })
  }
  if (!draft.winnerRewardId) {
    errors.push({
      field: 'winnerReward',
      message: draft.mode === 'teams' ? 'Escolha o prêmio do duelo.' : 'Escolha o prêmio do vencedor.',
    })
  }
  if (draft.mode === 'couple' && draft.coopGoalMode === 'custom') {
    const message = coopGoalInputError(draft.customCoopGoalInput, { onSubmit: true })
    if (message) errors.push({ field: 'coopGoal', message })
  }
  if (draft.mode === 'couple' && !draft.coopRewardId) {
    errors.push({ field: 'coopReward', message: 'Escolha o prêmio conjunto.' })
  }
  if (WORKOUT_CATEGORIES.every((category) => !draft.categories[category.key].enabled)) {
    other('Ative ao menos uma categoria de treino.')
  }
  return errors
}

/** Mensagem de erro de um campo, se houver. */
export function fieldError(errors: DraftError[], field: DraftField): string | undefined {
  return errors.find((error) => error.field === field)?.message
}
