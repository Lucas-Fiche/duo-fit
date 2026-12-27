import type { ChallengeReward, RewardKind, RewardOption } from '@/types/domain'

/** O prêmio de quem vence ('x1' é o nome interno) ou o da Meta Cooperativa ('coop'). */
export function rewardOf(rewards: ChallengeReward[], kind: RewardKind): ChallengeReward | undefined {
  return rewards.find((reward) => reward.kind === kind)
}

/** Imagens de prêmio do app (src/assets/rewards/). */
export type RewardArtKey =
  | 'cafe'
  | 'cinema'
  | 'cozinha'
  | 'drinks'
  | 'jantar'
  | 'massagem'
  | 'pizza'
  | 'presente'
  | 'sorvete'
  | 'sushi'
  | 'viagem'

/**
 * As imagens que dá para escolher na "Nova recompensa". O banco continua
 * guardando um emoji: aqui ele é só o código da imagem, nunca aparece na tela.
 */
export const REWARD_ICONS: { art: RewardArtKey; emoji: string; label: string }[] = [
  { art: 'presente', emoji: '🎁', label: 'Presente' },
  { art: 'jantar', emoji: '🍽️', label: 'Jantar' },
  { art: 'sushi', emoji: '🍣', label: 'Sushi' },
  { art: 'pizza', emoji: '🍕', label: 'Pizza' },
  { art: 'cozinha', emoji: '🍳', label: 'Comida caseira' },
  { art: 'cafe', emoji: '☕', label: 'Café da manhã' },
  { art: 'sorvete', emoji: '🍦', label: 'Sorvete' },
  { art: 'drinks', emoji: '🍹', label: 'Drinks' },
  { art: 'massagem', emoji: '💆', label: 'Spa' },
  { art: 'cinema', emoji: '🎬', label: 'Cinema' },
  { art: 'viagem', emoji: '✈️', label: 'Viagem' },
]

/** Emoji usado quando a pessoa não escolhe nenhuma imagem. */
export const DEFAULT_REWARD_EMOJI = '🎁'

/**
 * Prêmios antigos, de quando dava para escolher qualquer emoji: cada um vira a
 * imagem mais parecida. O que não está aqui (tênis, flores, jogos…) é presente.
 */
const OLD_EMOJIS: Partial<Record<RewardArtKey, string[]>> = {
  jantar: ['🍔', '🌮', '🍝'],
  sorvete: ['🍰', '🍫'],
  drinks: ['🍷', '🥂', '🍺'],
  massagem: ['🧖', '💅'],
  cinema: ['🍿'],
  viagem: ['🏖️', '⛺'],
}

/** Sem o seletor de variação: "🍽️" e "🍽" são o mesmo emoji. */
const bare = (emoji: string) => emoji.replaceAll('\uFE0F', '')

const ART_BY_EMOJI = new Map<string, RewardArtKey>([
  ...REWARD_ICONS.map(({ art, emoji }) => [bare(emoji), art] as const),
  ...Object.entries(OLD_EMOJIS).flatMap(([art, emojis]) => emojis.map((e) => [bare(e), art as RewardArtKey] as const)),
])

/** Qual imagem mostrar para o emoji guardado no prêmio. */
export function rewardArtOf(emoji: string): RewardArtKey {
  return ART_BY_EMOJI.get(bare(emoji)) ?? 'presente'
}

/** Cards de recompensa oferecidos na criação do desafio. */
export const PRESET_REWARDS: RewardOption[] = [
  { id: 'sushi', emoji: '🍣', title: 'Jantar Sushi', isCustom: false },
  { id: 'massagem', emoji: '💆', title: 'Massagem Relaxante', isCustom: false },
  { id: 'cinema', emoji: '🎬', title: 'Noite de Cinema', isCustom: false },
  { id: 'pizza', emoji: '🍕', title: 'Rodízio de Pizza', isCustom: false },
]
