import { useQuery } from '@tanstack/react-query'
import { waterGoalFromLogs } from '@/constants/water'
import { useChallenge } from '@/contexts/ChallengeContext'
import { scoreboardQuery, todayCheckInsQuery } from '@/hooks/useChallengeData'
import { weightLogsQuery } from '@/hooks/useEvolution'
import { summarizeDay } from '@/hooks/useTodayStatus'
import { todayIn } from '@/lib/dates'
import { getDayOffBlockedReason } from './dayOffRules'
import { getOtherClosedReason, type OtherDay } from './shareRules'

/**
 * O dia no outro desafio em andamento (null se só há um): meus check-ins, os
 * do par, a meta de água e os Days Off de lá. Alimenta "Vale também em…".
 */
export function useOtherChallengeDay() {
  const { me, other } = useChallenge()
  const challengeId = other?.challenge.id ?? ''
  const isRunning = other !== null && getOtherClosedReason(other) === null
  const hasWeight = isRunning && other.challenge.weekly_weight_enabled

  const today = other ? todayIn(other.challenge.timezone) : ''
  const checkIns = useQuery({ ...todayCheckInsQuery(challengeId, today), enabled: isRunning })
  const scores = useQuery({ ...scoreboardQuery(challengeId), enabled: isRunning })
  const weightLogs = useQuery({ ...weightLogsQuery(challengeId, me.user_id), enabled: hasWeight })
  if (!other) return null

  const all = checkIns.data ?? []
  const mine = all.filter((checkIn) => checkIn.user_id === me.user_id)
  const day: OtherDay = {
    view: other,
    myCheckIns: mine,
    partnerCheckIns: all.filter((checkIn) => checkIn.user_id === other.partner?.user_id),
    waterGoalMl: waterGoalFromLogs(hasWeight ? weightLogs.data : undefined),
  }
  const cardsLeft = scores.data?.find((score) => score.userId === me.user_id)?.cardsLeft
  return {
    ...day,
    /** Ainda não dá para saber se vale lá: o envio espera. */
    isLoading: checkIns.isLoading || weightLogs.isLoading,
    cardsLeft: cardsLeft ?? 0,
    dayOffBlockedReason: getOtherClosedReason(other) ?? getDayOffBlockedReason(summarizeDay(mine), cardsLeft),
  }
}
