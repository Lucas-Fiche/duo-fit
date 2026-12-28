import { findWorkoutCategory } from '@/constants/activityCatalog'
import { normalizeText } from '@/lib/text'
import type { Activity, CheckIn } from '@/types/domain'

/**
 * O que a pessoa escolheu no Novo Check-in:
 *   - categoria de treino → a categoria (activity) + a modalidade ("Funcional");
 *   - hábito ou atividade antiga → só a atividade (modality = null; o banco
 *     grava o nome da própria atividade como modalidade).
 */
export type CheckInChoice = { activity: Activity; modality: string | null }

/** Categoria de treino com lista de modalidades (desafios criados por categorias). */
export function isWorkoutCategory(activity: Activity): boolean {
  return findWorkoutCategory(activity.category_key) !== undefined
}

/** Nome que vai para o check-in (igual ao que o banco grava em modality_name). */
export function choiceName(choice: CheckInChoice): string {
  return choice.modality ?? choice.activity.name
}

/** Chave de "atividade + modalidade", sem acentos nem maiúsculas (igual ao limite do banco). */
export function modalityKey(activityId: string, name: string): string {
  return `${activityId}:${normalizeText(name)}`
}

/** Resumo do MEU dia: o que já pontuou no placar e quais modalidades já fiz. */
export type MyDay = {
  /** Categorias/hábitos com check-in hoje (já pontuaram no placar). */
  scoredActivityIds: Set<string>
  /** Modalidades já registradas hoje (não podem repetir). */
  doneModalities: Set<string>
}

export function summarizeMyDay(myCheckIns: CheckIn[], activities: Activity[]): MyDay {
  const nameOf = (activityId: string) => activities.find((activity) => activity.id === activityId)?.name ?? ''
  const scoredActivityIds = new Set<string>()
  const doneModalities = new Set<string>()
  for (const checkIn of myCheckIns) {
    if (checkIn.kind !== 'activity' || !checkIn.activity_id) continue
    scoredActivityIds.add(checkIn.activity_id)
    doneModalities.add(modalityKey(checkIn.activity_id, checkIn.modality_name ?? nameOf(checkIn.activity_id)))
  }
  return { scoredActivityIds, doneModalities }
}

export function isChoiceDone(choice: CheckInChoice, day: MyDay): boolean {
  return day.doneModalities.has(modalityKey(choice.activity.id, choiceName(choice)))
}

/**
 * Hábitos e atividades antigas valem 1x por dia: depois do check-in, a
 * opção inteira fica "Feito hoje". Categorias nunca ficam bloqueadas (outra
 * modalidade ainda vale para a Meta do Casal, para o Treino Junto e para o Diário).
 */
export function isActivityDone(activity: Activity, day: MyDay): boolean {
  return !isWorkoutCategory(activity) && day.scoredActivityIds.has(activity.id)
}

/** Este check-in ainda pontua no placar? (1º da categoria no dia). */
export function scoresToday(choice: CheckInChoice, day: MyDay): boolean {
  return !day.scoredActivityIds.has(choice.activity.id)
}
