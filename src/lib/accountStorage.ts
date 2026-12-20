/**
 * Dados da conta guardados no aparelho (localStorage) fora do cache do
 * React Query. Todos começam com um destes prefixos para o logout conseguir
 * apagar tudo de uma vez: num aparelho dividido, a próxima pessoa não herda
 * o rascunho de água, as conquistas vistas nem a preferência de esconder o peso.
 */
const WATER_DRAFT_PREFIX = 'duofit:agua:'
const SEEN_ACHIEVEMENTS_PREFIX = 'duofit:conquistas-vistas:'

/** Preferência "esconder peso" (botão de olho da Evolução). */
export const HIDDEN_WEIGHT_KEY = 'duofit:ocultar-peso'

/** Rascunho do dia da Meta de Água, por desafio e pessoa. */
export function waterDraftKey(challengeId: string, userId: string) {
  return `${WATER_DRAFT_PREFIX}${challengeId}:${userId}`
}

/** Conquistas já comemoradas neste aparelho, por pessoa e desafio. */
export function seenAchievementsKey(userId: string, challengeId: string) {
  return `${SEEN_ACHIEVEMENTS_PREFIX}${userId}:${challengeId}`
}

/** Ao sair da conta: apaga rascunho de água, conquistas vistas e "esconder peso". */
export function clearAccountStorage(): void {
  try {
    Object.keys(localStorage)
      .filter(
        (key) =>
          key === HIDDEN_WEIGHT_KEY || key.startsWith(WATER_DRAFT_PREFIX) || key.startsWith(SEEN_ACHIEVEMENTS_PREFIX),
      )
      .forEach((key) => localStorage.removeItem(key))
  } catch {
    // Sem acesso ao localStorage: não havia nada guardado.
  }
}
