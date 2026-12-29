import { currentMascot } from '@/constants/teams'
import { normalizeInviteCode } from '@/lib/inviteCode'
import { supabase } from '@/lib/supabase'
import type { ChallengeMode, TeamInput } from '@/types/domain'
import { toTeamJson } from './challengePeople'

type PreviewReward = { emoji: string; title: string }

export type InvitePreview = {
  challengeName: string
  /** Só o primeiro nome de quem criou. */
  creatorName: string
  startDate: string
  durationDays: number
  mode: ChallengeMode
  /** partner = completa um casal · rival = entra como casal adversário. */
  inviteKind: 'partner' | 'rival'
  /** Casais já formados (vazio no Duelo no Casal). `members` = só os primeiros nomes. */
  teams: (TeamInput & { isYours: boolean; members: string[] })[]
  /** null no Duelo entre Casais. */
  coopGoalPts: number | null
  winnerReward: PreviewReward | null
  coopReward: PreviewReward | null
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
    creatorName: row.creator_name,
    startDate: row.start_date,
    durationDays: row.duration_days,
    mode: row.mode,
    inviteKind: row.invite_kind,
    teams: row.teams.map(({ is_yours: isYours, ...team }) => ({
      ...team,
      mascot: currentMascot(team.mascot),
      isYours,
    })),
    coopGoalPts: row.coop_goal_pts,
    winnerReward: previewReward(row.x1_reward_emoji, row.x1_reward_title),
    coopReward: previewReward(row.coop_reward_emoji, row.coop_reward_title),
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

/** Entra no desafio pelo código, completando um casal. Retorna o id do desafio. */
export async function joinChallenge(code: string): Promise<string> {
  const { data, error } = await supabase.rpc('join_challenge', { p_code: normalizeInviteCode(code) })
  if (error) throw error
  return data
}

/** Entra num Duelo entre Casais como casal adversário, com nome, cor e mascote próprios. */
export async function joinAsRivalTeam({ code, team }: { code: string; team: TeamInput }): Promise<string> {
  const { data, error } = await supabase.rpc('join_as_rival_team', {
    p_code: normalizeInviteCode(code),
    p_team: toTeamJson(team),
  })
  if (error) throw error
  return data
}
