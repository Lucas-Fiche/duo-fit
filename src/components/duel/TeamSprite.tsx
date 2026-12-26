import { TEAM_ART_SIZE, TEAM_MASCOTS } from '@/constants/teams'
import { cn } from '@/lib/cn'
import type { TeamMascot } from '@/types/domain'

type Props = {
  mascot: TeamMascot
  /** De que lado da corda a dupla está: ela sempre puxa para fora. */
  side: 'left' | 'right'
}

/** Só a dupla de mascotes, sem a corda que sai da mão (veja TugRope). Ocupa a largura de quem está em volta. */
export function TeamSprite({ mascot, side }: Props) {
  return (
    <img
      src={TEAM_MASCOTS[mascot].image}
      alt=""
      {...TEAM_ART_SIZE}
      decoding="async"
      draggable={false}
      // relative: fica por cima da corda. As artes são todas do lado esquerdo; no direito, espelha.
      className={cn('relative h-auto w-full select-none', side === 'right' && '-scale-x-100')}
    />
  )
}
