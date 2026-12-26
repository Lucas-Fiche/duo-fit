import type { ChallengeMode } from '@/types/domain'

type ModeTexts = {
  label: string
  winnerPrize: string
  /** Critério de desempate, em dias (ver lib/standings.ts). */
  tiebreak: string
}

/** Textos que mudam com a modalidade do desafio. */
export const CHALLENGE_MODES: Record<ChallengeMode, ModeTexts> = {
  couple: { label: 'Duelo no Casal', winnerPrize: 'Prêmio do Vencedor', tiebreak: 'melhor streak' },
  teams: {
    label: 'Duelo entre Casais',
    winnerPrize: 'Prêmio do Duelo',
    tiebreak: 'mais dias com os dois treinando',
  },
}
