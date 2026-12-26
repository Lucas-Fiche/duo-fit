import { Check, TrendingUp } from 'lucide-react'
import { formatPacePoints, type CoopPace } from '@/lib/coopPace'

/**
 * Ritmo da meta: "No ritmo" ou quantos pontos por dia o casal precisa somar
 * ("Ritmo: 5 pts/dia", curto para caber ao lado do placar em 375px). Texto
 * com ícone, na cor do estado (sem pílula, para não competir com o número).
 * Meta batida: o card mostra "Meta batida" no lugar (nunca "0 pts/dia").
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
    <span
      className="inline-flex items-center gap-1 font-display text-label-lg font-extrabold text-warning"
      title="Pontos por dia que o casal precisa somar para bater a meta"
    >
      <TrendingUp className="size-4" aria-hidden />
      {/* Texto num nó só: dentro do flex, cada pedaço viraria um item separado pelo gap. */}
      <span className="tabular">
        {formatPacePoints(pace.pointsPerDay)}
      </span>
    </span>
  )
}
