import { supabase } from '@/lib/supabase'

/**
 * Dados privados do usuário (hoje só o peso para a meta de água).
 * A tabela private_profiles tem RLS: só o próprio usuário lê e grava,
 * o parceiro nunca vê.
 */
export async function getMyWeight(userId: string): Promise<number | null> {
  const { data, error } = await supabase
    .from('private_profiles')
    .select('weight_kg')
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw error
  return data?.weight_kg ?? null
}

export async function saveMyWeight(userId: string, weightKg: number | null): Promise<void> {
  const { error } = await supabase
    .from('private_profiles')
    .upsert({ user_id: userId, weight_kg: weightKg, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })
  if (error) throw error
}
