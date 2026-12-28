import { Dumbbell } from 'lucide-react'
import { useChallenge } from '@/contexts/ChallengeContext'
import type { PersonDayStatus } from '@/hooks/useTodayStatus'
import { formatTime } from '@/lib/dates'

/**
 * Subtítulo de quem já treinou: "Treinou hoje às 07:45". Com mais de um treino no
 * dia, a contagem e o horário do primeiro ("2 treinos hoje · 07:45"). O horário é o
 * do fuso do desafio. Em tela estreita o "hoje" sai, para o horário caber inteiro.
 */
export function TrainedSubtitle({ status }: { status: PersonDayStatus }) {
  const { challenge } = useChallenge()
  if (!status.firstWorkout) return null
  const time = formatTime(status.firstWorkout.created_at, challenge.timezone)
  const today = <span className="max-[374px]:hidden"> hoje</span>

  return (
    <span className="flex items-center gap-1 text-success">
      <Dumbbell className="size-3 shrink-0 max-[359px]:hidden" aria-hidden />
      <span className="truncate">
        {status.workoutCount > 1 ? (
          <>
            {status.workoutCount} treinos{today} · {time}
          </>
        ) : (
          <>
            Treinou{today} às {time}
          </>
        )}
      </span>
    </span>
  )
}
