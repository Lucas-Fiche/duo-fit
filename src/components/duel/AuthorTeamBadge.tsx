import { useChallenge } from '@/contexts/ChallengeContext'
import { TeamBadge } from './TeamBadge'

/** De qual casal é a pessoa, no Diário do Duelo entre Casais (nada no Duelo no Casal). */
export function AuthorTeamBadge({ userId }: { userId: string }) {
  const { challenge } = useChallenge()
  const team = challenge.teams.find((item) => item.members.some((member) => member.user_id === userId))
  return team ? <TeamBadge team={team} /> : null
}
