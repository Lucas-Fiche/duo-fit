import { memo } from 'react'
import { PageSection } from '@/components/layout/PageSection'
import { Card } from '@/components/ui'
import { SERIES_COLORS } from '@/constants/chartColors'
import { useChallenge } from '@/contexts/ChallengeContext'
import type { WeeklyConsistency } from '@/types/domain'
import { memberName, membersByColor } from './chartMembers'
import { SeriesDot } from './ChartTooltip'
import { DataTable } from './DataTable'
import { MemberBarChart, type MemberBarRow } from './MemberBarChart'

const WEEKS_SHOWN = 4

type ConsistencyChartProps = {
  rows: WeeklyConsistency[]
  currentWeek: number
}

/**
 * "Consistência Semanal": dias com treino por semana, casal lado a lado,
 * nas últimas 4 semanas. Semanas sem treino aparecem com barra zerada.
 */
export const ConsistencyChart = memo(function ConsistencyChart({ rows, currentWeek }: ConsistencyChartProps) {
  const { challenge } = useChallenge()
  const members = membersByColor(challenge.members)

  const firstWeek = Math.max(1, currentWeek - WEEKS_SHOWN + 1)
  const weeks = Array.from({ length: currentWeek - firstWeek + 1 }, (_, i) => firstWeek + i)
  const data = weeks.map((week) => {
    const entry: MemberBarRow = { label: `Sem ${week}` }
    for (const member of members) {
      entry[member.user_id] =
        rows.find((row) => row.weekNumber === week && row.userId === member.user_id)?.activeDays ?? 0
    }
    return entry
  })

  return (
    <PageSection
      title="Consistência Semanal"
      aside={
        // Legenda: bolinha colorida + nome em cor de texto.
        <ul className="flex gap-3">
          {members.map((member) => (
            <li
              key={member.user_id}
              className="inline-flex items-center gap-1.5 font-display font-extrabold text-on-surface"
            >
              <SeriesDot color={SERIES_COLORS[member.color]} />
              {memberName(member)}
            </li>
          ))}
        </ul>
      }
    >
      <Card className="flex flex-col gap-3">
        <MemberBarChart
          data={data}
          members={members}
          ariaLabel="Gráfico de barras com dias de treino por semana de cada um"
          maxBarSize={24}
          barCategoryGap="28%"
          yAxis={{ domain: [0, 7], ticks: [0, 1, 2, 3, 4, 5, 6, 7], interval: 0, width: 20 }}
          formatValue={(days) => `${days} ${days === 1 ? 'dia' : 'dias'}`}
        />

        <DataTable
          caption="Dias com treino por semana"
          columns={['Semana', ...members.map(memberName)]}
          rows={data.map((entry) => [String(entry.label), ...members.map((member) => Number(entry[member.user_id]))])}
        />
      </Card>
    </PageSection>
  )
})
