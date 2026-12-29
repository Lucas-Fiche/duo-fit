import type { AchievementDefinition } from '@/constants/achievements'
import { isoDateIn } from '@/lib/dates'
import type { AchievementBook } from '@/lib/achievements'
import type { Challenge, FeedFilter, FeedItem } from '@/types/domain'

/** Uma conquista desbloqueada, como postagem do Feed. */
export type AchievementPost = {
  /** Chave estável da postagem (conquista + dono). */
  id: string
  definition: AchievementDefinition
  /** Quem desbloqueou: id da pessoa, ou null nas conquistas do casal. */
  ownerId: string | null
  unlockedAt: string
}

/** Item do Feed: um check-in ou uma conquista. */
export type FeedEntry = { type: 'check-in'; item: FeedItem } | { type: 'achievement'; post: AchievementPost }

/**
 * Postagens das conquistas desbloqueadas: as do casal (uma só) e as
 * individuais de cada um (a minha e a do parceiro são postagens separadas).
 * As que somam todos os desafios só entram se saíram durante este.
 */
export function buildAchievementPosts(
  book: AchievementBook,
  myId: string,
  partnerId: string | null,
  challenge: Pick<Challenge, 'start_date' | 'timezone'>,
): AchievementPost[] {
  const posts: AchievementPost[] = []
  for (const item of [...book.couple, ...book.duel]) {
    if (item.mine.unlockedAt) {
      posts.push({
        id: item.definition.key,
        definition: item.definition,
        ownerId: null,
        unlockedAt: item.mine.unlockedAt,
      })
    }
  }
  for (const item of book.individual) {
    const owners = [
      { id: myId, status: item.mine },
      { id: partnerId, status: item.partner },
    ]
    for (const owner of owners) {
      if (owner.id && owner.status?.unlockedAt) {
        posts.push({
          id: `${item.definition.key}:${owner.id}`,
          definition: item.definition,
          ownerId: owner.id,
          unlockedAt: owner.status.unlockedAt,
        })
      }
    }
  }
  return posts.filter((post) => isoDateIn(new Date(post.unlockedAt), challenge.timezone) >= challenge.start_date)
}

/** Mesmo filtro do Feed: Meus/Parceiro incluem as do casal; Treinos Juntos, só as do casal. */
export function filterAchievementPosts(
  posts: AchievementPost[],
  filter: FeedFilter,
  myId: string,
  partnerId: string | null,
): AchievementPost[] {
  switch (filter) {
    case 'meus':
      return posts.filter((post) => post.ownerId === null || post.ownerId === myId)
    case 'parceiro':
      return posts.filter((post) => post.ownerId === null || post.ownerId === partnerId)
    case 'juntos':
      return posts.filter((post) => post.ownerId === null)
    default:
      return posts
  }
}

/**
 * Intercala check-ins e conquistas pela data, do mais novo ao mais antigo.
 * O Feed carrega os check-ins aos poucos: enquanto houver mais páginas, só
 * entram as conquistas até o check-in mais antigo já carregado (as outras
 * aparecem no "Carregar mais", no lugar certo da linha do tempo).
 */
export function mergeFeed(checkIns: FeedItem[], posts: AchievementPost[], hasMore: boolean): FeedEntry[] {
  const time = (entry: FeedEntry) =>
    Date.parse(entry.type === 'check-in' ? entry.item.created_at : entry.post.unlockedAt)
  // No mesmo instante, a conquista fica logo acima do check-in que a liberou.
  const rank = (entry: FeedEntry) => (entry.type === 'achievement' ? 0 : 1)

  const oldestLoaded = checkIns.length > 0 ? Date.parse(checkIns[checkIns.length - 1].created_at) : null
  const visiblePosts =
    hasMore && oldestLoaded !== null ? posts.filter((post) => Date.parse(post.unlockedAt) >= oldestLoaded) : posts

  const entries: FeedEntry[] = [
    ...checkIns.map((item): FeedEntry => ({ type: 'check-in', item })),
    ...visiblePosts.map((post): FeedEntry => ({ type: 'achievement', post })),
  ]
  return entries.sort((a, b) => time(b) - time(a) || rank(a) - rank(b))
}
