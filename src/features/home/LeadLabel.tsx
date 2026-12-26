import { Crown } from 'lucide-react'
import { formatNumber } from '@/constants/activities'
import { cn } from '@/lib/cn'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import type { PartnerColor } from '@/types/domain'

type Props = {
  /** Quem está na frente, ou null no empate. */
  leader: { name: string; color: PartnerColor } | null
  lead: number
}

/**
 * Ao lado do título do placar: quem lidera e a vantagem, texto com ícone na cor
 * de quem lidera (mesmo acabamento do "✓ No ritmo" da Meta Cooperativa).
 */
export function LeadLabel({ leader, lead }: Props) {
  const base = 'inline-flex max-w-full items-center gap-1 font-display text-label-lg font-extrabold whitespace-nowrap'
  if (!leader) return <span className={cn(base, 'text-on-surface-variant')}>Empate</span>
  const points = formatNumber(lead)
  return (
    <span className={cn(base, PARTNER_STYLES[leader.color].text)}>
      <Crown className="size-4 shrink-0" aria-hidden />
      {/* Sem "pts": é a vantagem no placar, não pontos ganhos agora. */}
      {/* Só o nome encolhe (com …) se faltar espaço; ícone e vantagem ficam inteiros. */}
      <span aria-hidden className="min-w-0 truncate">
        {leader.name}
      </span>
      <span aria-hidden className="tabular shrink-0">{`+${points}`}</span>
      <span className="sr-only">
        {leader.name} na frente por {points} {lead === 1 ? 'ponto' : 'pontos'}
      </span>
    </span>
  )
}
