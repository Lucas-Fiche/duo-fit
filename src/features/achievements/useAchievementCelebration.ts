import { useCallback, useEffect, useState } from 'react'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useAchievementBook } from '@/hooks/useAchievements'
import { seenAchievementsKey } from '@/lib/accountStorage'
import { unlockedItems } from '@/lib/achievements'
import { whenIdle } from '@/lib/idle'

/** Chaves já comemoradas neste aparelho (null = nunca abriu o Livro aqui). */
function readSeen(storageKey: string): string[] | null {
  try {
    const raw = localStorage.getItem(storageKey)
    return raw ? (JSON.parse(raw) as string[]) : null
  } catch {
    return null
  }
}

function writeSeen(storageKey: string, keys: string[]) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(keys))
  } catch {
    // Modo privado / sem espaço: no pior caso a comemoração aparece de novo.
  }
}

/**
 * Fila de conquistas novas para comemorar (minhas e do casal).
 *
 * Como as conquistas são calculadas, o app não "sabe" quando uma acabou de
 * ser desbloqueada: guardamos no aparelho (localStorage, por usuário e
 * desafio) as que já foram comemoradas. Na primeira vez, as que já existem
 * entram em silêncio (sem 6 comemorações seguidas para quem já jogava).
 *
 * A consulta só começa com o navegador ocioso, para não atrasar a Home.
 * Troque o desafio = remonte o componente (key), pois a chave do aparelho muda.
 */
export function useAchievementCelebration() {
  const { challenge, me } = useChallenge()
  const storageKey = seenAchievementsKey(me.user_id, challenge.id)
  const [ready, setReady] = useState(false)
  // null = ainda não existe registro neste aparelho.
  const [seen, setSeen] = useState<ReadonlySet<string> | null>(() => {
    const keys = readSeen(storageKey)
    return keys ? new Set(keys) : null
  })
  const { data: book } = useAchievementBook({ enabled: ready })

  useEffect(() => whenIdle(() => setReady(true)), [])

  const unlocked = book ? unlockedItems(book) : []

  // 1ª carga neste aparelho: tudo que já existe vira "visto", sem festa.
  // (Ajuste de estado durante a renderização, padrão indicado pela doc do React.)
  if (book && seen === null) setSeen(new Set(unlocked.map((item) => item.definition.key)))

  // Guarda no aparelho sempre que a lista de vistas muda.
  useEffect(() => {
    if (seen) writeSeen(storageKey, [...seen])
  }, [seen, storageKey])

  const pending = seen ? unlocked.filter((item) => !seen.has(item.definition.key)) : []
  const current = pending[0] ?? null

  /** Fecha a comemoração atual e marca como vista (passa para a próxima). */
  const dismiss = useCallback(() => {
    if (!current) return
    setSeen((keys) => new Set([...(keys ?? []), current.definition.key]))
  }, [current])

  return { current, remaining: Math.max(pending.length - 1, 0), dismiss }
}
