import { useChallenge } from '@/contexts/ChallengeContext'
import { formatNumber } from '@/constants/activities'
import { useScoreboard } from '@/hooks/useChallengeData'
import { getChallengeTiming } from '@/lib/challengeTiming'
import { getX1Outcome } from '@/lib/challengeResult'
import { firstName } from '@/lib/names'

/** Aviso "🔥 Último dia!" na Home, com quem está na frente no X1. */
export function LastDayBanner() {
  const { challenge, me, partner } = useChallenge()
  const { data: scores } = useScoreboard()
  const timing = getChallengeTiming(challenge)

  if (!timing.hasStarted || timing.daysLeft > 0 || !partner || !scores) return null

  const outcome = getX1Outcome(scores)
  let message: string
  if (outcome.kind === 'tie') {
    message = 'Placar empatado: cada check-in de hoje decide!'
  } else {
    const iAmAhead = outcome.winner.userId === me.user_id
    const lead =
      outcome.decidedBy === 'points'
        ? `por ${formatNumber(outcome.winner.points - outcome.loser.points)} pts`
        : 'no desempate pelo streak'
    message = iAmAhead
      ? `Você está na frente ${lead}. Segura essa liderança!`
      : `${firstName(partner.profile.display_name)} está na frente ${lead}. Ainda dá para virar!`
  }

  return (
    <div role="status" className="flex items-center gap-3 rounded-lg bg-warning-container p-3 text-on-warning-container">
      <span className="text-headline-md" aria-hidden>
        🔥
      </span>
      <div className="flex min-w-0 flex-col">
        <span className="font-display text-title-md">Último dia!</span>
        <span className="text-body-sm">{message}</span>
      </div>
    </div>
  )
}
