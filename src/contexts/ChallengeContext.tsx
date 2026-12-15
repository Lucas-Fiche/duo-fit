import { createContext, useContext, useMemo, type ReactNode } from 'react'
import type { ChallengeDetails, MemberWithProfile } from '@/types/domain'

type ChallengeContextValue = {
  challenge: ChallengeDetails
  /** O usuário logado dentro do desafio. */
  me: MemberWithProfile
  /** O parceiro (null enquanto está na sala de espera). */
  partner: MemberWithProfile | null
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
    const partner = challenge.members.find((member) => member.user_id !== userId) ?? null
    return me ? { challenge, me, partner } : null
  }, [challenge, userId])
  if (!value) throw new Error('Usuário não é membro deste desafio')

  return <ChallengeContext.Provider value={value}>{children}</ChallengeContext.Provider>
}

export function useChallenge(): ChallengeContextValue {
  const context = useContext(ChallengeContext)
  if (!context) throw new Error('useChallenge precisa estar dentro de <ChallengeProvider>')
  return context
}
