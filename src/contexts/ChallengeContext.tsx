import { createContext, useContext, useMemo, type ReactNode } from 'react'
import type { ChallengeDetails, ChallengeTeam, MemberWithProfile } from '@/types/domain'

/** Os dois lados do Duelo entre Casais. O adversário é null enquanto não entra (sala de espera). */
export type Duel = {
  myTeam: ChallengeTeam
  rivalTeam: ChallengeTeam | null
  /** Os casais que já entraram, sempre com o meu primeiro: é a ordem das telas de comparação. */
  teams: ChallengeTeam[]
}

type ChallengeContextValue = {
  challenge: ChallengeDetails
  /** O usuário logado dentro do desafio. */
  me: MemberWithProfile
  /** A outra pessoa do MEU casal (null enquanto está na sala de espera). Nunca é um adversário. */
  partner: MemberWithProfile | null
  /** Só no Duelo entre Casais; null no Duelo no Casal. */
  duel: Duel | null
}

const ChallengeContext = createContext<ChallengeContextValue | undefined>(undefined)

/**
 * Disponibiliza o desafio atual para as telas internas. É montado pelo
 * <ChallengeGate>, que já garante que o desafio existe, então as telas
 * não precisam lidar com "desafio nulo".
 */
export function ChallengeProvider({
  challenge,
  userId,
  children,
}: {
  challenge: ChallengeDetails
  userId: string
  children: ReactNode
}) {
  // Valor estável entre renders: as telas só re-renderizam quando o desafio muda.
  const value = useMemo(() => {
    const me = challenge.members.find((member) => member.user_id === userId)
    if (!me) return null
    // No Duelo no Casal o team_id é nulo para os dois: a mesma conta vale nas duas modalidades.
    const partner =
      challenge.members.find((member) => member.user_id !== userId && member.team_id === me.team_id) ?? null
    const myTeam = challenge.teams.find((team) => team.id === me.team_id)
    const rivalTeam = challenge.teams.find((team) => team.id !== me.team_id) ?? null
    const duel = myTeam ? { myTeam, rivalTeam, teams: rivalTeam ? [myTeam, rivalTeam] : [myTeam] } : null
    return { challenge, me, partner, duel }
  }, [challenge, userId])
  if (!value) throw new Error('Usuário não é membro deste desafio')

  return <ChallengeContext.Provider value={value}>{children}</ChallengeContext.Provider>
}

export function useChallenge(): ChallengeContextValue {
  const context = useContext(ChallengeContext)
  if (!context) throw new Error('useChallenge precisa estar dentro de <ChallengeProvider>')
  return context
}
