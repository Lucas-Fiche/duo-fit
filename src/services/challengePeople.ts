import { currentMascot } from '@/constants/teams'
import type { ChallengePeople, MemberWithProfile, TeamInput } from '@/types/domain'
import type { Tables } from '@/lib/database.types'

/** Trecho do select que traz as pessoas e os casais de um desafio (ver toChallengePeople). */
export const PEOPLE_SELECT =
  'members:challenge_members(*, profile:profiles(*)), teams:challenge_teams(*, invite:team_invites(code))' as const

type PeopleRow = {
  members: (Tables<'challenge_members'> & { profile: Tables<'profiles'> })[]
  teams: (Tables<'challenge_teams'> & { invite: { code: string } | null })[]
}

/**
 * Converte as linhas do banco no formato das telas, na ordem de entrada. É o único lugar que sabe
 * que, no Duelo entre Casais, a pessoa aparece com a cor do casal dela: daí em
 * diante, avatar, barras e gráficos só usam `member.color`.
 */
export function toChallengePeople(row: PeopleRow): ChallengePeople {
  const colorOf = (member: PeopleRow['members'][number]) =>
    row.teams.find((team) => team.id === member.team_id)?.color ?? member.color

  const members = [...row.members]
    .sort((a, b) => a.joined_at.localeCompare(b.joined_at))
    .map((member): MemberWithProfile => ({ ...member, color: colorOf(member) }))
  const teams = [...row.teams]
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map((team) => ({
      id: team.id,
      name: team.name,
      color: team.color,
      mascot: currentMascot(team.mascot),
      members: members.filter((member) => member.team_id === team.id),
      inviteCode: team.invite?.code ?? null,
      cancelRequested: team.cancel_requested_at !== null,
    }))
  return { members, teams }
}

/** Nome, cor e mascotes do casal no formato que as RPCs recebem. */
export const toTeamJson = (team: TeamInput) => ({ name: team.name.trim(), color: team.color, mascot: team.mascot })
