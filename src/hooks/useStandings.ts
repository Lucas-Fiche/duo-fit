import { useMemo } from 'react'
import { useChallenge } from '@/contexts/ChallengeContext'
import { getStandings, type Standings } from '@/lib/standings'
import { useScoreboard, useTeamScoreboard } from './useChallengeData'

/** Quem está na frente agora, nas duas modalidades (null enquanto o placar carrega). */
export function useStandings(): Standings | null {
  const { challenge, me, duel } = useChallenge()
  const { data: scores } = useScoreboard()
  const { data: teamScores } = useTeamScoreboard()

  return useMemo(() => {
    if (!scores || (duel && !teamScores)) return null
    return getStandings({ ...challenge, scores, teamScores: teamScores ?? [] }, me.user_id)
  }, [challenge, me.user_id, duel, scores, teamScores])
}
