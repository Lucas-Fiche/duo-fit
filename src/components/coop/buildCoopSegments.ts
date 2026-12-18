import { COOP_FILL, PARTNER_FILL } from '@/components/ui/progressStyles'
import { firstName } from '@/lib/names'
import type { MemberWithProfile, ScoreboardEntry } from '@/types/domain'
import type { CoopSegment } from './CoopProgressBar'

/**
 * Fatias da barra: um por parceiro (na cor dele, na ordem de entrada no
 * desafio, para a cor nunca trocar de lugar) + o bônus de Treino Junto.
 */
export function buildCoopSegments(
  members: MemberWithProfile[],
  scores: ScoreboardEntry[] | undefined,
  bonusPoints: number,
): CoopSegment[] {
  const memberSegments = members.map((member) => ({
    key: member.user_id,
    label: firstName(member.profile.display_name),
    // Fatia da meta = tudo que a pessoa somou (inclui check-ins extras da mesma categoria).
    points: scores?.find((score) => score.userId === member.user_id)?.coopPoints ?? 0,
    color: PARTNER_FILL[member.color],
  }))
  return [
    ...memberSegments,
    { key: 'bonus', label: 'Bônus Juntos', shortLabel: 'Bônus', points: bonusPoints, color: COOP_FILL },
  ]
}
