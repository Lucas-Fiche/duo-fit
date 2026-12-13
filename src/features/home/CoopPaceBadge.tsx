import { Check, TrendingUp } from 'lucide-react'
import { Badge } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import type { CoopPace } from '@/lib/coopPace'

/** Selo de ritmo da meta: "No ritmo" ou quantos pontos por dia faltam. */
export function CoopPaceBadge({ pace }: { pace: CoopPace }) {
  if (pace.kind === 'reached') return null
  if (pace.kind === 'on-track') {
    return (
      <Badge tone="success">
        <Check className="size-3" aria-hidden /> No ritmo
      </Badge>
    )
  }
  return (
    <Badge tone="warning">
      <TrendingUp className="size-3" aria-hidden />
      Precisam de ~{formatNumber(pace.pointsPerDay)} {pace.pointsPerDay === 1 ? 'pt' : 'pts'}/dia
    </Badge>
  )
}
