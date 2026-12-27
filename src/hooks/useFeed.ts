import {
  type InfiniteData,
  infiniteQueryOptions,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'
import type { ReactionEmoji } from '@/constants/reactions'
import { useChallenge } from '@/contexts/ChallengeContext'
import { queryKeys } from '@/lib/queryKeys'
import { FEED_PAGE_SIZE, getFeedPage } from '@/services/feed.service'
import { addReaction, removeReaction } from '@/services/reactions.service'
import type { FeedFilter, FeedItem } from '@/types/domain'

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
