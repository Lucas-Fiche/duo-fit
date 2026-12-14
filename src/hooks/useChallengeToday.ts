import { useSyncExternalStore } from 'react'
import { useChallenge } from '@/contexts/ChallengeContext'
import { getChallengeTiming } from '@/lib/challengeTiming'
import { todayIn } from '@/lib/dates'

/**
 * Avisa o React para conferir a data de novo: a cada minuto e sempre que o
 * app volta para a frente (o PWA pode passar a noite em segundo plano, e o
 * timer fica pausado enquanto isso).
 */
function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, 60_000)
  document.addEventListener('visibilitychange', onChange)
  window.addEventListener('focus', onChange)
  return () => {
    window.clearInterval(id)
    document.removeEventListener('visibilitychange', onChange)
    window.removeEventListener('focus', onChange)
  }
}

/**
 * "Hoje" (YYYY-MM-DD) no fuso do desafio, reativo: quando passa da
 * meia-noite com o app aberto, as telas que usam o hook se redesenham e as
 * consultas do dia (check-ins, cutucadas) trocam de chave sozinhas.
 * Como a data é texto, o React só redesenha quando ela realmente muda.
 */
export function useChallengeToday(): string {
  const { challenge } = useChallenge()
  return useSyncExternalStore(subscribe, () => todayIn(challenge.timezone))
}

/** getChallengeTiming com o "hoje" reativo de useChallengeToday. */
export function useChallengeTiming() {
  const { challenge } = useChallenge()
  return getChallengeTiming(challenge, useChallengeToday())
}
