import { Heart, Users, type LucideIcon } from 'lucide-react'
import { COUPLES_DUEL_ENABLED } from '@/lib/env'
import type { ChallengeMode } from '@/types/domain'

type ModeTexts = {
  label: string
  icon: LucideIcon
  /** Fundo e cor do ícone nos cards que listam desafios. */
  iconTone: string
  /** Nome do placar na tela. */
  scoreboard: string
  winnerPrize: string
  /** Critério de desempate, em dias (ver lib/standings.ts). */
  tiebreak: string
}

/** Textos que mudam com a modalidade do desafio. */
export const CHALLENGE_MODES: Record<ChallengeMode, ModeTexts> = {
  couple: {
    label: 'Duelo no Casal',
    icon: Heart,
    iconTone: 'bg-secondary-soft text-secondary',
    scoreboard: 'Placar Competitivo',
    winnerPrize: 'Prêmio do Vencedor',
    tiebreak: 'melhor streak',
  },
  teams: {
    label: 'Duelo entre Casais',
    icon: Users,
    iconTone: 'bg-blue-soft text-blue-accent',
    scoreboard: 'Placar do Duelo',
    winnerPrize: 'Prêmio do Duelo',
    tiebreak: 'mais dias com os dois treinando',
  },
}

const ALL_MODES: ChallengeMode[] = ['couple', 'teams']

/** Modalidades livres: dá para ter um desafio de cada tipo em andamento (o banco confere de novo). */
export function freeModes(ongoing: { mode: ChallengeMode }[]): ChallengeMode[] {
  return ALL_MODES.filter((mode) => !ongoing.some((challenge) => challenge.mode === mode))
}

/** Modalidades livres que esta versão do app deixa criar. */
export function creatableModes(ongoing: { mode: ChallengeMode }[]): ChallengeMode[] {
  return freeModes(ongoing).filter((mode) => mode === 'couple' || COUPLES_DUEL_ENABLED)
}
