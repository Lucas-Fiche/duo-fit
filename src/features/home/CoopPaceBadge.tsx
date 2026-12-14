import { Check, TrendingUp } from 'lucide-react'
import { formatNumber } from '@/constants/activities'
import type { CoopPace } from '@/lib/coopPace'

/**
 * Ritmo da meta: "No ritmo" ou quantos pontos por dia faltam. Texto com
 * ícone, na cor do estado (sem pílula, para não competir com o número).
 */
export function CoopPaceBadge({ pace }: { pace: CoopPace }) {
  if (pace.kind === 'reached') return null
  if (pace.kind === 'on-track') {
    return (
      <span className="inline-flex items-center gap-1 font-display text-label-lg font-extrabold text-success">
        <Check className="size-4" aria-hidden /> No ritmo
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 font-display text-label-lg font-extrabold text-warning">
      <TrendingUp className="size-4" aria-hidden />
      {/* Texto num nó só: dentro do flex, cada pedaço viraria um item separado pelo gap. */}
      <span className="tabular">
        {`Precisam de ~${formatNumber(pace.pointsPerDay)} ${pace.pointsPerDay === 1 ? 'pt' : 'pts'}/dia`}
      </span>
    </span>
  )
}
