import { supabase } from '@/lib/supabase'

/** Um check-in de Meta de Água: quem, em que dia e quanto bebeu. */
export type WaterLog = { userId: string; date: string; ml: number }

/**
 * Check-ins de água do meu casal, para a aba Evolução. Os litros ficam em
 * check_in_details, que a RLS não mostra ao casal adversário.
 */
export async function getWaterLogs(challengeId: string): Promise<WaterLog[]> {
  const { data, error } = await supabase
    .from('check_ins')
    .select('user_id, local_date, details:check_in_details!inner(water_ml)')
    .eq('challenge_id', challengeId)
    .not('details.water_ml', 'is', null)
    .order('local_date')
  if (error) throw error
  return data.map((row) => ({ userId: row.user_id, date: row.local_date, ml: row.details.water_ml ?? 0 }))
}
