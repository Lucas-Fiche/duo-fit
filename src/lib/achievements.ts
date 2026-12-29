import { ACHIEVEMENTS, type AchievementDefinition, type AchievementKey, type AchievementScope } from '@/constants/achievements'
import type { AchievementRow } from '@/services/achievements.service'

/** Situação de uma conquista para uma pessoa (ou para o casal). */
export type AchievementStatus = Pick<
  AchievementRow,
  'progress' | 'target' | 'times' | 'firstUnlockedAt' | 'lastUnlockedAt' | 'isNew' | 'inChallenge'
>

export type AchievementItem = {
  definition: AchievementDefinition
  /** Do casal ou de duelo: as que ganhei com o meu par. Individual: a minha. */
  mine: AchievementStatus
  /** Só nas individuais: a situação do parceiro (null sem parceiro ou se a conquista é privada). */
  partner: AchievementStatus | null
}

export type AchievementBook = Record<AchievementScope, AchievementItem[]> & {
  unlocked: number
  total: number
}

const EMPTY: AchievementStatus = {
  progress: 0,
  target: null,
  times: 0,
  firstUnlockedAt: null,
  lastUnlockedAt: null,
  isNew: false,
  inChallenge: [],
}

/**
 * Monta o álbum a partir das linhas do banco. O contador (ex.: 4/28) soma as
 * conquistas do casal, as de duelo e as MINHAS individuais: cada um tem o seu
 * livro, sempre com todas. As que o desafio da tela não disputa ficam com
 * target null (ex.: Meta Batida num Duelo entre Casais).
 */
export function buildAchievementBook(rows: AchievementRow[], myId: string, partnerId: string | null): AchievementBook {
  const find = (key: AchievementKey, userId: string | null): AchievementStatus =>
    rows.find((row) => row.key === key && row.userId === userId) ?? EMPTY

  const items = ACHIEVEMENTS.map((definition): AchievementItem => {
    const isIndividual = definition.scope === 'individual'
    return {
      definition,
      mine: find(definition.key, isIndividual ? myId : null),
      partner: isIndividual && partnerId && !definition.isPrivate ? find(definition.key, partnerId) : null,
    }
  })

  const inScope = (scope: AchievementScope) => items.filter((item) => item.definition.scope === scope)
  return {
    couple: inScope('couple'),
    duel: inScope('duel'),
    individual: inScope('individual'),
    unlocked: items.filter((item) => item.mine.times > 0).length,
    total: items.length,
  }
}

/** Conquistas que ainda não comemorei, da mais antiga à mais nova. */
export function newAchievements(book: AchievementBook): AchievementItem[] {
  return [...book.couple, ...book.duel, ...book.individual]
    .filter((item) => item.mine.isNew)
    .sort((a, b) => (a.mine.lastUnlockedAt ?? '').localeCompare(b.mine.lastUnlockedAt ?? ''))
}

/** Já é minha e dá para ganhar de novo no desafio da tela? */
export function canWinAgain({ definition, mine }: AchievementItem): boolean {
  return mine.times > 0 && !definition.isOnce && mine.target !== null && mine.progress < mine.target
}
