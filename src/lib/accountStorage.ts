/**
 * Dados da conta guardados no aparelho (localStorage) fora do cache do
 * React Query. Todos começam com um destes prefixos para o logout conseguir
 * apagar tudo de uma vez: num aparelho dividido, a próxima pessoa não herda
 * o rascunho de água, as conquistas vistas, a preferência de esconder o peso
 * nem as semanas de pesagem ignoradas.
 */
const WATER_DRAFT_PREFIX = 'duofit:agua:'
const SEEN_ACHIEVEMENTS_PREFIX = 'duofit:conquistas-vistas:'
const IGNORED_WEIGHT_PREFIX = 'duofit:peso-ignorado:'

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

/**
 * "Ignorar peso desta semana" (botão roxo da Home), por pessoa, desafio e
 * semana do desafio. Guarda só "1": nem o peso nem a data ficam no aparelho.
 */
export function ignoredWeightWeekKey(userId: string, challengeId: string, weekNumber: number) {
  return `${IGNORED_WEIGHT_PREFIX}${userId}:${challengeId}:S${weekNumber}`
}

const ACCOUNT_PREFIXES = [WATER_DRAFT_PREFIX, SEEN_ACHIEVEMENTS_PREFIX, IGNORED_WEIGHT_PREFIX]

/** Ao sair da conta: apaga rascunho de água, conquistas vistas, semanas ignoradas e "esconder peso". */
export function clearAccountStorage(): void {
  try {
    Object.keys(localStorage)
      .filter(
        (key) => key === HIDDEN_WEIGHT_KEY || ACCOUNT_PREFIXES.some((prefix) => key.startsWith(prefix)),
      )
      .forEach((key) => localStorage.removeItem(key))
  } catch {
    // Sem acesso ao localStorage: não havia nada guardado.
  }
}
