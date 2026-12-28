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
  /** Notificações neste aparelho. */
  pushDevice: (userId: string) => ['push-device', userId] as const,
  onboarding: (userId: string) => ['onboarding', userId] as const,
  /** Desafios em andamento (até um de cada modalidade). */
  ongoingChallenges: (userId: string) => ['ongoing-challenges', userId] as const,
  challengeHistory: (userId: string) => ['challenge-history', userId] as const,
  challengeResult: (challengeId: string) => ['challenge-result', challengeId] as const,
  unseenResult: (userId: string) => ['unseen-result', userId] as const,
  invitePreview: (code: string) => ['invite-preview', code] as const,
  inviteStatus: (code: string) => ['invite-status', code] as const,
  /** Link temporário da foto de perfil (bucket privado). */
  avatarUrl: (path: string) => ['avatar-url', path] as const,

  challengeData: (challengeId: string) => ['challenge', challengeId] as const,
  scoreboard: (challengeId: string) => ['challenge', challengeId, 'scoreboard'] as const,
  teamScoreboard: (challengeId: string) => ['challenge', challengeId, 'team-scoreboard'] as const,
  coopProgress: (challengeId: string) => ['challenge', challengeId, 'coop'] as const,
  todayCheckIns: (challengeId: string, date: string) => ['challenge', challengeId, 'today-check-ins', date] as const,
  /** Prefixo de todas as cutucadas: elas só afetam o próprio aviso de cutucada. */
  nudges: (challengeId: string) => ['challenge', challengeId, 'today-nudges'] as const,
  todayNudges: (challengeId: string, date: string) => [...queryKeys.nudges(challengeId), date] as const,
  /** Prefixo do Feed (todos os filtros): reações só mudam o Feed. */
  feedAll: (challengeId: string) => ['challenge', challengeId, 'feed'] as const,
  feed: (challengeId: string, filter: string) => [...queryKeys.feedAll(challengeId), filter] as const,
  weightLogs: (challengeId: string, userId: string) => ['challenge', challengeId, 'weight', userId] as const,
  challengeStats: (challengeId: string) => ['challenge', challengeId, 'stats'] as const,
  weeklyConsistency: (challengeId: string) => ['challenge', challengeId, 'consistency'] as const,
  achievements: (challengeId: string) => ['challenge', challengeId, 'achievements'] as const,
  waterLogs: (challengeId: string) => ['challenge', challengeId, 'water'] as const,
  recentModalities: (challengeId: string, userId: string) =>
    ['challenge', challengeId, 'recent-modalities', userId] as const,
}
