import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { AchievementKey } from '@/constants/achievements'
import { useChallenge } from '@/contexts/ChallengeContext'
import { buildAchievementBook } from '@/lib/achievements'
import { queryKeys } from '@/lib/queryKeys'
import { getAchievementBook, markAchievementSeen, type AchievementRow } from '@/services/achievements.service'

/**
 * Livro de Conquistas já montado: medalhas de sempre + progresso no desafio atual.
 * A chave fica sob ['challenge', id]: todo check-in novo (meu ou do
 * parceiro, via Realtime) atualiza as conquistas.
 */
export function useAchievementBook({ enabled = true }: { enabled?: boolean } = {}) {
  const { challenge, me, partner } = useChallenge()
  return useQuery({
    queryKey: queryKeys.achievements(challenge.id),
    queryFn: () => getAchievementBook(challenge.id),
    select: (rows) => buildAchievementBook(rows, me.user_id, partner?.user_id ?? null),
    enabled,
  })
}

/** Marca a comemoração como vista. O Livro é um só: vale no cache dos dois desafios. */
export function useMarkAchievementSeen() {
  const { challenge, other } = useChallenge()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (key: AchievementKey) => markAchievementSeen(key),
    // Já some da fila, sem esperar o banco. Sem internet, ela volta na próxima busca.
    onMutate: async (key) => {
      const ids = other ? [challenge.id, other.challenge.id] : [challenge.id]
      await Promise.all(
        ids.map(async (id) => {
          const queryKey = queryKeys.achievements(id)
          await queryClient.cancelQueries({ queryKey })
          queryClient.setQueryData<AchievementRow[]>(queryKey, (rows) =>
            rows?.map((row) => (row.key === key ? { ...row, isNew: false } : row)),
          )
        }),
      )
    },
  })
}
