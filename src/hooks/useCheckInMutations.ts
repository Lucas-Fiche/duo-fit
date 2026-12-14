import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useChallenge } from '@/contexts/ChallengeContext'
import { queryKeys } from '@/lib/queryKeys'
import { activateDayOff, createActivityCheckIn, type ActivityCheckInInput } from '@/services/checkins.service'
import { markNudgeSeen, sendNudge } from '@/services/nudges.service'

/** Depois de qualquer escrita, recarrega placar, meta, status de hoje etc. */
function useInvalidateChallengeData() {
  const { challenge } = useChallenge()
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: queryKeys.challengeData(challenge.id) })
}

type NewActivityCheckIn = Omit<ActivityCheckInInput, 'challengeId' | 'userId'>

export function useCreateCheckIn() {
  const { challenge, me } = useChallenge()
  const invalidate = useInvalidateChallengeData()
  return useMutation({
    mutationFn: (input: NewActivityCheckIn) =>
      createActivityCheckIn({ ...input, challengeId: challenge.id, userId: me.user_id }),
    onSuccess: invalidate,
  })
}

export function useActivateDayOff() {
  const { challenge, me } = useChallenge()
  const invalidate = useInvalidateChallengeData()
  return useMutation({
    mutationFn: (reason: string) => activateDayOff({ challengeId: challenge.id, userId: me.user_id, reason }),
    onSuccess: invalidate,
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
