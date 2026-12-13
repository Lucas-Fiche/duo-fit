import { Navigate, Outlet, useLocation } from 'react-router'
import { ErrorMessage, FullScreenLoader } from '@/components/ui'
import { ChallengeProvider } from '@/contexts/ChallengeContext'
import { useAuth, useRequiredUser } from '@/contexts/AuthContext'
import { useCurrentChallenge } from '@/hooks/useChallenges'
import { getErrorMessage } from '@/lib/errors'

/** Rotas que exigem login. Guarda a URL de origem para voltar depois (ex.: link de convite). */
export function RequireAuth() {
  const { session, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) return <FullScreenLoader />
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}

/** /login: quem já está logado vai direto para onde queria ir. */
export function PublicOnly() {
  const { session, isLoading } = useAuth()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  if (isLoading) return <FullScreenLoader />
  if (session) return <Navigate to={from} replace />
  return <Outlet />
}

type ChallengePhase = 'none' | 'waiting' | 'active'

const HOME_BY_PHASE: Record<ChallengePhase, string> = {
  none: '/lobby',
  waiting: '/sala-de-espera',
  active: '/',
}

/**
 * Decide para onde o usuário pode ir de acordo com o desafio atual:
 *   sem desafio        → Lobby / Criar desafio / Convite
 *   aguardando parceiro → Sala de espera
 *   desafio ativo      → Abas principais
 * Se a rota não combina com a fase, redireciona para a tela certa.
 */
export function ChallengeGate({ phase }: { phase: ChallengePhase }) {
  const user = useRequiredUser()
  const { data: challenge, isLoading, error } = useCurrentChallenge()

  if (isLoading) return <FullScreenLoader />
  if (error) {
    return (
      <div className="mx-auto max-w-md p-4 pt-10">
        <ErrorMessage message={getErrorMessage(error)} />
      </div>
    )
  }

  const currentPhase: ChallengePhase = !challenge ? 'none' : challenge.status === 'waiting' ? 'waiting' : 'active'
  if (currentPhase !== phase) return <Navigate to={HOME_BY_PHASE[currentPhase]} replace />

  if (!challenge) return <Outlet />
  return (
    <ChallengeProvider challenge={challenge} userId={user.id}>
      <Outlet />
    </ChallengeProvider>
  )
}
