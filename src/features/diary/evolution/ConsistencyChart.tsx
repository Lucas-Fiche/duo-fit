import { memo } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, type BarShapeProps } from 'recharts'
import { PageSection } from '@/components/layout/PageSection'
import { Card } from '@/components/ui'
import { CHART_COLORS, SERIES_COLORS } from '@/constants/chartColors'
import { useChallenge } from '@/contexts/ChallengeContext'
import { firstName } from '@/lib/names'
import type { MemberWithProfile, WeeklyConsistency } from '@/types/domain'
import { ChartTooltip, SeriesDot } from './ChartTooltip'
import { DataTable } from './DataTable'
import { GlossyBar } from './GlossyBar'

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
  // Ordem fixa por cor (coral sempre primeiro): a cor segue a pessoa, não quem lidera.
  const members = [...challenge.members].sort((a, b) => a.color.localeCompare(b.color))

  const firstWeek = Math.max(1, currentWeek - WEEKS_SHOWN + 1)
  const weeks = Array.from({ length: currentWeek - firstWeek + 1 }, (_, i) => firstWeek + i)
  const data = weeks.map((week) => {
    const entry: Record<string, number | string> = { label: `Sem ${week}` }
    for (const member of members) {
      entry[member.user_id] =
        rows.find((row) => row.weekNumber === week && row.userId === member.user_id)?.activeDays ?? 0
    }
    return entry
  })

  const memberName = (member: MemberWithProfile) => firstName(member.profile.display_name)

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
        <div className="h-44" role="img" aria-label="Gráfico de barras com dias de treino por semana de cada um">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: 0 }} barGap={2} barCategoryGap="28%">
              <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} strokeWidth={1} />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tick={{ fill: CHART_COLORS.axisText, fontSize: 11 }}
              />
              <YAxis
                domain={[0, 7]}
                ticks={[0, 1, 2, 3, 4, 5, 6, 7]}
                allowDecimals={false}
                interval={0}
                tickLine={false}
                axisLine={false}
                width={20}
                tick={{ fill: CHART_COLORS.axisText, fontSize: 11 }}
              />
              <Tooltip
                shared={false}
                cursor={{ fill: CHART_COLORS.grid, fillOpacity: 0.4 }}
                content={({ active, payload }) => {
                  const item = payload?.[0]
                  const member = members.find((m) => m.user_id === item?.dataKey)
                  if (!active || !item || !member) return null
                  const days = Number(item.value)
                  return (
                    <ChartTooltip title={String(item.payload?.label ?? '')}>
                      <span className="inline-flex items-center gap-1.5">
                        <SeriesDot color={SERIES_COLORS[member.color]} />
                        {memberName(member)}: {days} {days === 1 ? 'dia' : 'dias'}
                      </span>
                    </ChartTooltip>
                  )
                }}
              />
              {members.map((member) => (
                <Bar
                  key={member.user_id}
                  dataKey={member.user_id}
                  name={memberName(member)}
                  fill={SERIES_COLORS[member.color]}
                  maxBarSize={24}
                  // Acabamento 3D das barras da Home (topo em cápsula, relevo e brilho).
                  shape={(props: BarShapeProps) => <GlossyBar {...props} />}
                  isAnimationActive={false}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>

        <DataTable
          caption="Dias com treino por semana"
          columns={['Semana', ...members.map(memberName)]}
          rows={data.map((entry) => [String(entry.label), ...members.map((member) => Number(entry[member.user_id]))])}
        />
      </Card>
    </PageSection>
  )
})
