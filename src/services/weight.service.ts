import { supabase } from '@/lib/supabase'
import type { WeightLog } from '@/types/domain'

/** Minhas pesagens no desafio, em ordem de semana (o peso é privado: a RLS só devolve as minhas). */
export async function getMyWeightLogs(challengeId: string, userId: string): Promise<WeightLog[]> {
  const { data, error } = await supabase
    .from('weight_logs')
    .select('*')
    .eq('challenge_id', challengeId)
    .eq('user_id', userId)
    .order('week_number')
  if (error) throw error
  return data.map((log) => ({ ...log, weight_kg: Number(log.weight_kg) }))
}

type SaveWeightInput = {
  challengeId: string
  userId: string
  weightKg: number
  /** Pesagem desta semana, se já existir (aí apenas corrigimos o valor). */
  existingLogId: string | null
}

/**
 * Registra o peso da semana. A semana (S1, S2…) é calculada pelo banco.
 * Se já existe registro nesta semana, atualiza só o valor (é a única
 * coluna que o usuário tem permissão de alterar).
 */
export async function saveWeeklyWeight({ challengeId, userId, weightKg, existingLogId }: SaveWeightInput): Promise<void> {
  const { error } = existingLogId
    ? await supabase.from('weight_logs').update({ weight_kg: weightKg }).eq('id', existingLogId)
    : await supabase.from('weight_logs').insert({ challenge_id: challengeId, user_id: userId, weight_kg: weightKg })
  if (error) throw error
}
