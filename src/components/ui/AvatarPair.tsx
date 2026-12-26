import { cn } from '@/lib/cn'
import type { MemberWithProfile } from '@/types/domain'
import { Avatar } from './Avatar'

type Props = { members: MemberWithProfile[]; size?: 'sm' | 'md' | 'lg'; className?: string }

/** As fotos de um casal, sobrepostas. */
export function AvatarPair({ members, size = 'sm', className }: Props) {
  return (
    <span className={cn('flex shrink-0 -space-x-3', className)}>
      {members.map((member) => (
        <Avatar
          key={member.user_id}
          name={member.profile.display_name}
          src={member.profile.avatar_url}
          color={member.color}
          size={size}
        />
      ))}
    </span>
  )
}
