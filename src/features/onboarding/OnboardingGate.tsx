import { useCurrentChallenge } from '@/hooks/useChallenges'
import { useOnboarding } from '@/hooks/useOnboarding'
import { LazyOnboarding } from './LazyOnboarding'

/**
 * Abre o tutorial no primeiro acesso, por cima da tela atual. Só depois de a
 * sessão e o desafio carregarem: nunca por cima da Splash nem do login.
 */
export function OnboardingGate() {
  const { shouldShow, complete } = useOnboarding()
  const challenge = useCurrentChallenge()
  if (!shouldShow || challenge.isLoading) return null
  return <LazyOnboarding mode="first-run" onClose={complete} />
}
