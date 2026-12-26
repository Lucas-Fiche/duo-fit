import { cn } from '@/lib/cn'
import type { ChartSeries } from './chartSeries'
import { SeriesDot } from './ChartTooltip'

/** Legenda dos gráficos: bolinha colorida + nome em cor de texto. */
export function SeriesLegend({ series, className }: { series: ChartSeries[]; className?: string }) {
  return (
    <ul className={cn('flex flex-wrap gap-x-3 gap-y-1', className)}>
      {series.map((item) => (
        <li key={item.key} className="inline-flex min-w-0 items-center gap-1.5 font-display font-extrabold text-on-surface">
          <SeriesDot color={item.color} />
          <span className="min-w-0 break-words">{item.name}</span>
        </li>
      ))}
    </ul>
  )
}
