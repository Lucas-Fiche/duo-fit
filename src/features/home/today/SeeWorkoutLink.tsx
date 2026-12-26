import { Eye } from 'lucide-react'
import { Link } from 'react-router'
import type { FeedFilter } from '@/types/domain'
import { rowNeutralAction } from './todayRowActions'

/** "Ver treino": abre o Feed já no filtro em que o treino da pessoa aparece. */
export function SeeWorkoutLink({ name, filter }: { name: string; filter: FeedFilter }) {
  return (
    <Link to={`/diario?filtro=${filter}`} className={rowNeutralAction} aria-label={`Ver o treino de ${name}`}>
      <Eye className="size-4 max-[359px]:hidden" aria-hidden /> Ver treino
    </Link>
  )
}
