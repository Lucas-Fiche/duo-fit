import { queryOptions, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { ReactionEmoji } from '@/constants/reactions'
import { DEFAULT_WATER_GOAL_ML, waterGoalFromWeight } from '@/constants/water'
import { useChallenge } from '@/contexts/ChallengeContext'
import { queryKeys } from '@/lib/queryKeys'
import { FEED_PAGE_SIZE, getFeedPage } from '@/services/feed.service'
import { addReaction, removeReaction } from '@/services/reactions.service'
import { getChallengeStats, getWeeklyConsistency } from '@/services/stats.service'
import { getWaterLogs } from '@/services/water.service'
import { getMyWeightLogs, saveWeeklyWeight } from '@/services/weight.service'
import type { FeedFilter } from '@/types/domain'

/**
 * Feed com "carregar mais": cada página traz FEED_PAGE_SIZE itens.
 * Se a última página veio cheia, provavelmente há mais.
 */
export function useFeed(filter: FeedFilter) {
  const { challenge, me, partner } = useChallenge()
  return useInfiniteQuery({
    queryKey: queryKeys.feed(challenge.id, filter),
    queryFn: ({ pageParam }) =>
      getFeedPage({
        challengeId: challenge.id,
        filter,
        myUserId: me.user_id,
        partnerUserId: partner?.user_id ?? null,
        offset: pageParam,
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === FEED_PAGE_SIZE ? allPages.length * FEED_PAGE_SIZE : undefined,
  })
}

/** Liga/desliga uma reação minha num check-in do parceiro. */
export function useToggleReaction() {
  const { challenge, me } = useChallenge()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ checkInId, emoji, active }: { checkInId: string; emoji: ReactionEmoji; active: boolean }) =>
      active
        ? removeReaction({ checkInId, userId: me.user_id, emoji })
        : addReaction({ checkInId, userId: me.user_id, emoji }),
    // Recarrega só o Feed (placar e meta não mudam com reações).
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.feedAll(challenge.id) }),
  })
}

// Consultas da aba Evolução. Ficam como "opções" para serem usadas tanto
// pelos hooks quanto pelo pré-carregamento (usePrefetchEvolution).
const weightLogsQuery = (challengeId: string, userId: string) =>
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

/** O desafio tem atividade de água (ícone de gota)? Só aí a Evolução mostra Hidratação. */
export function useHasWaterActivity() {
  const { challenge } = useChallenge()
  return challenge.activities.some((activity) => activity.is_water)
}

/** Check-ins de água do casal (só busca se o desafio tiver Meta de Água). */
export function useWaterLogs() {
  const { challenge } = useChallenge()
  return useQuery({ ...waterLogsQuery(challenge.id), enabled: useHasWaterActivity() })
}

export function useMyWeightLogs() {
  const { challenge, me } = useChallenge()
  return useQuery(weightLogsQuery(challenge.id, me.user_id))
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
    goalMl: lastLog ? waterGoalFromWeight(lastLog.weight_kg) : DEFAULT_WATER_GOAL_ML,
    /** Pesagem que definiu a meta (null = meta padrão). */
    lastLog,
    isLoading: challenge.weekly_weight_enabled && weightLogs.isLoading,
  }
}

export function useSaveWeight() {
  const { challenge, me } = useChallenge()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ weightKg, existingLogId }: { weightKg: number; existingLogId: string | null }) =>
      saveWeeklyWeight({ challengeId: challenge.id, userId: me.user_id, weightKg, existingLogId }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.weightLogs(challenge.id, me.user_id) }),
  })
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
 * Devolve uma função que já começa a buscar os dados da aba Evolução.
 * É chamada quando o dedo encosta na aba, antes do toque terminar.
 * Dados buscados há menos de 30s não são buscados de novo.
 */
export function usePrefetchEvolution() {
  const { challenge, me } = useChallenge()
  const queryClient = useQueryClient()
  return () => {
    if (challenge.weekly_weight_enabled) void queryClient.prefetchQuery(weightLogsQuery(challenge.id, me.user_id))
    void queryClient.prefetchQuery(weeklyConsistencyQuery(challenge.id))
    void queryClient.prefetchQuery(challengeStatsQuery(challenge.id))
    if (challenge.activities.some((activity) => activity.is_water)) {
      void queryClient.prefetchQuery(waterLogsQuery(challenge.id))
    }
  }
}
