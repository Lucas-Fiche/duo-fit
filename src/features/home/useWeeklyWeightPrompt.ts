import { useState } from 'react'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useChallengeTiming } from '@/hooks/useChallengeToday'
import { useMyWeightLogs } from '@/hooks/useDiary'
import { useMyProfile } from '@/hooks/useProfile'
import { ignoredWeightWeekKey } from '@/lib/accountStorage'
import { getCurrentWeek, getTotalWeeks } from '@/lib/challengeTiming'
import { daysBetween, isoDateIn } from '@/lib/dates'

function readFlag(key: string): boolean {
  try {
    return localStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

/**
 * Decide se o botão roxo de pesagem aparece na Home. Só aparece com:
 * pesagem semanal ligada no desafio, "Lembrete semanal de pesagem" ligado no
 * Perfil, desafio em andamento, nenhum peso nesta semana do desafio (S1 começa
 * em start_date, igual ao banco e ao push) e a semana não ignorada neste aparelho.
 */
export function useWeeklyWeightPrompt() {
  const { challenge, me, other } = useChallenge()
  const { data: profile } = useMyProfile()
  const weightLogs = useMyWeightLogs()
  const timing = useChallengeTiming()
  // Força nova leitura do localStorage depois de "Ignorar".
  const [, setVersion] = useState(0)

  const weekNumber = Math.min(getCurrentWeek(challenge, timing.today), getTotalWeeks(challenge))
  const ignoreKey = ignoredWeightWeekKey(me.user_id, challenge.id, weekNumber)
  const hasLogThisWeek = weightLogs.data?.some((log) => log.week_number === weekNumber) ?? true

  // Em dois desafios, a semana de cada um vira num dia diferente e o peso vale nos
  // dois: quem se pesou há menos de 7 dias não precisa se pesar de novo (igual ao push).
  const lastLog = weightLogs.data?.at(-1)
  const weighedRecently =
    other?.challenge.status === 'active' &&
    other.challenge.weekly_weight_enabled &&
    lastLog !== undefined &&
    daysBetween(isoDateIn(new Date(lastLog.created_at), challenge.timezone), timing.today) < 7

  const visible =
    challenge.weekly_weight_enabled &&
    challenge.status === 'active' &&
    timing.today <= challenge.end_date &&
    profile?.weekly_weight_reminder === true &&
    weightLogs.isSuccess &&
    !hasLogThisWeek &&
    !weighedRecently &&
    !readFlag(ignoreKey)

  function ignoreThisWeek() {
    try {
      localStorage.setItem(ignoreKey, '1')
    } catch {
      // Sem localStorage: o botão volta na próxima abertura do app.
    }
    setVersion((version) => version + 1)
  }

  return { visible, weekNumber, ignoreThisWeek }
}
