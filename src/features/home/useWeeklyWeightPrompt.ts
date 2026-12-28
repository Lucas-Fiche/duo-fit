import { useState } from 'react'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useWeekWeight } from '@/features/weight/useWeekWeight'
import { useChallengeToday } from '@/hooks/useChallengeToday'
import { useMyProfile } from '@/hooks/useProfile'
import { ignoredWeightWeekKey } from '@/lib/accountStorage'
import { daysBetween, isoDateIn } from '@/lib/dates'
import { readStorage, writeStorage } from '@/lib/storage'

/**
 * Decide se o botão roxo de pesagem aparece na Home. Só aparece com:
 * pesagem semanal ligada no desafio, "Lembrete semanal de pesagem" ligado no
 * Perfil, desafio em andamento, nenhum peso nesta semana do desafio (S1 começa
 * em start_date, igual ao banco e ao push) e a semana não ignorada neste aparelho.
 */
export function useWeeklyWeightPrompt() {
  const { challenge, me, other } = useChallenge()
  const { data: profile } = useMyProfile()
  const { logs: weightLogs, weekNumber, currentLog, isOver } = useWeekWeight()
  const today = useChallengeToday()
  // Força nova leitura do localStorage depois de "Ignorar".
  const [, setVersion] = useState(0)

  const ignoreKey = ignoredWeightWeekKey(me.user_id, challenge.id, weekNumber)

  // Em dois desafios, a semana de cada um vira num dia diferente e o peso vale nos
  // dois: quem se pesou há menos de 7 dias não precisa se pesar de novo (igual ao push).
  const lastLog = weightLogs.data?.at(-1)
  const weighedRecently =
    other?.challenge.status === 'active' &&
    other.challenge.weekly_weight_enabled &&
    lastLog !== undefined &&
    daysBetween(isoDateIn(new Date(lastLog.created_at), challenge.timezone), today) < 7

  const visible =
    challenge.weekly_weight_enabled &&
    challenge.status === 'active' &&
    !isOver &&
    profile?.weekly_weight_reminder === true &&
    weightLogs.isSuccess &&
    currentLog === null &&
    !weighedRecently &&
    readStorage(ignoreKey) !== '1'

  function ignoreThisWeek() {
    writeStorage(ignoreKey, '1')
    setVersion((version) => version + 1)
  }

  return { visible, ignoreThisWeek }
}
