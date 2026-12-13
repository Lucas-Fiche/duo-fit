import { supabase } from '@/lib/supabase'
import type { ChallengeStats, WeeklyConsistency } from '@/types/domain'

export async function getChallengeStats(challengeId: string): Promise<ChallengeStats> {
  const { data, error } = await supabase.rpc('get_challenge_stats', { p_challenge_id: challengeId })
  if (error) throw error
  const row = data[0]
  return {
    togetherWorkouts: row?.together_workouts ?? 0,
    bestStreak: row?.best_streak ?? 0,
    favoriteActivity: row?.favorite_activity ?? null,
    totalCheckIns: row?.total_check_ins ?? 0,
  }
}

export async function getWeeklyConsistency(challengeId: string): Promise<WeeklyConsistency[]> {
  const { data, error } = await supabase.rpc('get_weekly_consistency', { p_challenge_id: challengeId })
  if (error) throw error
  return data.map((row) => ({ weekNumber: row.week_number, userId: row.user_id, activeDays: row.active_days }))
}
