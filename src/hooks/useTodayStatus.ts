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

/** Resume os check-ins de uma pessoa num dia. */
export function summarizeDay(checkIns: CheckIn[]): PersonDayStatus {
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
 * Resume o dia de hoje de cada pessoa a partir dos check-ins do dia. Usado no
 * Status de Hoje (Home) e no Novo Check-in.
 */
export function useTodayStatus() {
  const { me, partner } = useChallenge()
  const query = useTodayCheckIns()
  const all = query.data ?? []
  const statusOf = (userId: string) => summarizeDay(all.filter((checkIn) => checkIn.user_id === userId))

  return {
    isLoading: query.isLoading,
    error: query.error,
    me: statusOf(me.user_id),
    partner: partner ? statusOf(partner.user_id) : null,
    /** De qualquer participante (ex.: os adversários do Duelo entre Casais). */
    statusOf,
  }
}
