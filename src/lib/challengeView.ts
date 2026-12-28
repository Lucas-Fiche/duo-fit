import type { ChallengeDetails, ChallengeTeam, MemberWithProfile } from '@/types/domain'

/** Os dois lados do Duelo entre Casais. O adversário é null enquanto não entra (sala de espera). */
export type Duel = {
  myTeam: ChallengeTeam
  rivalTeam: ChallengeTeam | null
  /** Os casais que já entraram, sempre com o meu primeiro: é a ordem das telas de comparação. */
  teams: ChallengeTeam[]
}

/** Um desafio visto por uma pessoa: quem sou eu, quem é meu par e, entre casais, os dois lados. */
export type ChallengeView = {
  challenge: ChallengeDetails
  /** O usuário logado dentro do desafio. */
  me: MemberWithProfile
  /** A outra pessoa do MEU casal (null enquanto está na sala de espera). Nunca é um adversário. */
  partner: MemberWithProfile | null
  /** Só no Duelo entre Casais; null no Duelo no Casal. */
  duel: Duel | null
}

/**
 * O par de uma pessoa: quem tem o mesmo team_id, nunca um adversário. No Duelo
 * no Casal o team_id é nulo para os dois, então a mesma conta vale nas duas modalidades.
 */
export function partnerOf(challenge: ChallengeDetails, member: MemberWithProfile): MemberWithProfile | null {
  return (
    challenge.members.find((other) => other.user_id !== member.user_id && other.team_id === member.team_id) ?? null
  )
}

/** null se a pessoa não é membro (a RLS não deveria devolver um desafio assim). */
export function toChallengeView(challenge: ChallengeDetails, userId: string): ChallengeView | null {
  const me = challenge.members.find((member) => member.user_id === userId)
  if (!me) return null
  const partner = partnerOf(challenge, me)
  const myTeam = challenge.teams.find((team) => team.id === me.team_id)
  const rivalTeam = challenge.teams.find((team) => team.id !== me.team_id) ?? null
  const duel = myTeam ? { myTeam, rivalTeam, teams: rivalTeam ? [myTeam, rivalTeam] : [myTeam] } : null
  return { challenge, me, partner, duel }
}
