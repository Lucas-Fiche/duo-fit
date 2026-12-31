/**
 * Utilitários de data.
 *
 * O banco grava datas "locais" (YYYY-MM-DD) no fuso do desafio. Aqui
 * replicamos a mesma conta no navegador para exibir "42 dias restantes" etc.
 */

const DEFAULT_TIMEZONE = 'America/Sao_Paulo'

// Criar um Intl.DateTimeFormat é caro e "hoje" é lido a cada render:
// guardamos um formatador por fuso.
const isoDateFormatters = new Map<string, Intl.DateTimeFormat>()

/** Instante → YYYY-MM-DD num fuso (o locale en-CA já formata assim). */
export function isoDateIn(date: Date, timezone: string): string {
  let formatter = isoDateFormatters.get(timezone)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-CA', { timeZone: timezone })
    isoDateFormatters.set(timezone, formatter)
  }
  return formatter.format(date)
}

/** Data de hoje (YYYY-MM-DD) num fuso específico. */
export function todayIn(timezone = DEFAULT_TIMEZONE): string {
  return isoDateIn(new Date(), timezone)
}

/** Converte YYYY-MM-DD em Date (meio-dia UTC, para evitar pulo de fuso). */
function parseIsoDate(isoDate: string): Date {
  return new Date(`${isoDate}T12:00:00Z`)
}

/** "dez" → "Dez", "seg" → "Seg" (os nomes curtos do pt-BR vêm em minúsculas). */
function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** Nome curto do mês ou do dia da semana, sem o ponto ("dez." → "Dez"). */
function shortName(date: Date, part: 'month' | 'weekday'): string {
  return capitalize(date.toLocaleDateString('pt-BR', { [part]: 'short', timeZone: 'UTC' }).replace('.', ''))
}

/** Soma n dias (negativo subtrai) a uma data YYYY-MM-DD. */
export function addDays(isoDate: string, days: number): string {
  const date = parseIsoDate(isoDate)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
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
  return `${capitalize(weekday)}, ${d.getUTCDate()} ${shortName(d, 'month')}`
}

/** "Seg 14" (eixo dos gráficos). */
export function formatWeekdayDay(isoDate: string): string {
  const d = parseIsoDate(isoDate)
  return `${shortName(d, 'weekday')} ${d.getUTCDate()}`
}

/** "07:45" no fuso do desafio. */
export function formatTime(isoDateTime: string, timezone = DEFAULT_TIMEZONE): string {
  return new Date(isoDateTime).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: timezone })
}

/** "Hoje, 07:45" · "Ontem, 18:20" · "12 Dez, 09:10" (fuso do desafio). */
export function formatRelativeDateTime(isoDateTime: string, timezone = DEFAULT_TIMEZONE): string {
  const date = isoDateIn(new Date(isoDateTime), timezone)
  const diff = daysBetween(date, todayIn(timezone))
  const time = formatTime(isoDateTime, timezone)
  if (diff === 0) return `Hoje, ${time}`
  if (diff === 1) return `Ontem, ${time}`
  const d = parseIsoDate(date)
  return `${d.getUTCDate()} ${shortName(d, 'month')}, ${time}`
}

/** "14/12" (dia e mês) de um instante, no fuso do desafio. De outro ano: "14/12/25". */
export function formatDayMonth(isoDateTime: string, timezone = DEFAULT_TIMEZONE): string {
  const isThisYear = isoDateIn(new Date(isoDateTime), timezone).slice(0, 4) === todayIn(timezone).slice(0, 4)
  return new Date(isoDateTime).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: isThisYear ? undefined : '2-digit',
    timeZone: timezone,
  })
}
