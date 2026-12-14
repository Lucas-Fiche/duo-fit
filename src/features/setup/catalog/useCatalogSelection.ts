import { useMemo, useState } from 'react'
import { MAX_ACTIVITIES } from '@/constants/activities'
import { ACTIVITY_CATALOG, catalogItemToDraft, findActivitiesForItem } from '@/constants/activityCatalog'
import type { ActivityDraft } from '@/types/domain'

/**
 * Seleção do catálogo. Ao abrir, já vêm marcadas as modalidades que o desafio
 * tem (pelo nome ou por um equivalente, ex.: "Dieta 100%"). Ao concluir:
 *   - marcadas que não estavam no desafio → entram (com pontos sugeridos);
 *   - desmarcadas que estavam             → saem do desafio.
 */
export function useCatalogSelection(activities: ActivityDraft[]) {
  // Atividades do desafio que cada item do catálogo representa (calculado uma vez, ao abrir).
  const [matches] = useState(() => {
    const map = new Map<string, ActivityDraft[]>()
    for (const category of ACTIVITY_CATALOG) {
      for (const item of category.items) {
        const found = findActivitiesForItem(item, activities)
        if (found.length > 0) map.set(item.id, found)
      }
    }
    return map
  })
  const [selected, setSelected] = useState(() => new Set(matches.keys()))

  const changes = useMemo(() => {
    const add: ActivityDraft[] = []
    const removeIds: string[] = []
    for (const category of ACTIVITY_CATALOG) {
      for (const item of category.items) {
        const isSelected = selected.has(item.id)
        const current = matches.get(item.id)
        if (isSelected && !current) add.push(catalogItemToDraft(item, category.kind))
        if (!isSelected && current) removeIds.push(...current.map((activity) => activity.id))
      }
    }
    return { add, removeIds }
  }, [selected, matches])

  // Quantas atividades o desafio terá se concluir agora.
  const total = activities.length - changes.removeIds.length + changes.add.length
  const isFull = total >= MAX_ACTIVITIES

  function toggle(itemId: string) {
    setSelected((current) => {
      const next = new Set(current)
      if (next.has(itemId)) next.delete(itemId)
      else next.add(itemId)
      return next
    })
  }

  return {
    isSelected: (itemId: string) => selected.has(itemId),
    isInChallenge: (itemId: string) => matches.has(itemId),
    toggle,
    total,
    isFull,
    /** Novas modalidades que serão adicionadas. */
    addCount: changes.add.length,
    /** O que muda no desafio ao concluir. */
    changes,
  }
}
