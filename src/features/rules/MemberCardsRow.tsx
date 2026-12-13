import { Shield } from 'lucide-react'
import { Avatar } from '@/components/ui'
import { cn } from '@/lib/cn'
import type { MemberWithProfile } from '@/types/domain'

type MemberCardsRowProps = {
  member: MemberWithProfile
  cardsLeft: number
  totalCards: number
  isMe: boolean
}

/** Saldo de Days Off de uma pessoa: "2 / 3" + um escudo por Day Off (cheio = disponível). */
export function MemberCardsRow({ member, cardsLeft, totalCards, isMe }: MemberCardsRowProps) {
  const name = member.profile.display_name.split(' ')[0]
  const label = cardsLeft === 1 ? '1 Day Off restante' : `${cardsLeft} Days Off restantes`

  return (
    <li className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
      <Avatar name={member.profile.display_name} src={member.profile.avatar_url} color={member.color} size="sm" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-baseline justify-between gap-2">
          <span className="truncate text-label-lg text-on-surface">{isMe ? `${name} (você)` : name}</span>
          <span className="tabular font-display text-title-md text-on-surface">
            {cardsLeft}/{totalCards}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span aria-hidden className="flex gap-1">
            {Array.from({ length: totalCards }, (_, index) => (
              <Shield
                key={index}
                className={cn(
                  'size-4',
                  index < cardsLeft ? 'fill-tertiary text-tertiary' : 'text-outline-variant',
                )}
              />
            ))}
          </span>
          <span className="text-body-sm text-on-surface-variant">{label}</span>
        </div>
      </div>
    </li>
  )
}
