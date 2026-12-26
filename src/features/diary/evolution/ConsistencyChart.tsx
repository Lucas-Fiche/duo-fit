import { memo, useState } from 'react'
import { PageSection } from '@/components/layout/PageSection'
import { Card, SegmentedControl } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { formatDays } from '@/lib/standings'
import type { WeeklyConsistency } from '@/types/domain'
import { yAxisWidth } from './axisWidth'
import { byColor, personSeries, teamSeries, type ChartSeries } from './chartSeries'
import { DataTable } from './DataTable'
import { SeriesBarChart, type BarChartRow } from './SeriesBarChart'
import { SeriesLegend } from './SeriesLegend'

const WEEKS_SHOWN = 4
const DAYS_IN_WEEK = 7

type ConsistencyChartProps = {
  rows: WeeklyConsistency[]
  currentWeek: number
}

type View = 'casais' | 'pessoas'

/**
 * "Consistência Semanal": dias com treino por semana, nas últimas 4 semanas.
 * Semanas sem treino aparecem com barra zerada. No Duelo entre Casais, dá
 * para ver a soma de cada casal ou cada participante.
 */
export const ConsistencyChart = memo(function ConsistencyChart({ rows, currentWeek }: ConsistencyChartProps) {
  const { challenge, duel } = useChallenge()
  const [view, setView] = useState<View>('casais')
  const byTeam = duel !== null && view === 'casais'
  const people = duel ? duel.teams.flatMap((team) => team.members) : byColor(challenge.members)
  const series = byTeam ? teamSeries(duel.teams) : personSeries(people)

  const firstWeek = Math.max(1, currentWeek - WEEKS_SHOWN + 1)
  const weeks = Array.from({ length: currentWeek - firstWeek + 1 }, (_, i) => firstWeek + i)
  const daysOf = (item: ChartSeries, week: number) =>
    rows
      .filter((row) => row.weekNumber === week && item.userIds.includes(row.userId))
      .reduce((sum, row) => sum + row.activeDays, 0)
  const data = weeks.map(
    (week): BarChartRow => ({
      label: `Sem ${week}`,
      ...Object.fromEntries(series.map((item) => [item.key, daysOf(item, week)])),
    }),
  )

  // Casal: a soma dos dois chega a 14; as marcas vão de 2 em 2 para não apertar.
  const step = byTeam ? 2 : 1
  const ticks = Array.from({ length: DAYS_IN_WEEK + 1 }, (_, i) => i * step)

  return (
    <PageSection title="Consistência Semanal" aside={!duel && <SeriesLegend series={series} />}>
      <Card className="flex flex-col gap-3">
        {duel && (
          <>
            <SegmentedControl
              ariaLabel="Como comparar"
              value={view}
              onChange={setView}
              options={[
                { value: 'casais', label: 'Por casal' },
                { value: 'pessoas', label: 'Por pessoa' },
              ]}
            />
            <SeriesLegend series={series} className="text-label-lg" />
          </>
        )}

        <SeriesBarChart
          data={data}
          series={series}
          ariaLabel={`Gráfico de barras com dias de treino por semana de cada ${byTeam ? 'casal' : 'um'}`}
          maxBarSize={series.length > 2 ? 14 : 24}
          barCategoryGap={series.length > 2 ? '16%' : '28%'}
          yAxis={{
            domain: [0, DAYS_IN_WEEK * step],
            ticks,
            interval: 0,
            width: yAxisWidth(ticks.map(String), 20),
          }}
          formatValue={formatDays}
        />
        {byTeam && (
          <p className="text-body-sm text-on-surface-variant">Soma dos dias em que cada um do casal treinou.</p>
        )}

        <DataTable
          caption="Dias com treino por semana"
          columns={['Semana', ...series.map((item) => item.name)]}
          rows={data.map((entry) => [entry.label, ...series.map((item) => Number(entry[item.key]))])}
        />
      </Card>
    </PageSection>
  )
})
