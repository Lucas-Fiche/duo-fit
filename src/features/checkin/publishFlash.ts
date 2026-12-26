import { formatPoints } from '@/constants/activities'

type PublishedCheckIn = {
  points: number
  isWater: boolean
  together: boolean
  /** A categoria já pontuou no placar hoje. */
  repeatedCategory: boolean
  /** Duelo entre Casais: sem Meta do Casal, a categoria repetida não soma nada. */
  isDuel: boolean
  /** Publicado também no outro desafio (cada um com os próprios pontos). */
  inBoth: boolean
}

/** Mensagem que aparece na Home depois de publicar o check-in. */
export function publishFlash({ points, isWater, together, repeatedCategory, isDuel, inBoth }: PublishedCheckIn): string {
  if (inBoth) {
    if (isWater) return 'Meta de água batida nos dois desafios! 💧'
    return together ? 'Treino de vocês dois publicado nos dois desafios! 🤝' : 'Check-in publicado nos dois desafios!'
  }
  const pts = formatPoints(points)
  if (isWater) return `Meta de água batida! 💧 ${pts}`
  if (repeatedCategory && isDuel) return together ? 'Treino de vocês dois publicado! 🤝' : 'Check-in publicado!'
  if (together) return `Treino de vocês dois publicado! 🤝 ${pts}`
  if (repeatedCategory) return `Check-in publicado! ${pts} para a Meta do Casal 💜`
  return `Check-in publicado! ${pts}`
}
