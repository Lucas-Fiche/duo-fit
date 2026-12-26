import { todayIn } from '@/lib/dates'
import { supabase } from '@/lib/supabase'
import type { ActivityDraft, Challenge, ChallengeDetails, RewardOption, TeamInput } from '@/types/domain'
import { PEOPLE_SELECT, toChallengePeople, toTeamJson } from './challengePeople'

/**
 * Busca os desafios em andamento do usuário logado (na sala de espera ou
 * ativos; até um de cada modalidade, o mais novo primeiro), com pessoas, casais,
 * recompensas e catálogo. A RLS garante que só voltam desafios dos quais ele participa.
 */
export async function getOngoingChallenges(): Promise<ChallengeDetails[]> {
  const { data, error } = await supabase
    .from('challenges')
    .select(`*, ${PEOPLE_SELECT}, rewards:challenge_rewards(*), activities(*)`)
    .in('status', ['waiting', 'active'])
    .order('created_at', { ascending: false })
    .order('position', { referencedTable: 'activities' })

  if (error) throw error

  // Desafio que já passou da data final não está mais "em andamento".
  return data
    .filter((challenge) => challenge.end_date >= todayIn(challenge.timezone))
    .map((challenge) => ({ ...challenge, ...toChallengePeople(challenge) }))
}

/** Dados preenchidos em "Criar Novo Desafio". O prêmio de quem vence existe nas duas modalidades. */
export type CreateChallengeInput = {
  name: string
  startDate: string
  durationDays: number
  togetherBonusPts: number
  immunityCards: number
  weeklyWeight: boolean
  winnerReward: RewardOption
  activities: ActivityDraft[]
} & ({ mode: 'couple'; coopGoalPts: number; coopReward: RewardOption } | { mode: 'teams'; team: TeamInput })

const toRewardJson = (reward: RewardOption) => ({
  emoji: reward.emoji,
  title: reward.title,
  is_custom: reward.isCustom,
})

/** Cria desafio + membro (e casal) + recompensas + catálogo numa transação só (RPC). */
export async function createChallenge(input: CreateChallengeInput): Promise<Challenge> {
  const common = {
    p_name: input.name.trim(),
    p_start_date: input.startDate,
    p_duration_days: input.durationDays,
    p_together_bonus_pts: input.togetherBonusPts,
    p_immunity_cards: input.immunityCards,
    p_weekly_weight: input.weeklyWeight,
    p_activities: input.activities.map((activity) => ({
      category_key: activity.categoryKey,
      name: activity.name,
      icon: activity.icon,
      points: activity.points,
      proof: activity.proof,
      counts_as_workout: activity.countsAsWorkout,
    })),
  }
  const winnerReward = toRewardJson(input.winnerReward)

  const { data, error } =
    input.mode === 'teams'
      ? await supabase.rpc('create_teams_challenge', {
          ...common,
          p_reward: winnerReward,
          p_team: toTeamJson(input.team),
        })
      : await supabase.rpc('create_challenge', {
          ...common,
          p_coop_goal_pts: input.coopGoalPts,
          p_x1_reward: winnerReward,
          p_coop_reward: toRewardJson(input.coopReward),
        })
  if (error) throw error
  return data
}

/** Sai da sala de espera de um desafio em que entrei por convite. */
export async function leaveChallenge(challengeId: string): Promise<void> {
  const { error } = await supabase.rpc('leave_challenge', { p_challenge_id: challengeId })
  if (error) throw error
}

/** Cancela um desafio que ainda está na sala de espera. */
export async function cancelChallenge(challengeId: string): Promise<void> {
  const { error } = await supabase.rpc('cancel_challenge', { p_challenge_id: challengeId })
  if (error) throw error
}

/**
 * Cancela o desafio em andamento (qualquer um pode). O banco confere de novo o
 * texto "cancelar desafio" e avisa os outros por push. No Duelo entre Casais,
 * registra o "sim" do meu casal: só cancela quando os dois casais aceitam.
 */
export async function cancelActiveChallenge({
  challengeId,
  confirmation,
}: {
  challengeId: string
  confirmation: string
}): Promise<void> {
  const { error } = await supabase.rpc('cancel_active_challenge', {
    p_challenge_id: challengeId,
    p_confirmation: confirmation,
  })
  if (error) throw error
}

/** Retira o "sim" do meu casal para cancelar (Duelo entre Casais). */
export async function withdrawCancelRequest(challengeId: string): Promise<void> {
  const { error } = await supabase.rpc('withdraw_cancel_request', { p_challenge_id: challengeId })
  if (error) throw error
}
