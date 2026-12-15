import { daysBetween } from '@/lib/dates'
import type { WaterLog } from '@/services/water.service'

const CHART_DAYS = 7

/** Soma n dias a uma data YYYY-MM-DD. */
function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export type WaterMemberSummary = { userId: string; totalMl: number; avgMl: number; goalDays: number }

type Period = { startDate: string; endDate: string; today: string }

/**
 * Números do card de Hidratação:
 *  - total e dias com meta batida (cada check-in de água = meta batida);
 *  - média por dia = total ÷ dias do desafio já corridos (inclui hoje);
 *  - os últimos 7 dias (até hoje, ou até o fim do desafio) para o gráfico.
 */
export function summarizeWater(logs: WaterLog[], userIds: string[], { startDate, endDate, today }: Period) {
  const lastDay = today < endDate ? today : endDate
  const daysElapsed = Math.max(0, daysBetween(startDate, lastDay) + 1)

  const members: WaterMemberSummary[] = userIds.map((userId) => {
    const mine = logs.filter((log) => log.userId === userId)
    const totalMl = mine.reduce((sum, log) => sum + log.ml, 0)
    return { userId, totalMl, avgMl: daysElapsed > 0 ? totalMl / daysElapsed : 0, goalDays: mine.length }
  })

  // Datas YYYY-MM-DD comparam certo como texto.
  const weekStart = addDays(lastDay, -(CHART_DAYS - 1))
  const firstChartDay = weekStart > startDate ? weekStart : startDate
  const chartLength = Math.max(0, daysBetween(firstChartDay, lastDay) + 1)
  const days = Array.from({ length: chartLength }, (_, i) => {
    const date = addDays(firstChartDay, i)
    const byUser = Object.fromEntries(
      userIds.map((userId) => [
        userId,
        logs.filter((log) => log.userId === userId && log.date === date).reduce((sum, log) => sum + log.ml, 0),
      ]),
    )
    return { date, byUser }
  })

  return { members, days, daysElapsed }
}
