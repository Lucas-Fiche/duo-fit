// Largura média de um caractere dos rótulos do eixo (DM Sans 11px; dígitos, vírgula e ponto).
const CHAR_PX = 6.8
// O recharts reserva o tracinho (6px) + respiro (2px) à direita do texto, mesmo sem desenhar o tracinho.
const TICK_GAP = 10

/**
 * Largura do <YAxis> para caber o maior rótulo inteiro (ex.: "100,5",
 * "1.250"). Com largura fixa pequena, o recharts corta o começo do texto
 * ("100,5" virava "00,5").
 */
export function yAxisWidth(labels: string[], minWidth = 24): number {
  const longest = Math.max(0, ...labels.map((label) => label.length))
  return Math.max(minWidth, Math.ceil(longest * CHAR_PX) + TICK_GAP)
}
