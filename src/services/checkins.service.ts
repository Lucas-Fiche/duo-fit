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

/** Linha enviada ao banco. Pontos, data e validações são decididos pelo trigger. */
function toActivityRow(input: ActivityCheckInInput, photoPath: string | null) {
  return {
    challenge_id: input.challengeId,
    user_id: input.userId,
    kind: 'activity' as const,
    activity_id: input.activityId,
    // Só manda a modalidade nas categorias: nos hábitos o banco usa o nome da atividade.
    ...(input.modalityName && { modality_name: input.modalityName.trim() }),
    effort: input.effort,
    caption: input.caption.trim() || null,
    trained_together: input.trainedTogether,
    photo_path: photoPath,
    // Só manda a coluna na água: o banco já zera water_ml nas outras atividades.
    ...(input.waterMl != null && { water_ml: input.waterMl }),
  }
}

/** O mesmo check-in no outro desafio: só muda o que é próprio de lá. */
export type SharedIn = Pick<ActivityCheckInInput, 'challengeId' | 'activityId' | 'trainedTogether'>

/**
 * Publica um check-in de atividade, num desafio ou nos dois (`sharedIn`).
 * 1) sobe a foto (uma cópia na pasta de cada desafio: só os membros dele a
 * leem); 2) grava. Nos dois, o banco grava tudo ou nada. Se algo falhar, apaga
 * as fotos para não deixar arquivo órfão. Devolve um check-in por desafio.
 */
export async function createActivityCheckIn(
  input: ActivityCheckInInput,
  sharedIn: SharedIn | null = null,
): Promise<CheckIn[]> {
  const inputs = sharedIn ? [input, { ...input, ...sharedIn }] : [input]
  const { photo } = input
  const uploads = await Promise.allSettled(
    inputs.map(({ challengeId, userId }) => (photo ? uploadCheckInPhoto(challengeId, userId, photo) : null)),
  )
  const paths = uploads.map((upload) => (upload.status === 'fulfilled' ? upload.value : null))
  const removePhotos = () => Promise.all(paths.map((path) => path && removeCheckInPhoto(path)))

  const failed = uploads.find((upload) => upload.status === 'rejected')
  if (failed) {
    await removePhotos()
    throw failed.reason
  }

  const [main, twin] = inputs.map((item, index) => toActivityRow(item, paths[index]))
  const { data, error } = twin
    ? await supabase.rpc('publish_check_in_twice', { p_main: main, p_twin: twin })
    : await supabase.from('check_ins').insert(main).select()

  if (error) {
    await removePhotos()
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

/** Remove o check-in dos dois desafios em que foi publicado (tudo ou nada). */
export async function deleteCheckInTwice(checkInId: string): Promise<void> {
  const { data: photoPaths, error } = await supabase.rpc('delete_check_in_twice', { p_check_in_id: checkInId })
  if (error) throw error
  await Promise.all(photoPaths.map((path) => removeCheckInPhoto(path).catch(() => undefined)))
}

type DayOffInput = { challengeId: string; userId: string; reason: string; /** Usa um Day Off lá também. */ alsoIn: string | null }

/** Ativa um Day Off (sempre por ação manual do usuário), num desafio ou nos dois. */
export async function activateDayOff({ challengeId, userId, reason, alsoIn }: DayOffInput): Promise<CheckIn[]> {
  const row = {
    challenge_id: challengeId,
    user_id: userId,
    kind: 'day_off' as const,
    day_off_reason: reason.trim() || null,
  }
  const { data, error } = alsoIn
    ? await supabase.rpc('publish_check_in_twice', { p_main: row, p_twin: { ...row, challenge_id: alsoIn } })
    : await supabase.from('check_ins').insert(row).select()
  if (error) throw error
  return data
}
