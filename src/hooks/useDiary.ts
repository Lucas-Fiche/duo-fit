import {
  type InfiniteData,
  infiniteQueryOptions,
  type QueryClient,
  queryOptions,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import type { ReactionEmoji } from '@/constants/reactions'
import { waterGoalFromLogs } from '@/constants/water'
import { useChallenge } from '@/contexts/ChallengeContext'
import { queryKeys } from '@/lib/queryKeys'
import { FEED_PAGE_SIZE, getFeedPage } from '@/services/feed.service'
import { addReaction, removeReaction } from '@/services/reactions.service'
import { getChallengeStats, getWeeklyConsistency } from '@/services/stats.service'
import { getWaterLogs } from '@/services/water.service'
import { getMyWeightLogs, saveWeeklyWeight } from '@/services/weight.service'
import type { ChallengeDetails, FeedFilter, FeedItem } from '@/types/domain'

/** Formato do cache do Feed (páginas do useInfiniteQuery). */
type FeedData = InfiniteData<FeedItem[], number>

/**
 * Feed com "carregar mais": cada página traz FEED_PAGE_SIZE itens.
 * Se a última página veio cheia, provavelmente há mais.
 */
export function feedQuery(
  params: { challengeId: string; myUserId: string; partnerUserId: string | null },
  filter: FeedFilter,
) {
  return infiniteQueryOptions({
    queryKey: queryKeys.feed(params.challengeId, filter),
    queryFn: ({ pageParam }) => getFeedPage({ ...params, filter, offset: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (lastPage: FeedItem[], allPages: FeedItem[][]) =>
      lastPage.length === FEED_PAGE_SIZE ? allPages.length * FEED_PAGE_SIZE : undefined,
  })
}

export function useFeed(filter: FeedFilter) {
  const { challenge, me, partner } = useChallenge()
  return useInfiniteQuery(
    feedQuery({ challengeId: challenge.id, myUserId: me.user_id, partnerUserId: partner?.user_id ?? null }, filter),
  )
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
    // Otimista: o emoji acende na hora em todas as listas do Feed (reações só
    // mudam o Feed). Se o banco recusar, volta ao que era e recarrega.
    onMutate: async ({ checkInId, emoji, active }) => {
      const feedKey = queryKeys.feedAll(challenge.id)
      await queryClient.cancelQueries({ queryKey: feedKey })
      const previous = queryClient.getQueriesData<FeedData>({ queryKey: feedKey })
      queryClient.setQueriesData<FeedData>(
        { queryKey: feedKey },
        (data) =>
          data && {
            ...data,
            pages: data.pages.map((page) =>
              page.map((item) =>
                item.id !== checkInId
                  ? item
                  : {
                      ...item,
                      reactions: active
                        ? item.reactions.filter((r) => !(r.user_id === me.user_id && r.emoji === emoji))
                        : [
                            ...item.reactions,
                            {
                              check_in_id: checkInId,
                              user_id: me.user_id,
                              emoji,
                              created_at: new Date().toISOString(),
                            },
                          ],
                    },
              ),
            ),
          },
      )
      return { previous }
    },
    onError: (_error, _input, context) => {
      context?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data))
      void queryClient.invalidateQueries({ queryKey: queryKeys.feedAll(challenge.id) })
    },
  })
}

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
      if (other) void queryClient.invalidateQueries({ queryKey: queryKeys.weightLogs(other.challenge.id, me.user_id) })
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
  if (challenge.activities.some((activity) => activity.is_water)) {
    void queryClient.prefetchQuery(waterLogsQuery(challenge.id))
  }
}

/** Devolve uma função que busca os dados da Evolução (chamada quando o dedo encosta na aba). */
export function usePrefetchEvolution() {
  const { challenge, me } = useChallenge()
  const queryClient = useQueryClient()
  return () => prefetchEvolutionData(queryClient, challenge, me.user_id)
}
