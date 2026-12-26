import { formatNumber } from '@/constants/activities'
import { firstName } from '@/lib/names'
import type { MemberWithProfile, ScoreboardEntry } from '@/types/domain'

type Props = {
  members: MemberWithProfile[]
  scores: ScoreboardEntry[] | undefined
  /** Bônus de Treino em Casal: sem ele, a soma dos dois não fecharia com o total. */
  bonusPoints: number
  /** Quem está vendo: aparece como "Você", no fim, como se fala. */
  userId: string
}

/** De onde vem a soma do casal: "Ana 60 · Você 55 · bônus 5". */
export function TeamBreakdown({ members, scores, bonusPoints, userId }: Props) {
  const isMe = (member: MemberWithProfile) => member.user_id === userId
  const parts = [...members]
    .sort((a, b) => Number(isMe(a)) - Number(isMe(b)))
    .map((member) => {
      const points = scores?.find((score) => score.userId === member.user_id)?.points ?? 0
      return `${isMe(member) ? 'Você' : firstName(member.profile.display_name)} ${formatNumber(points)}`
    })
  if (bonusPoints > 0) parts.push(`bônus ${formatNumber(bonusPoints)}`)

  return <p className="tabular text-body-sm text-balance text-on-surface-variant">{parts.join(' · ')}</p>
}
