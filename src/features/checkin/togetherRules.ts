import type { CheckIn } from '@/types/domain'

/**
 * Issue #2: se o parceiro já registrou a MESMA atividade hoje, o toggle
 * "Treinamos juntos hoje?" fica travado no mesmo valor que ele marcou:
 *   parceiro marcou solo  → travado desligado;
 *   parceiro marcou junto → travado ligado.
 * O banco recusa a combinação oposta (trigger check_ins_before_insert).
 * Retorna null quando o parceiro ainda não registrou essa atividade hoje.
 */
export function getPartnerTogetherLock(partnerCheckIns: CheckIn[], activityId: string): 'solo' | 'together' | null {
  const same = partnerCheckIns.find((checkIn) => checkIn.kind === 'activity' && checkIn.activity_id === activityId)
  if (!same) return null
  return same.trained_together ? 'together' : 'solo'
}
