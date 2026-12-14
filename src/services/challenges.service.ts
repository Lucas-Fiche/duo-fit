import { todayIn } from '@/lib/dates'
import { supabase } from '@/lib/supabase'
import type { ActivityDraft, Challenge, ChallengeDetails, RewardOption } from '@/types/domain'

/**
 * Busca o desafio em andamento do usuário logado (aguardando parceiro ou
 * ativo), com membros, recompensas e catálogo. A RLS garante que só voltam
 * desafios dos quais o usuário participa.
 */
export async function getCurrentChallenge(): Promise<ChallengeDetails | null> {
  const { data, error } = await supabase
    .from('challenges')
    .select(
      `*,
       members:challenge_members(*, profile:profiles(*)),
       rewards:challenge_rewards(*),
       activities(*)`,
    )
    .in('status', ['waiting', 'active'])
    .order('created_at', { ascending: false })
    .order('position', { referencedTable: 'activities' })
    .order('joined_at', { referencedTable: 'challenge_members' })

  if (error) throw error

  // Desafio que já passou da data final não está mais "em andamento".
  const ongoing = data.find((challenge) => challenge.end_date >= todayIn(challenge.timezone))
  return ongoing ?? null
}

/** Dados preenchidos na tela "Criar Novo Desafio". */
export type CreateChallengeInput = {
  name: string
  startDate: string
  durationDays: number
  coopGoalPts: number
  togetherBonusPts: number
  immunityCards: number
  weeklyWeight: boolean
  x1Reward: RewardOption
  coopReward: RewardOption
  activities: ActivityDraft[]
}

/** Cria desafio + membro + recompensas + catálogo numa transação (RPC). */
export async function createChallenge(input: CreateChallengeInput): Promise<Challenge> {
  const toRewardJson = (reward: RewardOption) => ({
    emoji: reward.emoji,
    title: reward.title,
    is_custom: reward.isCustom,
  })

  const { data, error } = await supabase.rpc('create_challenge', {
    p_name: input.name.trim(),
    p_start_date: input.startDate,
    p_duration_days: input.durationDays,
    p_coop_goal_pts: input.coopGoalPts,
    p_together_bonus_pts: input.togetherBonusPts,
    p_immunity_cards: input.immunityCards,
    p_weekly_weight: input.weeklyWeight,
    p_x1_reward: toRewardJson(input.x1Reward),
    p_coop_reward: toRewardJson(input.coopReward),
    p_activities: input.activities.map((activity) => ({
      name: activity.name.trim(),
      icon: activity.icon,
      points: activity.points,
      proof: activity.proof,
      counts_as_workout: activity.countsAsWorkout,
    })),
  })
  if (error) throw error
  return data
}

/**
 * Normaliza o que o usuário digitou ou colou: "#abc 123" → "ABC123".
 * Se colar o link inteiro, usa só o trecho depois da última "/". Fica só com
 * letras e números, então "/" ou espaços nunca chegam à rota /convite/:code.
 */
export function normalizeInviteCode(code: string): string {
  const lastSegment = code.trim().split('/').filter(Boolean).pop() ?? ''
  return lastSegment.toUpperCase().replace(/[^A-Z0-9]/g, '')
}

/** Tamanho dos códigos gerados pelo banco (generate_invite_code). */
export const INVITE_CODE_LENGTH = 6

export type InvitePreview = {
  challengeName: string
  creatorName: string
  startDate: string
  durationDays: number
  isOpen: boolean
}

/** Mostra de quem é o convite antes de entrar. `null` = código inválido. */
export async function getInvitePreview(code: string): Promise<InvitePreview | null> {
  const { data, error } = await supabase.rpc('get_invite_preview', { p_code: normalizeInviteCode(code) })
  if (error) throw error
  const row = data[0]
  if (!row) return null
  return {
    challengeName: row.challenge_name,
    creatorName: row.creator_name,
    startDate: row.start_date,
    durationDays: row.duration_days,
    isOpen: row.is_open,
  }
}

/**
 * Situação do convite. Funciona sem login (tela de login aberta por um link
 * de convite) e não revela nada além disso.
 */
export type InviteStatus = 'open' | 'full' | 'cancelled' | 'ended' | 'invalid'

export async function getInviteStatus(code: string): Promise<InviteStatus> {
  const { data, error } = await supabase.rpc('get_invite_status', { p_code: normalizeInviteCode(code) })
  if (error) throw error
  return data as InviteStatus
}

/** Entra no desafio pelo código. Retorna o id do desafio. */
export async function joinChallenge(code: string): Promise<string> {
  const { data, error } = await supabase.rpc('join_challenge', { p_code: normalizeInviteCode(code) })
  if (error) throw error
  return data
}

/** Cancela um desafio que ainda está na sala de espera. */
export async function cancelChallenge(challengeId: string): Promise<void> {
  const { error } = await supabase.rpc('cancel_challenge', { p_challenge_id: challengeId })
  if (error) throw error
}

/**
 * Cancela o desafio em andamento (qualquer um dos dois pode). O banco
 * confere de novo o texto "cancelar desafio" e avisa o parceiro por push.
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

/** Link que o parceiro abre para entrar no desafio. */
export function buildInviteLink(code: string): string {
  return `${window.location.origin}/convite/${code}`
}
