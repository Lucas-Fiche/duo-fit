/**
 * Chaves do React Query centralizadas: evita erro de digitação e facilita
 * invalidar caches depois de uma mutação.
 *
 * Tudo que pertence a um desafio começa com ['challenge', id]. Assim, quando
 * chega um evento do Realtime, basta invalidar esse prefixo para recarregar
 * placar, meta, check-ins de hoje e cutucadas de uma vez.
 */
export const queryKeys = {
  profile: (userId: string) => ['profile', userId] as const,
  currentChallenge: (userId: string) => ['current-challenge', userId] as const,
  invitePreview: (code: string) => ['invite-preview', code] as const,

  challengeData: (challengeId: string) => ['challenge', challengeId] as const,
  scoreboard: (challengeId: string) => ['challenge', challengeId, 'scoreboard'] as const,
  coopProgress: (challengeId: string) => ['challenge', challengeId, 'coop'] as const,
  todayCheckIns: (challengeId: string, date: string) => ['challenge', challengeId, 'today-check-ins', date] as const,
  todayNudges: (challengeId: string, date: string) => ['challenge', challengeId, 'today-nudges', date] as const,
}
