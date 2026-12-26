import type { AchievementKey } from '@/constants/achievements'
import type { PartnerColor } from '@/types/domain'

/** Uma pessoa (ou casal, no Duelo entre Casais) no rodapé do card: nome e pontos no desafio. */
export type SharePlayer = { name: string; points: number; color: PartnerColor }

/** O que o card 9:16 mostra. Fica num arquivo leve: o desenho em si só carrega ao compartilhar. */
export type ShareCardContent = {
  /** Faixa do topo, ex.: "Conquista desbloqueada". */
  kicker: string
  title: string
  subtitle?: string
  /** Medalha da conquista (versão em alta) ou a dupla comemorando com o troféu. */
  art: { kind: 'medal'; key: AchievementKey } | { kind: 'mascot' }
  /** Nome do arquivo (sem extensão), ex.: "duofit-conquista-imparavel". */
  fileName: string
}

export type ShareCardInput = ShareCardContent & {
  challengeName: string
  /** Meu lado primeiro. */
  players: SharePlayer[]
  /** Linha extra no rodapé do card, ex.: "Juntos: 440 / 440 pts". */
  totalLine?: string
}

export type ShareOutcome = 'shared' | 'downloaded' | 'cancelled'
