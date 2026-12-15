import { supabase } from '@/lib/supabase'

/** Um check-in de Meta de Água: quem, em que dia e quanto bebeu. */
export type WaterLog = { userId: string; date: string; ml: number }

/** Todos os check-ins de água do desafio (dos dois), para a aba Evolução. */
export async function getWaterLogs(challengeId: string): Promise<WaterLog[]> {
  const { data, error } = await supabase
    .from('check_ins')
    .select('user_id, local_date, water_ml')
    .eq('challenge_id', challengeId)
    .eq('kind', 'activity')
    .not('water_ml', 'is', null)
    .order('local_date')
  if (error) throw error
  return data.map((row) => ({ userId: row.user_id, date: row.local_date, ml: row.water_ml ?? 0 }))
}
