/**
 * Emojis de reação permitidos. Precisam ser idênticos aos do CHECK da
 * tabela reactions (o ❤️ inclui o caractere invisível U+FE0F).
 */
export const REACTION_EMOJIS = ['🔥', '👏', '💪', '❤️'] as const
export type ReactionEmoji = (typeof REACTION_EMOJIS)[number]
