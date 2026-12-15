import { useQuery } from '@tanstack/react-query'
import { useChallenge } from '@/contexts/ChallengeContext'
import { buildAchievementBook } from '@/lib/achievements'
import { queryKeys } from '@/lib/queryKeys'
import { getAchievements } from '@/services/achievements.service'

/**
 * Livro de Conquistas do desafio atual, já montado (casal + minhas).
 * A chave fica sob ['challenge', id]: todo check-in novo (meu ou do
 * parceiro, via Realtime) recalcula as conquistas.
 */
export function useAchievementBook({ enabled = true }: { enabled?: boolean } = {}) {
  const { challenge, me, partner } = useChallenge()
  return useQuery({
    queryKey: queryKeys.achievements(challenge.id),
    queryFn: () => getAchievements(challenge.id),
    select: (rows) => buildAchievementBook(rows, me.user_id, partner?.user_id ?? null),
    enabled,
  })
}
