import { memo } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { PageSection } from '@/components/layout/PageSection'
import { Card, ErrorMessage, Skeleton } from '@/components/ui'
import { CHART_COLORS, SERIES_COLORS } from '@/constants/chartColors'
import { formatLiters } from '@/constants/water'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useWaterLogs } from '@/hooks/useDiary'
import { useChallengeTiming } from '@/hooks/useChallengeToday'
import { getErrorMessage } from '@/lib/errors'
import { firstName } from '@/lib/names'
import type { MemberWithProfile } from '@/types/domain'
import { ChartTooltip, SeriesDot } from './ChartTooltip'
import { DataTable } from './DataTable'
import { summarizeWater, type WaterMemberSummary } from './waterStats'

/** "Seg 14" para o eixo do gráfico. */
function shortDay(isoDate: string): string {
  const date = new Date(`${isoDate}T12:00:00Z`)
  const weekday = date.toLocaleDateString('pt-BR', { weekday: 'short', timeZone: 'UTC' }).replace('.', '')
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)} ${date.getUTCDate()}`
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** Total, média e dias de meta de uma pessoa. */
function MemberWaterTile({ member, summary }: { member: MemberWithProfile; summary: WaterMemberSummary }) {
  return (
    <div className="flex flex-col gap-1 rounded-md border-2 border-stroke bg-surface-container-low p-3">
      <span className="inline-flex items-center gap-1.5 font-display text-label-lg font-extrabold text-on-surface">
        <SeriesDot color={SERIES_COLORS[member.color]} />
        <span className="truncate">{firstName(member.profile.display_name)}</span>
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
  // Ordem fixa por cor (coral primeiro): a cor segue a pessoa.
  const members = [...challenge.members].sort((a, b) => a.color.localeCompare(b.color))

  if (waterLogs.isLoading) return <Skeleton className="h-96 rounded-2xl" />
  if (waterLogs.error) return <ErrorMessage message={getErrorMessage(waterLogs.error)} />

  const { members: summaries, days } = summarizeWater(
    waterLogs.data ?? [],
    members.map((member) => member.user_id),
    { startDate: challenge.start_date, endDate: challenge.end_date, today: timing.today },
  )
  const data = days.map((day) => ({
    label: shortDay(day.date),
    ...Object.fromEntries(members.map((member) => [member.user_id, day.byUser[member.user_id] / 1000])),
  }))
  const memberName = (member: MemberWithProfile) => firstName(member.profile.display_name)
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
            <div className="h-44" role="img" aria-label="Gráfico de barras com litros de água por dia de cada um">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: 0 }} barGap={2} barCategoryGap="24%">
                  <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} strokeWidth={1} />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    interval={0}
                    tick={{ fill: CHART_COLORS.axisText, fontSize: 10 }}
                  />
                  <YAxis
                    domain={[0, maxLiters]}
                    allowDecimals={false}
                    tickCount={maxLiters + 1}
                    tickFormatter={(value: number) => `${value} L`}
                    tickLine={false}
                    axisLine={false}
                    width={30}
                    tick={{ fill: CHART_COLORS.axisText, fontSize: 11 }}
                  />
                  <Tooltip
                    shared={false}
                    cursor={{ fill: CHART_COLORS.grid, fillOpacity: 0.4 }}
                    content={({ active, payload }) => {
                      const item = payload?.[0]
                      const member = members.find((m) => m.user_id === item?.dataKey)
                      if (!active || !item || !member) return null
                      const liters = Number(item.value)
                      return (
                        <ChartTooltip title={String(item.payload?.label ?? '')}>
                          <span className="inline-flex items-center gap-1.5">
                            <SeriesDot color={SERIES_COLORS[member.color]} />
                            {memberName(member)}: {liters > 0 ? formatLiters(liters * 1000) : 'sem registro'}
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
                      maxBarSize={16}
                      radius={[4, 4, 0, 0]}
                      isAnimationActive={false}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
            <DataTable
              caption="Litros de água por dia"
              columns={['Dia', ...members.map(memberName)]}
              rows={days.map((day) => [
                shortDay(day.date),
                ...members.map((member) => formatLiters(day.byUser[member.user_id])),
              ])}
            />
          </div>
        )}
      </Card>
    </PageSection>
  )
})
