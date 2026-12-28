import { useState } from 'react'
import { useLocation } from 'react-router'
import { useCurrentChallenge } from '@/hooks/useChallenges'
import { useOnboarding } from '@/hooks/useOnboarding'
import { COUPLES_DUEL_ENABLED } from '@/lib/env'
import { hasSeenDuelsNews, setDuelsNewsSeen } from '@/lib/onboardingStorage'
import { LazyDuelsNews, LazyOnboarding } from './LazyOnboarding'

/** O aviso de novidade só abre nas telas iniciais: nunca por cima de um convite, resultado ou check-in. */
const NEWS_PATHS = ['/', '/lobby']

/**
 * Abre o tutorial no primeiro acesso, por cima da tela atual. Quem já o viu
 * antes do Duelo entre Casais recebe, uma vez, só o slide das duas modalidades.
 * Tudo depois de a sessão e o desafio carregarem: nunca por cima da Splash nem do login.
 */
export function OnboardingGate() {
  const { shouldShow, alreadySeen, complete } = useOnboarding()
  const challenge = useCurrentChallenge()
  const { pathname } = useLocation()
  const [newsPending, setNewsPending] = useState(() => COUPLES_DUEL_ENABLED && !hasSeenDuelsNews())
  const [reviewing, setReviewing] = useState(false)

  function dismissNews() {
    setDuelsNewsSeen()
    setNewsPending(false)
  }

  if (reviewing) return <LazyOnboarding mode="review" onClose={() => setReviewing(false)} />
  if (challenge.isLoading) return null
  if (shouldShow) {
    return (
      <LazyOnboarding
        mode="first-run"
        onClose={() => {
          // O tutorial completo já conta a novidade.
          if (COUPLES_DUEL_ENABLED) dismissNews()
          complete()
        }}
      />
    )
  }
  if (!newsPending || !alreadySeen || !NEWS_PATHS.includes(pathname)) return null
  return (
    <LazyDuelsNews
      onClose={dismissNews}
      onOpenTutorial={() => {
        dismissNews()
        setReviewing(true)
      }}
    />
  )
}
