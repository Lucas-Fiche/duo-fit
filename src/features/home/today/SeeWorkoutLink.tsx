import { Eye } from 'lucide-react'
import { Link } from 'react-router'
import type { CheckIn, FeedFilter } from '@/types/domain'
import { rowNeutralAction } from './todayRowActions'

type Props = { name: string; filter: FeedFilter; workout: CheckIn }

/** "Ver treino": abre o Feed na postagem do treino, no filtro em que ela aparece. */
export function SeeWorkoutLink({ name, filter, workout }: Props) {
  // Treino em Casal: o Feed mostra um card só para os dois, o de quem publicou.
  const postId = workout.source_check_in_id ?? workout.id
  return (
    <Link
      to={`/diario?filtro=${filter}&post=${postId}`}
      className={rowNeutralAction}
      aria-label={`Ver o treino de ${name}`}
    >
      <Eye className="size-4 max-[359px]:hidden" aria-hidden /> Ver treino
    </Link>
  )
}
