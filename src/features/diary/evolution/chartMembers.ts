import { firstName } from '@/lib/names'
import type { MemberWithProfile } from '@/types/domain'

/** Ordem fixa por cor (coral sempre primeiro): a cor segue a pessoa, não quem lidera. */
export function membersByColor(members: MemberWithProfile[]): MemberWithProfile[] {
  return [...members].sort((a, b) => a.color.localeCompare(b.color))
}

export const memberName = (member: MemberWithProfile) => firstName(member.profile.display_name)
