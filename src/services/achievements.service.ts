import { supabase } from '@/lib/supabase'

/** Uma linha do Livro (userId null = conquista do casal). */
export type AchievementRow = {
  key: string
  userId: string | null
  /** Progresso no desafio da tela. */
  progress: number
  /** Null: a medalha é minha, mas este desafio não a disputa. */
  target: number | null
  /** Quantas vezes já ganhou, somando todos os desafios. */
  times: number
  firstUnlockedAt: string | null
  lastUnlockedAt: string | null
  /** Minha e ainda não comemorada. */
  isNew: boolean
  /** Momentos em que saiu durante o desafio da tela (viram postagem no Feed). */
  inChallenge: string[]
}

/**
 * O Livro de Conquistas: progresso no desafio + medalhas de sempre. O banco
 * grava na hora o que acabou de ser conquistado (tabela user_achievements).
 */
export async function getAchievementBook(challengeId: string): Promise<AchievementRow[]> {
  const { data, error } = await supabase.rpc('get_achievement_book', { p_challenge_id: challengeId })
  // Banco ainda sem a migration 20261231070000: o Livro segue como antes, por desafio.
  if (error?.code === 'PGRST202') return getChallengeAchievements(challengeId)
  if (error) throw error
  return data.map((row) => ({
    key: row.achievement_key,
    userId: row.user_id,
    progress: Number(row.progress),
    target: row.target === null ? null : Number(row.target),
    times: row.times,
    firstUnlockedAt: row.first_unlocked_at,
    lastUnlockedAt: row.last_unlocked_at,
    isNew: row.is_new,
    inChallenge: row.in_challenge,
  }))
}

async function getChallengeAchievements(challengeId: string): Promise<AchievementRow[]> {
  const { data, error } = await supabase.rpc('get_achievements', { p_challenge_id: challengeId })
  if (error) throw error
  return data.map((row) => ({
    key: row.achievement_key,
    userId: row.user_id,
    progress: Number(row.progress),
    target: Number(row.target),
    times: row.unlocked_at ? 1 : 0,
    firstUnlockedAt: row.unlocked_at,
    lastUnlockedAt: row.unlocked_at,
    isNew: false,
    inChallenge: row.unlocked_at ? [row.unlocked_at] : [],
  }))
}

/** Comemoração fechada: não aparece de novo, nem em outro aparelho. */
export async function markAchievementSeen(key: string): Promise<void> {
  const { error } = await supabase.rpc('mark_achievement_seen', { p_key: key })
  if (error) throw error
}
