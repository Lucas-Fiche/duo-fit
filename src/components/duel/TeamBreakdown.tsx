import { formatNumber } from '@/constants/activities'
import { cn } from '@/lib/cn'
import { firstName } from '@/lib/names'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import type { MemberWithProfile, PartnerColor, ScoreboardEntry } from '@/types/domain'

type Props = {
  color: PartnerColor
  members: MemberWithProfile[]
  scores: ScoreboardEntry[] | undefined
  /** Bônus de Treino em Casal: sem ele, a soma dos dois não fecharia com o total. */
  bonusPoints: number
  /** Quem está vendo: aparece como "Você", por último. */
  userId: string
}

/** De onde vem a soma do casal: uma linha por pessoa e, se houver, a do bônus. */
export function TeamBreakdown({ color, members, scores, bonusPoints, userId }: Props) {
  const isMe = (member: MemberWithProfile) => member.user_id === userId
  const rows = [...members]
    .sort((a, b) => Number(isMe(a)) - Number(isMe(b)))
    .map((member) => ({
      key: member.user_id,
      label: isMe(member) ? 'Você' : firstName(member.profile.display_name),
      points: scores?.find((score) => score.userId === member.user_id)?.points ?? 0,
    }))
  if (bonusPoints > 0) rows.push({ key: 'bonus', label: 'Bônus', points: bonusPoints })

  return (
    <ul className="mt-1.5 w-full space-y-1 border-t border-on-surface/10 pt-2.5">
      {rows.map(({ key, label, points }) => (
        <li key={key} className="flex items-center justify-between gap-2 text-xs leading-snug">
          <span className="flex min-w-0 items-center gap-1.5 font-medium text-on-surface-variant">
            <span aria-hidden className={cn('size-1.5 shrink-0 rounded-full', PARTNER_STYLES[color].solid)} />
            <span className="truncate">{label}</span>
          </span>
          <span className="tabular shrink-0 font-bold text-on-surface">{formatNumber(points)}</span>
        </li>
      ))}
    </ul>
  )
}
