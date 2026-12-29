import { ACHIEVEMENTS, type AchievementDefinition, type AchievementKey, type AchievementScope } from '@/constants/achievements'
import type { AchievementRow } from '@/services/achievements.service'

/** Situação de uma conquista para uma pessoa (ou para o casal). */
export type AchievementStatus = {
  progress: number
  target: number
  unlockedAt: string | null
}

export type AchievementItem = {
  definition: AchievementDefinition
  /** Do casal ou de duelo: a situação do casal. Individual: a minha. */
  mine: AchievementStatus
  /** Só nas individuais: a situação do parceiro (null sem parceiro ou se a conquista é privada). */
  partner: AchievementStatus | null
}

export type AchievementBook = Record<AchievementScope, AchievementItem[]> & {
  unlocked: number
  total: number
}

const EMPTY = (target: number): AchievementStatus => ({ progress: 0, target, unlockedAt: null })

function toStatus(row: AchievementRow | undefined): AchievementStatus | null {
  return row ? { progress: row.progress, target: row.target, unlockedAt: row.unlockedAt } : null
}

/**
 * Monta o álbum a partir das linhas do banco. O contador (ex.: 4/28) soma as
 * conquistas do casal, as de duelo e as MINHAS individuais: cada um tem o seu livro.
 */
export function buildAchievementBook(rows: AchievementRow[], myId: string, partnerId: string | null): AchievementBook {
  const find = (key: AchievementKey, userId: string | null) =>
    rows.find((row) => row.key === key && row.userId === userId)

  // O banco só devolve as que valem neste desafio (ex.: sem Meta Cooperativa não há "Meta Batida").
  const available = ACHIEVEMENTS.filter((definition) => rows.some((row) => row.key === definition.key))
  const items = available.map((definition): AchievementItem => {
    if (definition.scope !== 'individual') {
      return { definition, mine: toStatus(find(definition.key, null)) ?? EMPTY(1), partner: null }
    }
    const mine = toStatus(find(definition.key, myId)) ?? EMPTY(1)
    const partner = partnerId && !definition.isPrivate ? (toStatus(find(definition.key, partnerId)) ?? EMPTY(mine.target)) : null
    return { definition, mine, partner }
  })

  const inScope = (scope: AchievementScope) => items.filter((item) => item.definition.scope === scope)
  return {
    couple: inScope('couple'),
    duel: inScope('duel'),
    individual: inScope('individual'),
    unlocked: items.filter((item) => item.mine.unlockedAt).length,
    total: items.length,
  }
}

/** Todas as conquistas do Livro, na ordem das seções. */
export function allItems(book: AchievementBook): AchievementItem[] {
  return [...book.couple, ...book.duel, ...book.individual]
}

/** Itens desbloqueados por mim ou pelo casal, do mais antigo ao mais novo. */
export function unlockedItems(items: AchievementItem[]): AchievementItem[] {
  return items
    .filter((item) => item.mine.unlockedAt)
    .sort((a, b) => (a.mine.unlockedAt ?? '').localeCompare(b.mine.unlockedAt ?? ''))
}
