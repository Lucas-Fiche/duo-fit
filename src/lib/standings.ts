import { firstName } from '@/lib/names'
import type { ChallengeMode, ChallengePeople, MemberWithProfile, PartnerColor, ScoreboardEntry, TeamScore, WeeklyConsistency } from '@/types/domain'

/** Um lado da disputa: uma pessoa (Duelo no Casal) ou um casal (Duelo entre Casais). */
export type Side = {
  id: string
  /** Primeiro nome da pessoa ou nome do casal. */
  name: string
  color: PartnerColor
  members: MemberWithProfile[]
  points: number
  /** Critério de desempate, em dias: melhor streak (pessoa) ou dias em que os dois treinaram (casal). */
  tiebreakDays: number
  /** É o lado de quem está vendo a tela. */
  isMine: boolean
}

/**
 * Classificação do desafio, ao vivo ou final. As duas modalidades seguem a mesma regra:
 *   1º critério: mais pontos;
 *   2º critério (empate nos pontos): mais dias no desempate;
 *   empate nos dois = empate de verdade (o prêmio fica para a revanche).
 */
export type Standings = { mode: ChallengeMode } & (
  | { kind: 'win'; winner: Side; loser: Side; decidedBy: 'points' | 'tiebreak' }
  | { kind: 'tie'; sides: Side[] }
)

type Input = ChallengePeople & {
  mode: ChallengeMode
  scores: ScoreboardEntry[]
  /** Vazio no Duelo no Casal. */
  teamScores: TeamScore[]
}

export function getStandings(input: Input, userId: string): Standings {
  const sides = input.mode === 'teams' ? teamSides(input, userId) : playerSides(input, userId)
  const [a, b] = sides
  if (a && b) {
    for (const [key, decidedBy] of [['points', 'points'], ['tiebreakDays', 'tiebreak']] as const) {
      if (a[key] === b[key]) continue
      const [winner, loser] = a[key] > b[key] ? [a, b] : [b, a]
      return { mode: input.mode, kind: 'win', winner, loser, decidedBy }
    }
  }
  return { mode: input.mode, kind: 'tie', sides }
}

/** Os lados na ordem de exibição: vencedor primeiro; no empate, ordem de entrada. */
export function standingSides(standings: Standings): Side[] {
  return standings.kind === 'win' ? [standings.winner, standings.loser] : standings.sides
}

function playerSides({ members, scores }: Input, userId: string): Side[] {
  return members.map((member) => {
    const score = scores.find((entry) => entry.userId === member.user_id)
    return {
      id: member.user_id,
      name: firstName(member.profile.display_name),
      color: member.color,
      members: [member],
      points: score?.points ?? 0,
      tiebreakDays: score?.bestStreak ?? 0,
      isMine: member.user_id === userId,
    }
  })
}

function teamSides({ teams, teamScores }: Input, userId: string): Side[] {
  return teams.map((team) => {
    const score = teamScores.find((entry) => entry.teamId === team.id)
    return {
      id: team.id,
      name: team.name,
      color: team.color,
      members: team.members,
      points: score?.totalPoints ?? 0,
      tiebreakDays: score?.syncDays ?? 0,
      isMine: team.members.some((member) => member.user_id === userId),
    }
  })
}

/** Dias com treino no desafio inteiro, por pessoa (userId → dias), a partir da consistência semanal. */
export function sumWorkoutDays(rows: WeeklyConsistency[]): Record<string, number> {
  const days: Record<string, number> = {}
  for (const row of rows) days[row.userId] = (days[row.userId] ?? 0) + row.activeDays
  return days
}

/** "1 dia" · "12 dias" */
export function formatDays(days: number): string {
  return `${days} ${days === 1 ? 'dia' : 'dias'}`
}
