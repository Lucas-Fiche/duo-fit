import { Flame } from 'lucide-react'
import { Avatar } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import { cn } from '@/lib/cn'
import { firstName } from '@/lib/names'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import type { MemberWithProfile, ScoreboardEntry } from '@/types/domain'

type Props = {
  member: MemberWithProfile
  score: ScoreboardEntry | undefined
  isMe: boolean
}

/**
 * Metade do placar X1. Hierarquia no estilo Apple Fitness: o número de
 * pontos é o elemento mais forte do card; avatar e nome identificam; o
 * streak fica discreto embaixo.
 */
export function PartnerScoreTile({ member, score, isMe }: Props) {
  const styles = PARTNER_STYLES[member.color]
  const streak = score?.currentStreak ?? 0

  return (
    <div className={cn('flex flex-col items-center gap-3 rounded-2xl border-2 border-b-4 px-3 pt-4 pb-3 text-center', styles.tile)}>
      <Avatar name={member.profile.display_name} src={member.profile.avatar_url} color={member.color} size="lg" />

      <div className="flex flex-col items-center">
        <span className="font-display text-title-md tracking-tight text-on-surface">{firstName(member.profile.display_name)}</span>
        {isMe && <span className={cn('font-display text-label-sm font-extrabold', styles.text)}>Você</span>}
      </div>

      <p className={cn('flex flex-col items-center leading-none', styles.text)}>
        <span className="tabular font-display text-[44px] leading-[44px] font-extrabold">
          {formatNumber(score?.points ?? 0)}
        </span>
        <span className="mt-1 font-display text-label-lg font-extrabold tracking-wide uppercase opacity-80">pts</span>
      </p>

      <span
        className="inline-flex items-center gap-1 font-display text-label-lg font-extrabold text-on-surface-variant"
        title="Sequência de dias ativos"
      >
        {/* Chama apagada (cinza) quando a sequência está zerada. */}
        <Flame
          className={cn('size-4', streak > 0 ? 'fill-coral-accent text-coral-accent' : 'text-outline')}
          aria-hidden
        />
        <span className="tabular">{`${streak} ${streak === 1 ? 'dia seguido' : 'dias seguidos'}`}</span>
      </span>
    </div>
  )
}
