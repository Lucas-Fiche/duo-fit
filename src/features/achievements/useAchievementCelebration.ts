import { useEffect, useState } from 'react'
import { useAchievementBook, useMarkAchievementSeen } from '@/hooks/useAchievements'
import { newAchievements } from '@/lib/achievements'
import { whenIdle } from '@/lib/idle'

/**
 * Fila de conquistas novas para comemorar (minhas e do casal). O banco guarda
 * quais já foram vistas: a festa acontece uma vez só, em qualquer aparelho.
 *
 * A consulta só começa com o navegador ocioso, para não atrasar a Home.
 */
export function useAchievementCelebration() {
  const [ready, setReady] = useState(false)
  const { data: book } = useAchievementBook({ enabled: ready })
  const markSeen = useMarkAchievementSeen()
  useEffect(() => whenIdle(() => setReady(true)), [])

  const pending = book ? newAchievements(book) : []
  const current = pending[0] ?? null

  /** Fecha a comemoração atual e marca como vista (passa para a próxima). */
  function dismiss() {
    if (current) markSeen.mutate(current.definition.key)
  }

  return { current, remaining: Math.max(pending.length - 1, 0), dismiss }
}
