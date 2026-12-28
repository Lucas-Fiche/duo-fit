import { supabase } from '@/lib/supabase'

/** Já concluí (ou pulei) o tutorial? Sem linha = ainda não. */
export async function getOnboardingCompleted(userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('user_settings')
    .select('onboarding_completed')
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw error
  return data?.onboarding_completed ?? false
}

/**
 * Marca o tutorial como visto. Sem upsert de propósito: ele também regrava o
 * user_id quando a linha existe, e o banco só deixa alterar as outras colunas.
 */
export async function saveOnboardingCompleted(userId: string): Promise<void> {
  const seen = { onboarding_completed: true, updated_at: new Date().toISOString() }
  const updated = await supabase.from('user_settings').update(seen).eq('user_id', userId).select('user_id')
  if (updated.error) throw updated.error
  if (updated.data.length > 0) return
  // Primeira vez: a conta ainda não tem linha.
  const { error } = await supabase.from('user_settings').insert({ user_id: userId, ...seen })
  if (error) throw error
}
