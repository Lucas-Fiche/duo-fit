import { useChallenge } from '@/contexts/ChallengeContext'
import { useChallengeTiming } from '@/hooks/useChallengeToday'
import { useMyWeightLogs } from '@/hooks/useEvolution'
import { getCurrentWeek } from '@/lib/challengeTiming'

/**
 * Minha pesagem na semana atual do desafio (S1 começa em start_date). Um lugar
 * só para a Home, o Perfil, a Evolução e o modal de peso darem a mesma resposta.
 */
export function useWeekWeight() {
  const { challenge } = useChallenge()
  const { today, hasEnded } = useChallengeTiming()
  const logs = useMyWeightLogs()
  const weekNumber = getCurrentWeek(challenge, today)

  return {
    logs,
    weekNumber,
    /** Pesagem desta semana (null = ainda não registrou). */
    currentLog: logs.data?.find((log) => log.week_number === weekNumber) ?? null,
    /** A mais recente de antes desta semana. */
    previousLog: logs.data?.findLast((log) => log.week_number < weekNumber) ?? null,
    /** Desafio encerrado: não dá mais para registrar. */
    isOver: hasEnded,
  }
}
