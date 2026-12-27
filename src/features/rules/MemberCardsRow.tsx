import { Shield } from 'lucide-react'
import { Avatar } from '@/components/ui'
import { cn } from '@/lib/cn'
import { plural } from '@/lib/format'
import { firstName } from '@/lib/names'
import type { MemberWithProfile } from '@/types/domain'

type MemberCardsRowProps = {
  member: MemberWithProfile
  cardsLeft: number
  totalCards: number
  isMe: boolean
}

/** Saldo de Days Off de uma pessoa: número grande "2/3" + um escudo por Day Off (cheio = disponível). */
export function MemberCardsRow({ member, cardsLeft, totalCards, isMe }: MemberCardsRowProps) {
  const name = firstName(member.profile.display_name)
  const label = plural(cardsLeft, 'Day Off restante', 'Days Off restantes')

  return (
    <li className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
      <Avatar name={member.profile.display_name} src={member.profile.avatar_url} color={member.color} size="sm" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="truncate font-display text-title-md tracking-tight text-on-surface">
          {isMe ? `${name} (você)` : name}
        </span>
        <span aria-hidden className="flex gap-1">
          {Array.from({ length: totalCards }, (_, index) => (
            <Shield
              key={index}
              className={cn('size-4', index < cardsLeft ? 'fill-tertiary text-tertiary' : 'text-outline-variant')}
            />
          ))}
        </span>
      </div>
      <div className="flex flex-col items-end">
        <span className="tabular font-display text-[26px] leading-[28px] font-extrabold text-tertiary">
          {cardsLeft}
          <span className="text-title-md text-on-surface-variant">/{totalCards}</span>
        </span>
        <span className="text-body-sm text-on-surface-variant">{label}</span>
      </div>
    </li>
  )
}
