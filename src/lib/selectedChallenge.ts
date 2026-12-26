import { selectedChallengeKey } from './accountStorage'

/**
 * Qual desafio o app está mostrando, para quem está em dois. Fica no aparelho
 * (localStorage): ao reabrir, o app volta para o mesmo. Fora do React porque
 * rotas, avisos e telas mudam a escolha; os hooks leem com useSyncExternalStore.
 */
const listeners = new Set<() => void>()
/** Reserva para quando o localStorage está bloqueado (e evita ler o disco a cada render). */
const selected = new Map<string, string | null>()

export function getSelectedChallengeId(userId: string): string | null {
  if (!selected.has(userId)) {
    try {
      selected.set(userId, localStorage.getItem(selectedChallengeKey(userId)))
    } catch {
      selected.set(userId, null)
    }
  }
  return selected.get(userId) ?? null
}

export function selectChallenge(userId: string, challengeId: string): void {
  selected.set(userId, challengeId)
  try {
    localStorage.setItem(selectedChallengeKey(userId), challengeId)
  } catch {
    // Sem localStorage: a escolha vale até fechar o app.
  }
  listeners.forEach((listener) => listener())
}

export function subscribeSelectedChallenge(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Parâmetro do endereço que troca de desafio (convites e notificações usam). */
export const CHALLENGE_PARAM = 'desafio'

/** Endereço que abre o app já no desafio dado. O ChallengeGate troca e limpa o parâmetro. */
export function challengePath(challengeId: string, path = '/'): string {
  return `${path}?${CHALLENGE_PARAM}=${challengeId}`
}
