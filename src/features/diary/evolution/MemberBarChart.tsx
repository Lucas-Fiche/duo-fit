import type { ReactNode } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type BarShapeProps,
  type XAxisProps,
  type YAxisProps,
} from 'recharts'
import { CHART_COLORS, SERIES_COLORS } from '@/constants/chartColors'
import type { MemberWithProfile } from '@/types/domain'
import { ChartTooltip, SeriesDot } from './ChartTooltip'
import { GlossyBar } from './GlossyBar'
import { memberName } from './chartMembers'

/** Uma linha do gráfico: rótulo do eixo X + um valor por user_id. */
export type MemberBarRow = { label: string } & Record<string, number | string>

type MemberBarChartProps = {
  data: MemberBarRow[]
  /** Já na ordem por cor (ver membersByColor). */
  members: MemberWithProfile[]
  ariaLabel: string
  maxBarSize: number
  barCategoryGap: string
  /** Ajustes de eixo de cada gráfico, por cima do visual comum. */
  xAxis?: Omit<XAxisProps, 'ref'>
  yAxis: Omit<YAxisProps, 'ref'>
  /** Texto do valor no tooltip (ex.: "3 dias", "1,5 L"). */
  formatValue: (value: number) => ReactNode
}

const TICK = { fill: CHART_COLORS.axisText, fontSize: 11 }

/**
 * Barras do casal lado a lado (Consistência Semanal, Hidratação): grade,
 * eixos e tooltip iguais e o acabamento 3D das barras da Home.
 */
export function MemberBarChart({
  data,
  members,
  ariaLabel,
  maxBarSize,
  barCategoryGap,
  xAxis,
  yAxis,
  formatValue,
}: MemberBarChartProps) {
  return (
    <div className="h-44" role="img" aria-label={ariaLabel}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 4, bottom: 0, left: 0 }}
          barGap={2}
          barCategoryGap={barCategoryGap}
        >
          <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} strokeWidth={1} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={TICK} {...xAxis} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={TICK} {...yAxis} />
          <Tooltip
            shared={false}
            cursor={{ fill: CHART_COLORS.grid, fillOpacity: 0.4 }}
            content={({ active, payload }) => {
              const item = payload?.[0]
              const member = members.find((m) => m.user_id === item?.dataKey)
              if (!active || !item || !member) return null
              return (
                <ChartTooltip title={String(item.payload?.label ?? '')}>
                  <span className="inline-flex items-center gap-1.5">
                    <SeriesDot color={SERIES_COLORS[member.color]} />
                    {memberName(member)}: {formatValue(Number(item.value))}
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
              maxBarSize={maxBarSize}
              // Acabamento 3D das barras da Home (topo em cápsula, relevo e brilho).
              shape={(props: BarShapeProps) => <GlossyBar {...props} />}
              isAnimationActive={false}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
