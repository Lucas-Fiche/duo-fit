import { type InfiniteData, useMutation, useQueryClient } from '@tanstack/react-query'
import { useChallenge } from '@/contexts/ChallengeContext'
import { forgetCachedPhoto } from '@/lib/photoCache'
import { queryKeys } from '@/lib/queryKeys'
import {
  activateDayOff,
  createActivityCheckIn,
  deleteCheckIn,
  deleteCheckInTwice,
  type ActivityCheckInInput,
  type SharedIn,
} from '@/services/checkins.service'
import { markNudgeSeen, sendNudge } from '@/services/nudges.service'
import type { CheckIn, FeedItem } from '@/types/domain'

/**
 * Depois de publicar: o check-in novo entra na hora no cache de "Hoje" e o
 * resto (placar, meta, Feed, estorno de Day Off…) recarrega em segundo plano.
 * Não esperamos esse recarregamento: a tela fecha assim que o banco confirma.
 * Publicado nos dois desafios, vale para os dados de cada um.
 */
function useApplyNewCheckIns() {
  const queryClient = useQueryClient()
  return (checkIns: CheckIn[]) => {
    for (const checkIn of checkIns) {
      const key = queryKeys.todayCheckIns(checkIn.challenge_id, checkIn.local_date)
      queryClient.setQueryData<CheckIn[]>(key, (current) =>
        current && !current.some((item) => item.id === checkIn.id) ? [...current, checkIn] : current,
      )
      void queryClient.invalidateQueries({ queryKey: queryKeys.challengeData(checkIn.challenge_id) })
    }
  }
}

type NewActivityCheckIn = Omit<ActivityCheckInInput, 'challengeId' | 'userId'> & {
  /** O outro desafio, quando o check-in vale nos dois. */
  sharedIn: SharedIn | null
}

export function useCreateCheckIn() {
  const { challenge, me } = useChallenge()
  const applyNewCheckIns = useApplyNewCheckIns()
  return useMutation({
    mutationFn: ({ sharedIn, ...input }: NewActivityCheckIn) =>
      createActivityCheckIn({ ...input, challengeId: challenge.id, userId: me.user_id }, sharedIn),
    onSuccess: applyNewCheckIns,
  })
}

/**
 * Remove um check-in meu. Some na hora do Feed; placar, meta, sequência,
 * Status de Hoje, Evolução e conquistas recarregam (tudo fica sob o
 * prefixo ['challenge', id]). A foto também sai do cache do aparelho. Com
 * `fromBoth`, sai também do outro desafio em que foi publicado.
 */
export function useDeleteCheckIn() {
  const { challenge, other } = useChallenge()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ item, fromBoth }: { item: FeedItem; fromBoth: boolean }) =>
      fromBoth ? deleteCheckInTwice(item.id) : deleteCheckIn(item.id),
    onSuccess: (_, { item, fromBoth }) => {
      queryClient.setQueriesData<InfiniteData<FeedItem[]>>({ queryKey: queryKeys.feedAll(challenge.id) }, (data) =>
        data ? { ...data, pages: data.pages.map((page) => page.filter((entry) => entry.id !== item.id)) } : data,
      )
      void queryClient.invalidateQueries({ queryKey: queryKeys.challengeData(challenge.id) })
      if (fromBoth && other) {
        void queryClient.invalidateQueries({ queryKey: queryKeys.challengeData(other.challenge.id) })
      }
      if (item.photoUrl) void forgetCachedPhoto(item.photoUrl).catch(() => undefined)
    },
  })
}

export function useActivateDayOff() {
  const { challenge, me } = useChallenge()
  const applyNewCheckIns = useApplyNewCheckIns()
  return useMutation({
    mutationFn: (input: { reason: string; alsoIn: string | null }) =>
      activateDayOff({ ...input, challengeId: challenge.id, userId: me.user_id }),
    onSuccess: applyNewCheckIns,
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
