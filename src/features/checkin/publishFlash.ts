import { formatPoints } from '@/constants/activities'

type PublishedCheckIn = {
  points: number
  isWater: boolean
  together: boolean
  /** A categoria já pontuou no X1 hoje: soma só para a Meta do Casal. */
  coopOnly: boolean
}

/** Mensagem que aparece na Home depois de publicar o check-in. */
export function publishFlash({ points, isWater, together, coopOnly }: PublishedCheckIn): string {
  const pts = formatPoints(points)
  if (isWater) return `Meta de água batida! 💧 ${pts}`
  if (together) return `Treino de vocês dois publicado! 🤝 ${pts}`
  if (coopOnly) return `Check-in publicado! ${pts} para a Meta do Casal 💜`
  return `Check-in publicado! ${pts}`
}
