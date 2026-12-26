import { type InfiniteData, useMutation, useQueryClient } from '@tanstack/react-query'
import { useChallenge } from '@/contexts/ChallengeContext'
import { forgetCachedPhoto } from '@/lib/photoCache'
import { queryKeys } from '@/lib/queryKeys'
import {
  activateDayOff,
  createActivityCheckIn,
  deleteCheckIn,
  type ActivityCheckInInput,
} from '@/services/checkins.service'
import { markNudgeSeen, sendNudge } from '@/services/nudges.service'
import type { CheckIn, FeedItem } from '@/types/domain'

/**
 * Depois de publicar: o check-in novo entra na hora no cache de "Hoje" e o
 * resto (placar, meta, Feed, estorno de Day Off…) recarrega em segundo plano.
 * Não esperamos esse recarregamento: a tela fecha assim que o banco confirma.
 */
function useApplyNewCheckIn() {
  const { challenge } = useChallenge()
  const queryClient = useQueryClient()
  return (checkIn: CheckIn) => {
    queryClient.setQueryData<CheckIn[]>(queryKeys.todayCheckIns(challenge.id, checkIn.local_date), (current) =>
      current && !current.some((item) => item.id === checkIn.id) ? [...current, checkIn] : current,
    )
    void queryClient.invalidateQueries({ queryKey: queryKeys.challengeData(challenge.id) })
  }
}

type NewActivityCheckIn = Omit<ActivityCheckInInput, 'challengeId' | 'userId'>

export function useCreateCheckIn() {
  const { challenge, me } = useChallenge()
  const applyNewCheckIn = useApplyNewCheckIn()
  return useMutation({
    mutationFn: (input: NewActivityCheckIn) =>
      createActivityCheckIn({ ...input, challengeId: challenge.id, userId: me.user_id }),
    onSuccess: applyNewCheckIn,
  })
}

/**
 * Remove um check-in meu. Some na hora do Feed; placar, meta, sequência,
 * Status de Hoje, Evolução e conquistas recarregam (tudo fica sob o
 * prefixo ['challenge', id]). A foto também sai do cache do aparelho.
 */
export function useDeleteCheckIn() {
  const { challenge } = useChallenge()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (item: FeedItem) => deleteCheckIn(item.id),
    onSuccess: (_, item) => {
      queryClient.setQueriesData<InfiniteData<FeedItem[]>>({ queryKey: queryKeys.feedAll(challenge.id) }, (data) =>
        data ? { ...data, pages: data.pages.map((page) => page.filter((entry) => entry.id !== item.id)) } : data,
      )
      void queryClient.invalidateQueries({ queryKey: queryKeys.challengeData(challenge.id) })
      if (item.photoUrl) void forgetCachedPhoto(item.photoUrl).catch(() => undefined)
    },
  })
}

export function useActivateDayOff() {
  const { challenge, me } = useChallenge()
  const applyNewCheckIn = useApplyNewCheckIn()
  return useMutation({
    mutationFn: (reason: string) => activateDayOff({ challengeId: challenge.id, userId: me.user_id, reason }),
    onSuccess: applyNewCheckIn,
  })
}

/**
 * Cutucadas não mexem em placar, meta nem Feed: recarrega só a lista de
 * cutucadas (evita refazer todas as consultas da Home).
 */
function useInvalidateNudges() {
  const { challenge } = useChallenge()
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: queryKeys.nudges(challenge.id) })
}

export function useSendNudge() {
  const { challenge, me, partner } = useChallenge()
  const invalidate = useInvalidateNudges()
  return useMutation({
    mutationFn: () => {
      if (!partner) throw new Error('Sem parceiro no desafio')
      return sendNudge({ challengeId: challenge.id, fromUser: me.user_id, toUser: partner.user_id })
    },
    onSuccess: invalidate,
  })
}

export function useMarkNudgeSeen() {
  const invalidate = useInvalidateNudges()
  return useMutation({ mutationFn: markNudgeSeen, onSuccess: invalidate })
}
