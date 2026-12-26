import type { TeamMascot } from '@/types/domain'
import { TeamSprite } from './TeamSprite'
import { TugRope } from './TugRope'

/** Uma dupla sozinha, com a corda saindo da mão até a borda. Usada para escolher os mascotes. Decorativa. */
export function TeamArt({ mascot }: { mascot: TeamMascot }) {
  return (
    <span className="relative block w-full">
      <TugRope className="right-0 left-[88%]" />
      <TeamSprite mascot={mascot} side="left" />
    </span>
  )
}
