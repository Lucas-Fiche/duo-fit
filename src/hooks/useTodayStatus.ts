import { useChallenge } from '@/contexts/ChallengeContext'
import type { CheckIn } from '@/types/domain'
import { useTodayCheckIns } from './useChallengeData'

export type PersonDayStatus = {
  checkIns: CheckIn[]
  /** Fez check-in de alguma atividade que "conta como treino". */
  trainedToday: boolean
  /** Primeiro treino do dia (para mostrar "07:45"). */
  firstWorkout: CheckIn | null
  /** Quantos treinos a pessoa registrou hoje. */
  workoutCount: number
  /** Day Off ativo hoje (não estornado). */
  dayOff: CheckIn | null
}

function summarize(checkIns: CheckIn[]): PersonDayStatus {
  const workouts = checkIns.filter((checkIn) => checkIn.kind === 'activity' && checkIn.is_workout)
  return {
    checkIns,
    trainedToday: workouts.length > 0,
    firstWorkout: workouts[0] ?? null,
    workoutCount: workouts.length,
    dayOff: checkIns.find((checkIn) => checkIn.kind === 'day_off' && !checkIn.refunded_at) ?? null,
  }
}

/**
 * Resume o dia de hoje para mim e para o parceiro a partir dos check-ins
 * do dia. Usado no Status de Hoje (Home) e no Novo Check-in.
 */
export function useTodayStatus() {
  const { me, partner } = useChallenge()
  const query = useTodayCheckIns()
  const all = query.data ?? []

  const mine = all.filter((checkIn) => checkIn.user_id === me.user_id)

  return {
    isLoading: query.isLoading,
    error: query.error,
    me: summarize(mine),
    partner: partner ? summarize(all.filter((checkIn) => checkIn.user_id === partner.user_id)) : null,
  }
}
