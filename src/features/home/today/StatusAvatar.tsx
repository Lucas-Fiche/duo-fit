import { Check, Clock, Shield } from 'lucide-react'
import { Avatar } from '@/components/ui'
import { cn } from '@/lib/cn'
import type { MemberWithProfile } from '@/types/domain'

/** Como está o dia da pessoa: treinou, ainda não ou de Day Off. */
export type DayState = 'done' | 'pending' | 'dayOff'

const BADGES = {
  done: { Icon: Check, colors: 'bg-success text-white', strokeWidth: 4 },
  pending: { Icon: Clock, colors: 'bg-surface-container-high text-on-surface-variant', strokeWidth: 3 },
  dayOff: { Icon: Shield, colors: 'bg-tertiary text-white', strokeWidth: 3 },
}

/** Foto da pessoa (ou as iniciais) com o status do dia no canto. O selo é decorativo: o texto da linha já diz o status. */
export function StatusAvatar({ member, state }: { member: MemberWithProfile; state: DayState }) {
  const { Icon, colors, strokeWidth } = BADGES[state]
  return (
    <span className="relative flex shrink-0">
      <Avatar name={member.profile.display_name} src={member.profile.avatar_url} color={member.color} size="md" />
      <span
        aria-hidden
        className={cn(
          'absolute -right-1.5 -bottom-1 flex size-[22px] items-center justify-center rounded-full border-2 border-surface-container-lowest',
          colors,
        )}
      >
        <Icon className="size-3" strokeWidth={strokeWidth} />
      </span>
    </span>
  )
}
