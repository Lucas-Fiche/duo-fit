import type { RewardOption } from '@/types/domain'

/** Cards de recompensa oferecidos na criação do desafio. */
export const PRESET_REWARDS: RewardOption[] = [
  { id: 'sushi', emoji: '🍣', title: 'Jantar Sushi', isCustom: false },
  { id: 'massagem', emoji: '💆', title: 'Massagem Relaxante', isCustom: false },
  { id: 'cinema', emoji: '🎬', title: 'Noite de Cinema', isCustom: false },
  { id: 'pizza', emoji: '🍕', title: 'Rodízio de Pizza', isCustom: false },
]

/**
 * Emojis do seletor rápido da "Nova recompensa" (issue #6). O navegador não
 * deixa abrir o teclado de emojis do celular, então oferecemos uma grade.
 */
export const REWARD_EMOJIS = [
  '🍣',
  '🍕',
  '🍔',
  '🌮',
  '🍝',
  '🍦',
  '🍰',
  '🍫',
  '🍷',
  '🥂',
  '🍺',
  '☕',
  '🎬',
  '🍿',
  '🎮',
  '🎤',
  '🎵',
  '💆',
  '🧖',
  '💅',
  '🛍️',
  '👟',
  '🎁',
  '💐',
  '💌',
  '✈️',
  '🏖️',
  '⛺',
  '🏆',
  '❤️',
]

/** Emoji usado quando a pessoa não escolhe nenhum. */
export const DEFAULT_REWARD_EMOJI = '🎁'
