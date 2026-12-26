import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { toChallengeView, type ChallengeView } from '@/lib/challengeView'
import type { ChallengeDetails } from '@/types/domain'

type ChallengeContextValue = ChallengeView & {
  /** O outro desafio em andamento (ou na sala de espera), quando a pessoa está em dois. */
  other: ChallengeView | null
}

const ChallengeContext = createContext<ChallengeContextValue | undefined>(undefined)

type ChallengeProviderProps = {
  /** O desafio que o app está mostrando. */
  challenge: ChallengeDetails
  otherChallenge: ChallengeDetails | null
  userId: string
  children: ReactNode
}

/**
 * Disponibiliza o desafio atual para as telas internas. É montado pelo
 * <ChallengeGate>, que já garante que o desafio existe, então as telas
 * não precisam lidar com "desafio nulo".
 */
export function ChallengeProvider({ challenge, otherChallenge, userId, children }: ChallengeProviderProps) {
  // Valor estável entre renders: as telas só re-renderizam quando um dos desafios muda.
  const value = useMemo(() => {
    const view = toChallengeView(challenge, userId)
    return view && { ...view, other: otherChallenge && toChallengeView(otherChallenge, userId) }
  }, [challenge, otherChallenge, userId])
  if (!value) throw new Error('Usuário não é membro deste desafio')

  return <ChallengeContext.Provider value={value}>{children}</ChallengeContext.Provider>
}

export function useChallenge(): ChallengeContextValue {
  const context = useContext(ChallengeContext)
  if (!context) throw new Error('useChallenge precisa estar dentro de <ChallengeProvider>')
  return context
}
