/**
 * Chaves do React Query centralizadas: evita erro de digitação e facilita
 * invalidar caches depois de uma mutação.
 */
export const queryKeys = {
  profile: (userId: string) => ['profile', userId] as const,
  currentChallenge: (userId: string) => ['current-challenge', userId] as const,
  invitePreview: (code: string) => ['invite-preview', code] as const,
}
