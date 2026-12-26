import { SERIES_COLORS, SERIES_SHADES } from '@/constants/chartColors'
import { firstName } from '@/lib/names'
import type { ChallengeTeam, MemberWithProfile } from '@/types/domain'

/** Uma série dos gráficos: uma pessoa ou um casal. */
export type ChartSeries = {
  key: string
  name: string
  /** Cor em hex (ver chartColors.ts). */
  color: string
  /** De quem são os números: o valor da série é a soma destas pessoas. */
  userIds: string[]
}

/** Duelo no Casal: ordem fixa por cor (coral sempre primeiro), igual nos dois aparelhos. */
export function byColor<T extends { color: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => a.color.localeCompare(b.color))
}

/**
 * Uma série por pessoa, na ordem recebida. No Duelo entre Casais os dois têm a
 * cor do casal: a segunda pessoa usa o tom escuro (o par precisa vir junto na lista).
 */
export function personSeries(members: MemberWithProfile[]): ChartSeries[] {
  return members.map((member, index) => {
    const isSecond = members[index - 1]?.color === member.color
    return {
      key: member.user_id,
      name: firstName(member.profile.display_name),
      color: (isSecond ? SERIES_SHADES : SERIES_COLORS)[member.color],
      userIds: [member.user_id],
    }
  })
}

/** Uma série por casal, na ordem recebida. */
export function teamSeries(teams: ChallengeTeam[]): ChartSeries[] {
  return teams.map((team) => ({
    key: team.id,
    name: team.name,
    color: SERIES_COLORS[team.color],
    userIds: team.members.map((member) => member.user_id),
  }))
}
