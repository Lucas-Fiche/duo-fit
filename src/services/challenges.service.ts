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
      category_key: activity.categoryKey,
      name: activity.name,
      icon: activity.icon,
      points: activity.points,
      proof: activity.proof,
      counts_as_workout: activity.countsAsWorkout,
    })),
  })
  if (error) throw error
  return data
}

/** Tamanho dos códigos gerados pelo banco (generate_invite_code). */
export const INVITE_CODE_LENGTH = 6

/**
 * Ajuste leve do que a pessoa digitou: "#abc123 " → "ABC123". Só tira o "#"
 * do começo, os espaços das pontas e põe em maiúsculas. Nada do meio é
 * apagado, para que um caractere errado vire aviso e não suma em silêncio.
 */
export function normalizeInviteCode(code: string): string {
  return code.trim().replace(/^#/, '').toUpperCase()
}

/** Código no formato gerado pelo banco: exatamente 6 letras ou números. */
export function isValidInviteCode(code: string): boolean {
  return new RegExp(`^[A-Z0-9]{${INVITE_CODE_LENGTH}}$`).test(normalizeInviteCode(code))
}

/** Se o texto colado for um link de convite (".../convite/FIT24K"), devolve o código dele. */
export function extractCodeFromInviteLink(text: string): string | null {
  const match = text.trim().match(/\/convite\/([^?#\s]+)/i)
  if (!match) return null
  try {
    return normalizeInviteCode(decodeURIComponent(match[1]))
  } catch {
    return normalizeInviteCode(match[1]) // "%" solto no link: usa como veio
  }
}

type PreviewReward = { emoji: string; title: string }

export type InvitePreview = {
  challengeName: string
  /** Só o primeiro nome de quem criou. */
  creatorName: string
  startDate: string
  durationDays: number
  /** null = banco ainda sem a migration da prévia completa (20261228). */
  coopGoalPts: number | null
  x1Reward: PreviewReward | null
  coopReward: PreviewReward | null
  isOpen: boolean
}

function previewReward(emoji: string | null | undefined, title: string | null | undefined): PreviewReward | null {
  return emoji && title ? { emoji, title } : null
}

/**
 * Prévia do convite antes de entrar (só metadados do desafio). `null` = código
 * inválido ou convite que não está mais aberto (migration 20261229).
 */
export async function getInvitePreview(code: string): Promise<InvitePreview | null> {
  const { data, error } = await supabase.rpc('get_invite_preview', { p_code: normalizeInviteCode(code) })
  if (error) throw error
  const row = data[0]
  if (!row) return null
  return {
    challengeName: row.challenge_name,
    // Banco antigo devolvia o nome completo: mostra só o primeiro, igual à função nova.
    creatorName: row.creator_name.trim().split(/\s+/)[0],
    startDate: row.start_date,
    durationDays: row.duration_days,
    // Colunas da migration 20261228: ausentes num banco ainda não migrado (a tela só as omite).
    coopGoalPts: row.coop_goal_pts ?? null,
    x1Reward: previewReward(row.x1_reward_emoji, row.x1_reward_title),
    coopReward: previewReward(row.coop_reward_emoji, row.coop_reward_title),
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
