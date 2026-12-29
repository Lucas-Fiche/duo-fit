import { useEffect, useState } from 'react'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useAchievementBook } from '@/hooks/useAchievements'
import { seenAchievementsKey, seenLifetimeAchievementsKey } from '@/lib/accountStorage'
import { allItems, unlockedItems } from '@/lib/achievements'
import { whenIdle } from '@/lib/idle'
import { useSeenAchievements } from './useSeenAchievements'

/**
 * Fila de conquistas novas para comemorar (minhas e do casal).
 *
 * Como as conquistas são calculadas, o app não "sabe" quando uma acabou de
 * ser desbloqueada: guardamos no aparelho (localStorage) as que já foram
 * comemoradas. São duas listas: a deste desafio e a das conquistas que somam
 * todos (duelos e Clube dos 50). Essas comemoram uma vez só, e a vitória num
 * duelo que já acabou aparece no desafio seguinte.
 *
 * A consulta só começa com o navegador ocioso, para não atrasar a Home.
 * Troque o desafio = remonte o componente (key), pois a chave do aparelho muda.
 */
export function useAchievementCelebration() {
  const { challenge, me } = useChallenge()
  const [ready, setReady] = useState(false)
  const { data: book } = useAchievementBook({ enabled: ready })
  useEffect(() => whenIdle(() => setReady(true)), [])

  const items = book ? allItems(book) : []
  const ofChallenge = useSeenAchievements(
    seenAchievementsKey(me.user_id, challenge.id),
    items.filter((item) => !item.definition.isLifetime),
  )
  const lifetime = useSeenAchievements(
    seenLifetimeAchievementsKey(me.user_id),
    items.filter((item) => item.definition.isLifetime),
  )

  const pending = unlockedItems([...ofChallenge.pending, ...lifetime.pending])
  const current = pending[0] ?? null

  /** Fecha a comemoração atual e marca como vista (passa para a próxima). */
  function dismiss() {
    if (!current) return
    const { key, isLifetime } = current.definition
    if (isLifetime) lifetime.markSeen(key)
    else ofChallenge.markSeen(key)
  }

  return { current, remaining: Math.max(pending.length - 1, 0), dismiss }
}
