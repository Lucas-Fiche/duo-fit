import { TEAM_ART_SIZE, TEAM_MASCOTS } from '@/constants/teams'
import { cn } from '@/lib/cn'
import type { TeamMascot } from '@/types/domain'

type Props = {
  mascot: TeamMascot
  /** De que lado da corda a dupla está: ela sempre puxa para fora. */
  side: 'left' | 'right'
}

/**
 * A dupla de mascotes de um casal puxando a corda. Decorativa: o nome do casal vem em
 * texto ao lado. Ocupa a largura de quem está em volta.
 */
export function TeamArt({ mascot, side }: Props) {
  const { image, naturalSide } = TEAM_MASCOTS[mascot]
  return (
    <img
      src={image}
      alt=""
      {...TEAM_ART_SIZE}
      decoding="async"
      draggable={false}
      // Imagem desenhada para o outro lado: espelha.
      className={cn('h-auto w-full select-none', naturalSide !== side && '-scale-x-100')}
    />
  )
}
