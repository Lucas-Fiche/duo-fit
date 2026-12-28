import { memo } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { PageSection } from '@/components/layout/PageSection'
import { Card, IconButton } from '@/components/ui'
import { CHART_COLORS, SERIES_COLORS } from '@/constants/chartColors'
import { formatNumber } from '@/lib/format'
import type { PartnerColor, WeightLog } from '@/types/domain'
import { yAxisWidth } from './axisWidth'
import { ChartTooltip } from './ChartTooltip'
import { DataTable } from './DataTable'
import { formatWeight } from '@/features/weight/formatWeight'

type WeightChartProps = {
  logs: WeightLog[]
  color: PartnerColor
  hideValues: boolean
  onToggleHide: () => void
}

/** "Evolução do Peso": linha única na cor do usuário, com botão de olho para esconder valores. */
export const WeightChart = memo(function WeightChart({ logs, color, hideValues, onToggleHide }: WeightChartProps) {
  const stroke = SERIES_COLORS[color]
  const data = logs.map((log) => ({ label: `S${log.week_number}`, weight: log.weight_kg }))
  const first = logs[0]
  const last = logs.at(-1)
  const delta = first && last && logs.length > 1 ? Math.round((last.weight_kg - first.weight_kg) * 10) / 10 : null
  const formatKg = (value: number) => formatWeight(value, hideValues)

  // Mesmo domínio do eixo (1 kg de folga). Os rótulos podem ter ",5" quando a
  // faixa é estreita, então o maior possível é o topo menos meio quilo (ex.: "101,5").
  const weights = logs.map((log) => log.weight_kg)
  const axisMin = Math.floor(Math.min(...weights) - 1)
  const axisMax = Math.ceil(Math.max(...weights) + 1)
  const axisWidth = yAxisWidth([axisMin, axisMax, axisMax - 0.5].map(formatNumber))

  return (
    <PageSection title="Evolução do Peso">
      <Card className="flex flex-col gap-3">
        <header className="flex items-start justify-between gap-2">
          {last ? (
            <div className="flex flex-col gap-0.5">
              <span className="tabular font-display text-[36px] leading-[40px] font-extrabold text-on-surface">
                {formatKg(last.weight_kg)}
              </span>
              {delta !== null && !hideValues && (
                <span
                  className={
                    delta <= 0
                      ? 'font-display text-label-lg font-extrabold text-success'
                      : 'font-display text-label-lg font-extrabold text-on-surface-variant'
                  }
                >
                  {`${delta > 0 ? '+' : ''}${formatNumber(delta)} kg desde o início`}
                </span>
              )}
            </div>
          ) : (
            <span className="text-body-sm text-on-surface-variant">Registre o peso da semana para ver a curva.</span>
          )}
          <IconButton
            label={hideValues ? 'Mostrar valores do peso' : 'Esconder valores do peso'}
            aria-pressed={hideValues}
            onClick={onToggleHide}
            className="text-on-surface-variant"
          >
            {hideValues ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
          </IconButton>
        </header>

        {data.length > 0 && (
          <>
            <div className="h-44" role="img" aria-label="Gráfico de linha do peso por semana">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                  <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} strokeWidth={1} />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: CHART_COLORS.axisText, fontSize: 11 }}
                    padding={{ left: 12, right: 12 }}
                  />
                  <YAxis
                    // Margem de 1 kg acima e abaixo para a linha não encostar nas bordas.
                    domain={[axisMin, axisMax]}
                    tickLine={false}
                    axisLine={false}
                    width={hideValues ? 8 : axisWidth}
                    tick={hideValues ? false : { fill: CHART_COLORS.axisText, fontSize: 11 }}
                    tickFormatter={(value: number) => formatNumber(value)}
                  />
                  <Tooltip
                    cursor={{ stroke: CHART_COLORS.axisText, strokeWidth: 1, strokeDasharray: '3 3' }}
                    content={({ active, payload, label }) =>
                      active && payload?.[0] ? (
                        <ChartTooltip title={`Semana ${String(label).slice(1)}`}>
                          {formatKg(Number(payload[0].value))}
                        </ChartTooltip>
                      ) : null
                    }
                  />
                  {/* Área com ~10% de opacidade sob a linha. */}
                  <Area
                    type="monotone"
                    dataKey="weight"
                    stroke="none"
                    fill={stroke}
                    fillOpacity={0.1}
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="weight"
                    stroke={stroke}
                    strokeWidth={2}
                    dot={{ r: 4, fill: stroke, stroke: CHART_COLORS.surface, strokeWidth: 2 }}
                    activeDot={{ r: 5, fill: stroke, stroke: CHART_COLORS.surface, strokeWidth: 2 }}
                    isAnimationActive={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            {!hideValues && (
              <DataTable
                caption="Peso por semana"
                columns={['Semana', 'Peso']}
                rows={logs.map((log) => [`S${log.week_number}`, `${formatNumber(log.weight_kg)} kg`])}
              />
            )}
          </>
        )}
      </Card>
    </PageSection>
  )
})
