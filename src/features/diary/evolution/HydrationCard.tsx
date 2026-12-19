import { memo } from 'react'
import { PageSection } from '@/components/layout/PageSection'
import { Card, ErrorMessage, Skeleton } from '@/components/ui'
import { CHART_COLORS, SERIES_COLORS } from '@/constants/chartColors'
import { formatLiters } from '@/constants/water'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useWaterLogs } from '@/hooks/useDiary'
import { useChallengeTiming } from '@/hooks/useChallengeToday'
import { formatWeekdayDay } from '@/lib/dates'
import { getErrorMessage } from '@/lib/errors'
import type { MemberWithProfile } from '@/types/domain'
import { memberName, membersByColor } from './chartMembers'
import { SeriesDot } from './ChartTooltip'
import { DataTable } from './DataTable'
import { MemberBarChart } from './MemberBarChart'
import { summarizeWater, type WaterMemberSummary } from './waterStats'

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** Total, média e dias de meta de uma pessoa. */
function MemberWaterTile({ member, summary }: { member: MemberWithProfile; summary: WaterMemberSummary }) {
  return (
    <div className="flex flex-col gap-1 rounded-md border-2 border-stroke bg-surface-container-low p-3">
      <span className="inline-flex items-center gap-1.5 font-display text-label-lg font-extrabold text-on-surface">
        <SeriesDot color={SERIES_COLORS[member.color]} />
        <span className="truncate">{memberName(member)}</span>
      </span>
      <span className="tabular font-display text-[26px] leading-[30px] font-extrabold tracking-tight text-on-surface">
        {formatLiters(summary.totalMl)}
      </span>
      <span className="tabular text-body-sm text-on-surface-variant">Média {formatLiters(summary.avgMl)}/dia</span>
      <span className="tabular text-body-sm text-on-surface-variant">
        {plural(summary.goalDays, 'dia', 'dias')} com meta batida
      </span>
    </div>
  )
}

/**
 * "Hidratação no Desafio 💧" (só aparece se o desafio tem Meta de Água):
 * totais lado a lado e barras de litros por dia nos últimos 7 dias.
 */
export const HydrationCard = memo(function HydrationCard() {
  const { challenge } = useChallenge()
  const timing = useChallengeTiming()
  const waterLogs = useWaterLogs()
  const members = membersByColor(challenge.members)

  if (waterLogs.isLoading) return <Skeleton className="h-96 rounded-2xl" />
  if (waterLogs.error) return <ErrorMessage message={getErrorMessage(waterLogs.error)} />

  const { members: summaries, days } = summarizeWater(
    waterLogs.data ?? [],
    members.map((member) => member.user_id),
    { startDate: challenge.start_date, endDate: challenge.end_date, today: timing.today },
  )
  const data = days.map((day) => ({
    label: formatWeekdayDay(day.date),
    ...Object.fromEntries(members.map((member) => [member.user_id, day.byUser[member.user_id] / 1000])),
  }))
  // Teto do eixo: o maior dia arredondado para cima (mínimo 3 L).
  const maxLiters = Math.max(3, ...days.flatMap((day) => Object.values(day.byUser).map((ml) => Math.ceil(ml / 1000))))

  return (
    <PageSection title="Hidratação no Desafio 💧">
      <Card className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          {members.map((member, index) => (
            <MemberWaterTile key={member.user_id} member={member} summary={summaries[index]} />
          ))}
        </div>

        {days.length > 0 && (
          <div className="flex flex-col gap-2">
            <span className="font-display text-label-lg font-extrabold text-on-surface">Últimos 7 dias</span>
            <MemberBarChart
              data={data}
              members={members}
              ariaLabel="Gráfico de barras com litros de água por dia de cada um"
              maxBarSize={16}
              barCategoryGap="24%"
              xAxis={{ interval: 0, tick: { fill: CHART_COLORS.axisText, fontSize: 10 } }}
              yAxis={{
                domain: [0, maxLiters],
                tickCount: maxLiters + 1,
                tickFormatter: (value: number) => `${value} L`,
                width: 30,
              }}
              formatValue={(liters) => (liters > 0 ? `${formatLiters(liters * 1000)} bebidos` : 'sem registro')}
            />
            <DataTable
              caption="Litros de água por dia"
              columns={['Dia', ...members.map(memberName)]}
              rows={days.map((day) => [
                formatWeekdayDay(day.date),
                ...members.map((member) => formatLiters(day.byUser[member.user_id])),
              ])}
            />
          </div>
        )}
      </Card>
    </PageSection>
  )
})
