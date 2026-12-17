import { normalizeText } from '@/lib/text'
import type { CheckIn } from '@/types/domain'
import { choiceName, type CheckInChoice } from './selection'

/**
 * Se o parceiro já registrou a MESMA modalidade hoje (ex.: Pilates), o
 * toggle "Treinamos juntos hoje?" fica travado no mesmo valor que ele marcou:
 *   parceiro marcou solo  → travado desligado;
 *   parceiro marcou junto → travado ligado.
 * Outra modalidade da mesma categoria fica livre (Pilates solo de manhã e
 * Yoga juntos à noite). O banco recusa a combinação oposta (trigger
 * check_ins_before_insert). Retorna null quando o parceiro ainda não
 * registrou essa modalidade hoje.
 */
export function getPartnerTogetherLock(partnerCheckIns: CheckIn[], choice: CheckInChoice): 'solo' | 'together' | null {
  const name = normalizeText(choiceName(choice))
  const same = partnerCheckIns.find(
    (checkIn) =>
      checkIn.kind === 'activity' &&
      checkIn.activity_id === choice.activity.id &&
      normalizeText(checkIn.modality_name ?? choice.activity.name) === name,
  )
  if (!same) return null
  return same.trained_together ? 'together' : 'solo'
}
