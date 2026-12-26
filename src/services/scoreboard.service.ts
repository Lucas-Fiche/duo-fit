import { supabase } from '@/lib/supabase'
import type { Challenge, CoopProgress, ScoreboardEntry, TeamScore } from '@/types/domain'

/**
 * Placar individual de cada membro. Pontos, streak e Days Off restantes são
 * calculados no banco (função get_scoreboard) a partir dos check-ins.
 */
export async function getScoreboard(challengeId: string): Promise<ScoreboardEntry[]> {
  const { data, error } = await supabase.rpc('get_scoreboard', { p_challenge_id: challengeId })
  if (error) throw error
  return data.map((row) => ({
    userId: row.user_id,
    points: Number(row.points),
    // Antes da migration de categorias o banco não devolve coop_points: placar = meta.
    coopPoints: Number(row.coop_points ?? row.points),
    currentStreak: row.current_streak,
    bestStreak: row.best_streak,
    cardsLeft: row.cards_left,
    trainedToday: row.trained_today,
    dayOffToday: row.day_off_today,
  }))
}

/** Placar de cada casal do Duelo entre Casais (soma dos dois + bônus de Treino em Casal). */
export async function getTeamScoreboard(challengeId: string): Promise<TeamScore[]> {
  const { data, error } = await supabase.rpc('get_team_scoreboard', { p_challenge_id: challengeId })
  if (error) throw error
  return data.map((row) => ({
    teamId: row.team_id,
    membersPoints: Number(row.members_points),
    togetherDays: row.together_days,
    bonusPoints: Number(row.bonus_points),
    totalPoints: Number(row.total_points),
    syncDays: row.sync_days,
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

/** Números finais de um desafio encerrado, conforme a modalidade. */
export type FinalScores = {
  scores: ScoreboardEntry[]
  /** Vazio no Duelo no Casal. */
  teamScores: TeamScore[]
  /** null no Duelo entre Casais (não há Meta Cooperativa). */
  coop: CoopProgress | null
}

export async function getFinalScores({ id, mode }: Pick<Challenge, 'id' | 'mode'>): Promise<FinalScores> {
  const isTeams = mode === 'teams'
  const [scores, teamScores, coop] = await Promise.all([
    getScoreboard(id),
    isTeams ? getTeamScoreboard(id) : [],
    isTeams ? null : getCoopProgress(id),
  ])
  return { scores, teamScores, coop }
}
