import { useCallback, useEffect, useState } from 'react'
import { unlockedItems, type AchievementItem } from '@/lib/achievements'
import { readStorage, writeStorage } from '@/lib/storage'

type SeenRecord = {
  /** Conquistas que já existiam no app na última visita (bloqueadas ou não). */
  known: string[]
  /** As que já foram comemoradas neste aparelho. */
  seen: string[]
}

function readRecord(storageKey: string): SeenRecord {
  try {
    const saved = JSON.parse(readStorage(storageKey) ?? 'null') as SeenRecord | string[] | null
    // Até a versão 1.1.0 era só a lista das vistas: recomeça em silêncio.
    if (Array.isArray(saved)) return { known: [], seen: saved }
    return { known: saved?.known ?? [], seen: saved?.seen ?? [] }
  } catch {
    return { known: [], seen: [] }
  }
}

/**
 * Separa, entre as conquistas desbloqueadas, as que ainda não foram
 * comemoradas neste aparelho.
 *
 * Só festeja o que foi visto bloqueado antes: na 1ª vez num aparelho, ou
 * quando o app ganha conquistas novas, as que já nascem desbloqueadas pelo
 * histórico entram em silêncio (sem 10 comemorações seguidas).
 */
export function useSeenAchievements(storageKey: string, items: AchievementItem[]) {
  const [record, setRecord] = useState(() => readRecord(storageKey))

  // Ajuste de estado durante a renderização, padrão indicado pela doc do React.
  const fresh = items.filter((item) => !record.known.includes(item.definition.key))
  if (fresh.length > 0) {
    setRecord({
      known: [...record.known, ...fresh.map((item) => item.definition.key)],
      seen: [...record.seen, ...unlockedItems(fresh).map((item) => item.definition.key)],
    })
  }

  useEffect(() => {
    if (record.known.length > 0) writeStorage(storageKey, JSON.stringify(record))
  }, [record, storageKey])

  const pending = unlockedItems(items).filter(
    ({ definition }) => record.known.includes(definition.key) && !record.seen.includes(definition.key),
  )

  const markSeen = useCallback((key: string) => {
    setRecord((current) => ({ ...current, seen: [...current.seen, key] }))
  }, [])

  return { pending, markSeen }
}
