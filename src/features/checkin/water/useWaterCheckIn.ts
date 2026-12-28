import { useChallenge } from '@/contexts/ChallengeContext'
import { useChallengeTiming } from '@/hooks/useChallengeToday'
import { useMyWaterGoal } from '@/hooks/useEvolution'
import { useWaterDraft } from './useWaterDraft'

/**
 * Tudo que o Novo Check-in precisa da Meta de Água:
 *  - garrafinhas do dia (salvas no celular até publicar);
 *  - meta pela última pesagem semanal (sem pesagem: 2 L);
 *  - quanto falta para os 100% (só pontua com a meta batida; o banco confere de novo).
 */
export function useWaterCheckIn(isWater: boolean) {
  const { challenge, me } = useChallenge()
  const timing = useChallengeTiming()
  const draft = useWaterDraft(challenge.id, me.user_id, timing.today)
  const goal = useMyWaterGoal()

  return {
    draft,
    goalMl: goal.goalMl,
    isGoalLoading: goal.isLoading,
    /** Desafio com pesagem e nenhum peso registrado: convida a registrar. */
    showCustomizeHint: challenge.weekly_weight_enabled && !goal.isLoading && goal.lastLog === null,
    /** ml que faltam para a meta (0 fora da água ou com a meta batida). */
    missingMl: isWater ? Math.max(0, goal.goalMl - draft.ml) : 0,
  }
}
