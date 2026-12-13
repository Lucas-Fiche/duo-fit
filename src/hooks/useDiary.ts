import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { ReactionEmoji } from '@/constants/reactions'
import { useChallenge } from '@/contexts/ChallengeContext'
import { queryKeys } from '@/lib/queryKeys'
import { FEED_PAGE_SIZE, getFeedPage } from '@/services/feed.service'
import { addReaction, removeReaction } from '@/services/reactions.service'
import { getChallengeStats, getWeeklyConsistency } from '@/services/stats.service'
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
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['challenge', challenge.id, 'feed'] }),
  })
}

export function useMyWeightLogs() {
  const { challenge, me } = useChallenge()
  return useQuery({
    queryKey: queryKeys.weightLogs(challenge.id, me.user_id),
    queryFn: () => getMyWeightLogs(challenge.id, me.user_id),
  })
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
  return useQuery({ queryKey: queryKeys.challengeStats(challenge.id), queryFn: () => getChallengeStats(challenge.id) })
}

export function useWeeklyConsistency() {
  const { challenge } = useChallenge()
  return useQuery({
    queryKey: queryKeys.weeklyConsistency(challenge.id),
    queryFn: () => getWeeklyConsistency(challenge.id),
  })
}
