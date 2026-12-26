import { ACHIEVEMENTS, type AchievementDefinition, type AchievementKey } from '@/constants/achievements'
import type { AchievementRow } from '@/services/achievements.service'

/** Situação de uma conquista para uma pessoa (ou para o casal). */
export type AchievementStatus = {
  progress: number
  target: number
  unlockedAt: string | null
}

export type AchievementItem = {
  definition: AchievementDefinition
  /** Do casal: a situação do casal. Individual: a minha. */
  mine: AchievementStatus
  /** Só nas individuais: a situação do parceiro (null sem parceiro). */
  partner: AchievementStatus | null
}

export type AchievementBook = {
  couple: AchievementItem[]
  individual: AchievementItem[]
  unlocked: number
  total: number
}

const EMPTY = (target: number): AchievementStatus => ({ progress: 0, target, unlockedAt: null })

function toStatus(row: AchievementRow | undefined): AchievementStatus | null {
  return row ? { progress: row.progress, target: row.target, unlockedAt: row.unlockedAt } : null
}

/**
 * Monta o álbum a partir das linhas do banco. O contador (ex.: 4/12) soma
 * as conquistas do casal e as MINHAS individuais: cada um tem o seu livro.
 */
export function buildAchievementBook(rows: AchievementRow[], myId: string, partnerId: string | null): AchievementBook {
  const find = (key: AchievementKey, userId: string | null) =>
    rows.find((row) => row.key === key && row.userId === userId)

  // O banco só devolve as que valem neste desafio (sem Meta Cooperativa não há "Meta Batida").
  const available = ACHIEVEMENTS.filter((definition) => rows.some((row) => row.key === definition.key))
  const items = available.map((definition): AchievementItem => {
    if (definition.scope === 'couple') {
      return { definition, mine: toStatus(find(definition.key, null)) ?? EMPTY(1), partner: null }
    }
    const mine = toStatus(find(definition.key, myId)) ?? EMPTY(1)
    const partner = partnerId ? (toStatus(find(definition.key, partnerId)) ?? EMPTY(mine.target)) : null
    return { definition, mine, partner }
  })

  return {
    couple: items.filter((item) => item.definition.scope === 'couple'),
    individual: items.filter((item) => item.definition.scope === 'individual'),
    unlocked: items.filter((item) => item.mine.unlockedAt).length,
    total: items.length,
  }
}

/** Itens desbloqueados por mim ou pelo casal, do mais antigo ao mais novo. */
export function unlockedItems(book: AchievementBook): AchievementItem[] {
  return [...book.couple, ...book.individual]
    .filter((item) => item.mine.unlockedAt)
    .sort((a, b) => (a.mine.unlockedAt ?? '').localeCompare(b.mine.unlockedAt ?? ''))
}
