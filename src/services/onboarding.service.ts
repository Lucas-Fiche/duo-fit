import type { PostgrestError } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'

// Tabela ainda não criada no banco (migration não rodada): a API responde
// PGRST205 (tabela fora do cache do PostgREST) ou 42P01 (tabela inexistente).
const MISSING_TABLE = new Set(['PGRST205', '42P01'])
const isMissingTable = (error: PostgrestError) => MISSING_TABLE.has(error.code)

/**
 * Já concluí (ou pulei) o tutorial? Sem linha = ainda não.
 * Devolve null quando a tabela não existe: o app segue só com o registro
 * local, sem travar a entrada. Erros de rede são lançados (a tela não abre
 * o tutorial e tenta de novo na próxima vez).
 */
export async function getOnboardingCompleted(userId: string): Promise<boolean | null> {
  const { data, error } = await supabase
    .from('user_settings')
    .select('onboarding_completed')
    .eq('user_id', userId)
    .maybeSingle()
  if (error) {
    if (isMissingTable(error)) return null
    throw error
  }
  return data?.onboarding_completed ?? false
}

/**
 * Marca o tutorial como visto. Sem upsert de propósito: ele também regrava o
 * user_id quando a linha existe, e o banco só deixa alterar as outras colunas.
 */
export async function saveOnboardingCompleted(userId: string): Promise<void> {
  const seen = { onboarding_completed: true, updated_at: new Date().toISOString() }
  const updated = await supabase.from('user_settings').update(seen).eq('user_id', userId).select('user_id')
  if (updated.error) {
    if (isMissingTable(updated.error)) return
    throw updated.error
  }
  if (updated.data.length > 0) return
  // Primeira vez: a conta ainda não tem linha.
  const { error } = await supabase.from('user_settings').insert({ user_id: userId, ...seen })
  if (error) throw error
}
