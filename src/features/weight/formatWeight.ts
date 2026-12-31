import { formatNumber } from '@/lib/format'

/** "76,4 kg", ou "••,• kg" com o peso escondido (o olho da Evolução). */
export function formatWeight(kg: number, hidden: boolean): string {
  return `${hidden ? '••,•' : formatNumber(kg)} kg`
}
