import { removeStorage } from './storage'

/**
 * Dados da conta guardados no aparelho (localStorage) fora do cache do
 * React Query. Todos começam com um destes prefixos para o logout conseguir
 * apagar tudo de uma vez: num aparelho dividido, a próxima pessoa não herda
 * o rascunho de água, as conquistas vistas, as semanas de pesagem ignoradas, o
 * desafio escolhido nem as preferências.
 */
const WATER_DRAFT_PREFIX = 'duofit:agua:'
const SEEN_ACHIEVEMENTS_PREFIX = 'duofit:conquistas-vistas:'
const IGNORED_WEIGHT_PREFIX = 'duofit:peso-ignorado:'
const SELECTED_CHALLENGE_PREFIX = 'duofit:desafio-atual:'
const SHARE_CHECK_IN_PREFIX = 'duofit:vale-nos-dois:'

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

/** O mesmo, para as que somam todos os desafios (duelos e Clube dos 50). */
export function seenLifetimeAchievementsKey(userId: string) {
  return `${SEEN_ACHIEVEMENTS_PREFIX}${userId}:todos`
}

/**
 * "Ignorar peso desta semana" (botão roxo da Home), por pessoa, desafio e
 * semana do desafio. Guarda só "1": nem o peso nem a data ficam no aparelho.
 */
export function ignoredWeightWeekKey(userId: string, challengeId: string, weekNumber: number) {
  return `${IGNORED_WEIGHT_PREFIX}${userId}:${challengeId}:S${weekNumber}`
}

/** Com dois desafios em andamento: qual deles o app está mostrando. */
export function selectedChallengeKey(userId: string) {
  return `${SELECTED_CHALLENGE_PREFIX}${userId}`
}

/** Última escolha da chave "Vale também em…" do Novo Check-in. */
export function shareCheckInKey(userId: string) {
  return `${SHARE_CHECK_IN_PREFIX}${userId}`
}

const ACCOUNT_PREFIXES = [
  WATER_DRAFT_PREFIX,
  SEEN_ACHIEVEMENTS_PREFIX,
  IGNORED_WEIGHT_PREFIX,
  SELECTED_CHALLENGE_PREFIX,
  SHARE_CHECK_IN_PREFIX,
]

/** Ao sair da conta: apaga rascunho de água, conquistas vistas, semanas ignoradas, desafio escolhido e preferências. */
export function clearAccountStorage(): void {
  removeStorage((key) => key === HIDDEN_WEIGHT_KEY || ACCOUNT_PREFIXES.some((prefix) => key.startsWith(prefix)))
}
