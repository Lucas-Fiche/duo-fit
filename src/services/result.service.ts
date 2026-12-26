import { AppError } from '@/lib/errors'
import { todayIn } from '@/lib/dates'
import { sumWorkoutDays } from '@/lib/standings'
import { supabase } from '@/lib/supabase'
import type { Challenge, ChallengePeople, ChallengeReward, ChallengeStats } from '@/types/domain'
import { PEOPLE_SELECT, toChallengePeople } from './challengePeople'
import { getFinalScores, type FinalScores } from './scoreboard.service'
import { getChallengeStats, getWeeklyConsistency } from './stats.service'

export type ChallengeResult = Challenge & ChallengePeople & FinalScores & {
  rewards: ChallengeReward[]
  /** Números do meu casal. */
  stats: ChallengeStats
  /** Dias com treino no desafio inteiro, por pessoa (userId → dias). */
  workoutDays: Record<string, number>
}

const hasEnded = (challenge: Pick<Challenge, 'end_date' | 'timezone'>) =>
  challenge.end_date < todayIn(challenge.timezone)

/** Tudo o que a tela de resultado mostra, de um desafio já encerrado. */
export async function getChallengeResult(challengeId: string): Promise<ChallengeResult> {
  const { data: challenge, error } = await supabase
    .from('challenges')
    .select(`*, ${PEOPLE_SELECT}, rewards:challenge_rewards(*)`)
    .eq('id', challengeId)
    .maybeSingle()
  if (error) throw error
  // A RLS esconde desafios de outras pessoas: para o app, "não existe".
  if (!challenge || challenge.status !== 'active') throw new AppError('Desafio não encontrado.')
  if (!hasEnded(challenge)) throw new AppError('Este desafio ainda não terminou.')

  const [finalScores, stats, consistency] = await Promise.all([
    getFinalScores(challenge),
    getChallengeStats(challengeId),
    getWeeklyConsistency(challengeId),
  ])

  return { ...challenge, ...toChallengePeople(challenge), ...finalScores, stats, workoutDays: sumWorkoutDays(consistency) }
}

/**
 * Id do desafio cujo resultado o usuário ainda não viu (ou null).
 * Só olha o desafio encerrado mais recente: resultados antigos não
 * "furam a fila" depois que um novo desafio termina.
 */
export async function getUnseenResultId(userId: string): Promise<string | null> {
  const { data, error } = await supabase
    .from('challenges')
    .select('id, end_date, timezone, members:challenge_members(user_id, result_seen_at)')
    .eq('status', 'active')
    .order('end_date', { ascending: false })
  if (error) throw error

  const latest = data.find(hasEnded)
  const me = latest?.members.find((member) => member.user_id === userId)
  return latest && me && !me.result_seen_at ? latest.id : null
}

/** Marca o resultado como visto (só vale para o próprio usuário). */
export async function markResultSeen(challengeId: string): Promise<void> {
  const { error } = await supabase.rpc('mark_challenge_result_seen', { p_challenge_id: challengeId })
  if (error) throw error
}
