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

/** Até aqui, um escudo por Day Off; acima disso a fileira espremeria o nome. */
const MAX_SHIELDS = 5

/** Saldo de Days Off de uma pessoa: um escudo por Day Off (cheio = disponível) ou, se forem muitos, "7/10" com um só. */
export function MemberCardsRow({ member, cardsLeft, totalCards, isMe }: MemberCardsRowProps) {
  const name = firstName(member.profile.display_name)

  return (
    <li className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
      <Avatar name={member.profile.display_name} src={member.profile.avatar_url} color={member.color} size="sm" />
      <span className="min-w-0 flex-1 truncate font-display text-title-md tracking-tight text-on-surface">
        {isMe ? `${name} (Você)` : name}
      </span>
      <span
        role="img"
        aria-label={`${cardsLeft} de ${plural(totalCards, 'Day Off', 'Days Off')}`}
        className="flex shrink-0 items-center gap-1.5"
      >
        {totalCards > MAX_SHIELDS ? (
          <>
            <ShieldIcon filled={cardsLeft > 0} />
            <span className="tabular font-display text-title-md text-tertiary">
              {cardsLeft}/{totalCards}
            </span>
          </>
        ) : (
          Array.from({ length: totalCards }, (_, index) => <ShieldIcon key={index} filled={index < cardsLeft} />)
        )}
      </span>
    </li>
  )
}

function ShieldIcon({ filled }: { filled: boolean }) {
  return <Shield className={cn('size-5', filled ? 'fill-tertiary text-tertiary' : 'text-outline-variant')} />
}
