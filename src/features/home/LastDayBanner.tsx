import { Flame } from 'lucide-react'
import { formatNumber } from '@/constants/activities'
import { useChallengeTiming } from '@/hooks/useChallengeToday'
import { useStandings } from '@/hooks/useStandings'

/** Aviso "Último dia!" na Home, com quem está na frente no placar. */
export function LastDayBanner() {
  const standings = useStandings()
  const timing = useChallengeTiming()

  if (!timing.hasStarted || timing.daysLeft > 0 || !standings) return null

  let message: string
  if (standings.kind === 'tie') {
    message = 'Placar empatado: cada check-in de hoje decide!'
  } else {
    const { mode, winner, loser, decidedBy } = standings
    const lead = decidedBy === 'points' ? `por ${formatNumber(winner.points - loser.points)} pts` : 'no desempate'
    const leader = winner.isMine ? (mode === 'teams' ? 'Seu casal' : 'Você') : winner.name
    message = `${leader} está na frente ${lead}. ${winner.isMine ? 'Segura essa liderança!' : 'Ainda dá para virar!'}`
  }

  return (
    <div
      role="status"
      className="flex items-center gap-3 rounded-2xl border-2 border-b-4 border-warning/25 bg-warning-container p-3 text-on-warning-container"
    >
      <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-warning text-white">
        <Flame className="size-5 fill-white" aria-hidden />
      </span>
      <div className="flex min-w-0 flex-col">
        <span className="font-display text-title-md tracking-tight">Último dia!</span>
        <span className="text-body-md">{message}</span>
      </div>
    </div>
  )
}
