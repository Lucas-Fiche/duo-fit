import { supabase } from '@/lib/supabase'
import type { CheckIn } from '@/types/domain'
import { removeCheckInPhoto, uploadCheckInPhoto } from './storage.service'

/** Todos os check-ins do casal no dia (para "Concluído hoje" e Status de Hoje). */
export async function getCheckInsOfDay(challengeId: string, date: string): Promise<CheckIn[]> {
  const { data, error } = await supabase
    .from('check_ins')
    .select('*')
    .eq('challenge_id', challengeId)
    .eq('local_date', date)
    .order('created_at')
  if (error) throw error
  return data
}

/** Atividade + modalidade de um check-in (para "Mais frequentes"). */
export type RecentModality = Pick<CheckIn, 'activity_id' | 'modality_name' | 'created_at'>

/** Meus últimos check-ins de atividade no desafio (só o necessário para contar as modalidades). */
export async function getMyRecentModalities(
  challengeId: string,
  userId: string,
  limit = 60,
): Promise<RecentModality[]> {
  const { data, error } = await supabase
    .from('check_ins')
    .select('activity_id, modality_name, created_at')
    .eq('challenge_id', challengeId)
    .eq('user_id', userId)
    .eq('kind', 'activity')
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data
}

export type ActivityCheckInInput = {
  challengeId: string
  userId: string
  activityId: string
  /** Modalidade escolhida na categoria de treino ("Funcional"); null em hábitos e atividades antigas. */
  modalityName?: string | null
  /** 1 a 5 nos treinos; null nos hábitos (Dieta, Água…). */
  effort: number | null
  caption: string
  trainedTogether: boolean
  /** Foto já comprimida (ou null para atividades sem comprovação). */
  photo: File | null
  /** Meta de Água: total bebido (ml). null nas outras atividades. */
  waterMl?: number | null
}

/**
 * Publica um check-in de atividade.
 * 1) sobe a foto; 2) grava o check-in. Pontos, data e validações (limite
 * diário, foto obrigatória) são decididos pelo trigger no banco.
 * Se o passo 2 falhar, apaga a foto para não deixar arquivo órfão.
 */
export async function createActivityCheckIn(input: ActivityCheckInInput): Promise<CheckIn> {
  const photoPath = input.photo ? await uploadCheckInPhoto(input.challengeId, input.userId, input.photo) : null

  const { data, error } = await supabase
    .from('check_ins')
    .insert({
      challenge_id: input.challengeId,
      user_id: input.userId,
      kind: 'activity',
      activity_id: input.activityId,
      // Só manda a modalidade nas categorias: nos hábitos o banco usa o nome da atividade.
      ...(input.modalityName && { modality_name: input.modalityName.trim() }),
      effort: input.effort,
      caption: input.caption.trim() || null,
      trained_together: input.trainedTogether,
      photo_path: photoPath,
      // Só manda a coluna na água: o banco já zera water_ml nas outras atividades.
      ...(input.waterMl != null && { water_ml: input.waterMl }),
    })
    .select()
    .single()

  if (error) {
    if (photoPath) await removeCheckInPhoto(photoPath)
    throw error
  }
  return data
}

/**
 * Remove um check-in do próprio usuário (só com o desafio em andamento).
 * O banco ajusta placar, treino junto e Day Off; depois o app apaga a foto
 * do Storage (melhor esforço: se o arquivo já não existir, a remoção vale).
 */
export async function deleteCheckIn(checkInId: string): Promise<void> {
  const { data: photoPath, error } = await supabase.rpc('delete_check_in', { p_check_in_id: checkInId })
  if (error) throw error
  if (photoPath) await removeCheckInPhoto(photoPath).catch(() => undefined)
}

/** Ativa um Day Off (sempre por ação manual do usuário). */
export async function activateDayOff(input: { challengeId: string; userId: string; reason: string }): Promise<CheckIn> {
  const { data, error } = await supabase
    .from('check_ins')
    .insert({
      challenge_id: input.challengeId,
      user_id: input.userId,
      kind: 'day_off',
      day_off_reason: input.reason.trim() || null,
    })
    .select()
    .single()
  if (error) throw error
  return data
}
