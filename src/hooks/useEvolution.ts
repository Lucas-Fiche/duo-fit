import { type QueryClient, queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { waterGoalFromLogs } from '@/constants/water'
import { useChallenge } from '@/contexts/ChallengeContext'
import { queryKeys } from '@/lib/queryKeys'
import { getChallengeStats, getWeeklyConsistency } from '@/services/stats.service'
import { getWaterLogs } from '@/services/water.service'
import { getMyWeightLogs, saveWeeklyWeight } from '@/services/weight.service'
import type { ChallengeDetails } from '@/types/domain'

// Consultas da aba Evolução. Ficam como "opções" para serem usadas tanto
// pelos hooks quanto pelo pré-carregamento (usePrefetchEvolution).
export const weightLogsQuery = (challengeId: string, userId: string) =>
  queryOptions({
    queryKey: queryKeys.weightLogs(challengeId, userId),
    queryFn: () => getMyWeightLogs(challengeId, userId),
  })

const challengeStatsQuery = (challengeId: string) =>
  queryOptions({ queryKey: queryKeys.challengeStats(challengeId), queryFn: () => getChallengeStats(challengeId) })

const weeklyConsistencyQuery = (challengeId: string) =>
  queryOptions({ queryKey: queryKeys.weeklyConsistency(challengeId), queryFn: () => getWeeklyConsistency(challengeId) })

const waterLogsQuery = (challengeId: string) =>
  queryOptions({ queryKey: queryKeys.waterLogs(challengeId), queryFn: () => getWaterLogs(challengeId) })

const hasWaterActivity = (challenge: ChallengeDetails) => challenge.activities.some((activity) => activity.is_water)

/** O desafio tem Meta de Água? Só aí a Evolução mostra Hidratação. */
export function useHasWaterActivity() {
  return hasWaterActivity(useChallenge().challenge)
}

/** Check-ins de água do casal (só busca se o desafio tiver Meta de Água). */
export function useWaterLogs() {
  const { challenge } = useChallenge()
  return useQuery({ ...waterLogsQuery(challenge.id), enabled: useHasWaterActivity() })
}

/** Minhas pesagens (só busca se o desafio tiver pesagem semanal). */
export function useMyWeightLogs() {
  const { challenge, me } = useChallenge()
  return useQuery({ ...weightLogsQuery(challenge.id, me.user_id), enabled: challenge.weekly_weight_enabled })
}

/**
 * Minha meta de água de hoje: pela última pesagem do desafio (peso × 35 ml).
 * Sem pesagem (ou desafio sem pesagem semanal), 2 L. Mesma regra do banco.
 */
export function useMyWaterGoal() {
  const { challenge } = useChallenge()
  const weightLogs = useMyWeightLogs()
  const lastLog = challenge.weekly_weight_enabled ? (weightLogs.data?.at(-1) ?? null) : null
  return {
    goalMl: waterGoalFromLogs(challenge.weekly_weight_enabled ? weightLogs.data : undefined),
    /** Pesagem que definiu a meta (null = meta padrão). */
    lastLog,
    isLoading: challenge.weekly_weight_enabled && weightLogs.isLoading,
  }
}

/**
 * Salva o peso da semana. Com dois desafios, o banco leva o mesmo valor para o
 * outro (se já começou e tem pesagem semanal); `alsoInOther` diz se isso vale agora.
 */
export function useSaveWeight() {
  const { challenge, me, other } = useChallenge()
  const alsoInOther = other?.challenge.status === 'active' && other.challenge.weekly_weight_enabled
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: ({ weightKg, existingLogId }: { weightKg: number; existingLogId: string | null }) =>
      saveWeeklyWeight({ challengeId: challenge.id, userId: me.user_id, weightKg, existingLogId }),
    onSuccess: () => {
      // A pesagem conta para a conquista Disciplina na Balança.
      void queryClient.invalidateQueries({ queryKey: queryKeys.achievements(challenge.id) })
      if (other) {
        void queryClient.invalidateQueries({ queryKey: queryKeys.achievements(other.challenge.id) })
        void queryClient.invalidateQueries({ queryKey: queryKeys.weightLogs(other.challenge.id, me.user_id) })
      }
      return queryClient.invalidateQueries({ queryKey: queryKeys.weightLogs(challenge.id, me.user_id) })
    },
  })
  return { ...mutation, alsoInOther }
}

export function useChallengeStats() {
  const { challenge } = useChallenge()
  return useQuery(challengeStatsQuery(challenge.id))
}

export function useWeeklyConsistency() {
  const { challenge } = useChallenge()
  return useQuery(weeklyConsistencyQuery(challenge.id))
}

/**
 * Começa a buscar os dados da aba Evolução. Dados ainda "frescos" no cache
 * (5 min) não são buscados de novo.
 */
export function prefetchEvolutionData(queryClient: QueryClient, challenge: ChallengeDetails, myUserId: string) {
  if (challenge.weekly_weight_enabled) void queryClient.prefetchQuery(weightLogsQuery(challenge.id, myUserId))
  void queryClient.prefetchQuery(weeklyConsistencyQuery(challenge.id))
  void queryClient.prefetchQuery(challengeStatsQuery(challenge.id))
  if (hasWaterActivity(challenge)) {
    void queryClient.prefetchQuery(waterLogsQuery(challenge.id))
  }
}

/** Devolve uma função que busca os dados da Evolução (chamada quando o dedo encosta na aba). */
export function usePrefetchEvolution() {
  const { challenge, me } = useChallenge()
  const queryClient = useQueryClient()
  return () => prefetchEvolutionData(queryClient, challenge, me.user_id)
}
