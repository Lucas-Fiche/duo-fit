import { Flame } from 'lucide-react'
import { Avatar } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import { cn } from '@/lib/cn'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import type { MemberWithProfile, ScoreboardEntry } from '@/types/domain'

type Props = {
  member: MemberWithProfile
  score: ScoreboardEntry | undefined
  isMe: boolean
}

/** Metade do placar X1: avatar, nome, pontos e streak de uma pessoa. */
export function PartnerScoreTile({ member, score, isMe }: Props) {
  const styles = PARTNER_STYLES[member.color]
  const firstName = member.profile.display_name.split(' ')[0]
  const streak = score?.currentStreak ?? 0

  return (
    <div className={cn('flex flex-col items-center gap-2 rounded-md p-3 text-center', styles.softBg)}>
      <div className="relative">
        <Avatar name={member.profile.display_name} src={member.profile.avatar_url} color={member.color} size="lg" />
        {isMe && (
          <span className={cn('absolute -right-1 -bottom-1 rounded-full px-1.5 py-0.5 text-label-sm', styles.solid)}>Você</span>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <span className="font-display text-title-md">{firstName}</span>
        <span className={cn('tabular font-display text-display-md', styles.text)}>{formatNumber(score?.points ?? 0)} pts</span>
      </div>
      <span
        className="inline-flex items-center gap-1 rounded-full bg-surface-container-lowest px-2 py-1 text-label-sm"
        title="Sequência de dias ativos"
      >
        <Flame className="size-4 fill-coral-accent text-coral-accent" aria-hidden />
        <span className="tabular">
          {streak} {streak === 1 ? 'dia' : 'dias'}
        </span>
      </span>
    </div>
  )
}
