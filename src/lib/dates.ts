/**
 * Utilitários de data.
 *
 * O banco grava datas "locais" (YYYY-MM-DD) no fuso do desafio. Aqui
 * replicamos a mesma conta no navegador para exibir "42 dias restantes" etc.
 */

const DEFAULT_TIMEZONE = 'America/Sao_Paulo'

/** Data de hoje (YYYY-MM-DD) num fuso específico. */
export function todayIn(timezone = DEFAULT_TIMEZONE): string {
  // O locale en-CA formata como YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone: timezone }).format(new Date())
}

/** Converte YYYY-MM-DD em Date (meio-dia UTC, para evitar pulo de fuso). */
function parseIsoDate(isoDate: string): Date {
  return new Date(`${isoDate}T12:00:00Z`)
}

/** Diferença em dias entre duas datas YYYY-MM-DD (b - a). */
export function daysBetween(a: string, b: string): number {
  const ms = parseIsoDate(b).getTime() - parseIsoDate(a).getTime()
  return Math.round(ms / 86_400_000)
}

/** "14/12/2026" */
export function formatDateBR(isoDate: string): string {
  return parseIsoDate(isoDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' })
}

/** "Sábado, 12 Dez" */
export function formatWeekdayShort(isoDate: string): string {
  const d = parseIsoDate(isoDate)
  const weekday = d.toLocaleDateString('pt-BR', { weekday: 'long', timeZone: 'UTC' })
  const day = d.getUTCDate()
  const month = d.toLocaleDateString('pt-BR', { month: 'short', timeZone: 'UTC' }).replace('.', '')
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
  return `${cap(weekday)}, ${day} ${cap(month)}`
}

/** "07:45" no fuso do desafio. */
export function formatTime(isoDateTime: string, timezone = DEFAULT_TIMEZONE): string {
  return new Date(isoDateTime).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: timezone })
}

/** "Hoje, 07:45" · "Ontem, 18:20" · "12 Dez, 09:10" (fuso do desafio). */
export function formatRelativeDateTime(isoDateTime: string, timezone = DEFAULT_TIMEZONE): string {
  const date = new Intl.DateTimeFormat('en-CA', { timeZone: timezone }).format(new Date(isoDateTime))
  const diff = daysBetween(date, todayIn(timezone))
  const time = formatTime(isoDateTime, timezone)
  if (diff === 0) return `Hoje, ${time}`
  if (diff === 1) return `Ontem, ${time}`
  const d = new Date(`${date}T12:00:00Z`)
  const month = d.toLocaleDateString('pt-BR', { month: 'short', timeZone: 'UTC' }).replace('.', '')
  return `${d.getUTCDate()} ${month.charAt(0).toUpperCase() + month.slice(1)}, ${time}`
}

/** "14/12" (dia e mês) de um instante, no fuso do desafio. */
export function formatDayMonth(isoDateTime: string, timezone = DEFAULT_TIMEZONE): string {
  return new Date(isoDateTime).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: timezone })
}
