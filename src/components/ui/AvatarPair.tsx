import { cn } from '@/lib/cn'
import type { MemberWithProfile } from '@/types/domain'
import { Avatar } from './Avatar'

type Props = {
  members: MemberWithProfile[]
  size?: 'sm' | 'md' | 'lg' | 'duel'
  /** A primeira foto fica por cima (ex.: quem fez o check-in). Sem isso, a última cobre a anterior. */
  firstOnTop?: boolean
  className?: string
}

/** As fotos de um casal, sobrepostas. */
export function AvatarPair({ members, size = 'sm', firstOnTop, className }: Props) {
  return (
    <span className={cn('isolate flex shrink-0', size === 'duel' ? '-space-x-5' : '-space-x-3', className)}>
      {members.map((member, i) => (
        <Avatar
          key={member.user_id}
          name={member.profile.display_name}
          src={member.profile.avatar_url}
          color={member.color}
          size={size}
          className={cn(firstOnTop && i === 0 && 'z-10')}
        />
      ))}
    </span>
  )
}
