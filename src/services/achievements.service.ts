import { supabase } from '@/lib/supabase'

/** Uma linha da função get_achievements (userId null = conquista do casal). */
export type AchievementRow = {
  key: string
  userId: string | null
  progress: number
  target: number
  unlockedAt: string | null
}

/**
 * Progresso das conquistas do desafio. Tudo é calculado no banco a partir
 * dos check-ins, cutucadas e da meta (não existe tabela de conquistas).
 */
export async function getAchievements(challengeId: string): Promise<AchievementRow[]> {
  const { data, error } = await supabase.rpc('get_achievements', { p_challenge_id: challengeId })
  if (error) throw error
  return data.map((row) => ({
    key: row.achievement_key,
    userId: row.user_id,
    progress: Number(row.progress),
    target: Number(row.target),
    unlockedAt: row.unlocked_at,
  }))
}
