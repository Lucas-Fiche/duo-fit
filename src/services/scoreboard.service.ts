import { supabase } from '@/lib/supabase'
import type { CoopProgress, ScoreboardEntry } from '@/types/domain'

/**
 * Placar X1 de cada membro. Pontos, streak e Days Off restantes são
 * calculados no banco (função get_scoreboard) a partir dos check-ins.
 */
export async function getScoreboard(challengeId: string): Promise<ScoreboardEntry[]> {
  const { data, error } = await supabase.rpc('get_scoreboard', { p_challenge_id: challengeId })
  if (error) throw error
  return data.map((row) => ({
    userId: row.user_id,
    color: row.color,
    points: Number(row.points),
    // Antes da migration de categorias o banco não devolve coop_points: X1 = meta.
    coopPoints: Number(row.coop_points ?? row.points),
    currentStreak: row.current_streak,
    bestStreak: row.best_streak,
    cardsLeft: row.cards_left,
    trainedToday: row.trained_today,
    dayOffToday: row.day_off_today,
  }))
}

/** Barra da Meta Cooperativa (pontos dos dois + bônus de Treino Junto). */
export async function getCoopProgress(challengeId: string): Promise<CoopProgress> {
  const { data, error } = await supabase.rpc('get_coop_progress', { p_challenge_id: challengeId })
  if (error) throw error
  const row = data[0]
  return {
    membersPoints: Number(row?.members_points ?? 0),
    togetherDays: row?.together_days ?? 0,
    bonusPoints: Number(row?.bonus_points ?? 0),
    totalPoints: Number(row?.total_points ?? 0),
    goalPoints: Number(row?.goal_points ?? 0),
  }
}
