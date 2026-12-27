/** 2 → "2", 0.5 → "0,5" (padrão brasileiro) */
export function formatNumber(value: number): string {
  return value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })
}

/** Unidade dos pontos: "pt" até 1,5; "pts" a partir de 2. */
export function pointsUnit(points: number): string {
  return points >= 2 ? 'pts' : 'pt'
}

/** "+2 pts", "+1 pt", "+0,5 pt" */
export function formatPoints(points: number): string {
  return `+${formatNumber(points)} ${pointsUnit(points)}`
}

/** plural(1, 'dia', 'dias') → "1 dia"; com 12, "12 dias". */
export function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`
}

/** "1 dia" · "12 dias" */
export function formatDays(days: number): string {
  return plural(days, 'dia', 'dias')
}
