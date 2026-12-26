import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { SplashScreen } from '@/components/brand/SplashScreen'
import type { FlashState } from '@/components/layout/FlashMessage'
import { ErrorMessage } from '@/components/ui'
import { ChallengeProvider } from '@/contexts/ChallengeContext'
import { useAuth, useRequiredUser } from '@/contexts/AuthContext'
import { inviteCodeFromPath, postLoginPath } from '@/features/auth/inviteRedirect'
import { OnboardingGate } from '@/features/onboarding/OnboardingGate'
import { useChallengeRealtime } from '@/hooks/useChallengeData'
import { useCurrentChallenge } from '@/hooks/useChallenges'
import { getErrorMessage } from '@/lib/errors'
import { queryKeys } from '@/lib/queryKeys'
import type { InviteStatus } from '@/services/invites.service'

/**
 * Rotas que exigem login. Depois de entrar, a pessoa sempre cai na Home
 * (ex.: saiu da conta no Perfil e entrou de novo → Home, não Perfil). A
 * única exceção é o link de convite: ele é guardado para, depois do login,
 * levar direto à entrada no desafio.
 */
export function RequireAuth() {
  const { session, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) return <SplashScreen />
  if (!session) {
    const isInvite = location.pathname.startsWith('/convite/')
    return <Navigate to="/login" replace state={isInvite ? { from: location.pathname } : undefined} />
  }
  return (
    <>
      <Outlet />
      {/* Tutorial do primeiro acesso, por cima de qualquer tela logada. */}
      <OnboardingGate />
    </>
  )
}

/**
 * /login: quem já está logado vai direto para onde queria ir (o convite
 * só se ainda vale; a situação já foi buscada pela própria tela de login).
 */
export function PublicOnly() {
  const { session, isLoading } = useAuth()
  const location = useLocation()
  const queryClient = useQueryClient()
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  if (isLoading) return <SplashScreen />
  if (session) {
    const code = inviteCodeFromPath(from)
    const status = code ? queryClient.getQueryData<InviteStatus>(queryKeys.inviteStatus(code)) : undefined
    return <Navigate to={postLoginPath(from, status)} replace />
  }
  return <Outlet />
}

type ChallengePhase = 'none' | 'waiting' | 'active'

const HOME_BY_PHASE: Record<ChallengePhase, string> = {
  none: '/lobby',
  waiting: '/sala-de-espera',
  active: '/',
}

/**
 * Por que a pessoa foi levada para outra tela, conforme a fase real
 * (chave de fora) e a fase da rota que ela tentou abrir (chave de dentro).
 */
const REDIRECT_NOTICES: Record<ChallengePhase, Partial<Record<ChallengePhase, string>>> = {
  active: {
    none: 'Você já está num desafio em andamento. Para criar ou entrar em outro, cancele o atual em Regras.',
    waiting: 'Todo mundo já entrou: o desafio está em andamento.',
  },
  waiting: {
    none: 'Seu desafio ainda está na sala de espera. Para criar outro, saia dele primeiro.',
    active: 'Seu desafio ainda está na sala de espera. As abas liberam quando todos entrarem.',
  },
  none: {
    waiting: 'Você não está em nenhum desafio agora. Crie um ou entre com um código.',
    active: 'Você não está em nenhum desafio agora. Crie um ou entre com um código.',
  },
}

function phaseOf(challenge: { status: string } | null | undefined): ChallengePhase {
  if (!challenge) return 'none'
  return challenge.status === 'waiting' ? 'waiting' : 'active'
}

/**
 * Decide para onde o usuário pode ir de acordo com o desafio atual:
 *   sem desafio        → Lobby / Criar desafio / Convite
 *   falta alguém entrar → Sala de espera
 *   desafio ativo      → Abas principais
 * Se a rota não combina com a fase, redireciona para a tela certa.
 */
export function ChallengeGate({ phase }: { phase: ChallengePhase }) {
  const user = useRequiredUser()
  const location = useLocation()
  const { data: challenge, isLoading, error } = useCurrentChallenge()
  const currentPhase: ChallengePhase | null = isLoading || error ? null : phaseOf(challenge)

  // Guarda em qual endereço a fase já bateu. Se ela muda com a pessoa
  // parada na tela (criou, cancelou, o parceiro entrou), o redirecionamento
  // é a consequência esperada e não precisa de aviso. Só explicamos quando
  // a pessoa ABRIU uma rota da fase errada (link antigo, URL digitada).
  // (Ajuste de estado durante a renderização, padrão indicado pela doc do
  // React para guardar algo da renderização anterior.)
  const [matchedAt, setMatchedAt] = useState<string | null>(null)
  if (currentPhase === phase && matchedAt !== location.key) setMatchedAt(location.key)

  if (isLoading) return <SplashScreen />
  if (error) {
    return (
      <div className="mx-auto max-w-md p-4 pt-10">
        <ErrorMessage message={getErrorMessage(error)} />
      </div>
    )
  }

  if (currentPhase === null) return null // não acontece: tratado acima
  if (currentPhase !== phase) {
    // "/" é a entrada normal do app (ícone, login): redireciona sem aviso.
    const opened = matchedAt !== location.key && location.pathname !== '/'
    const notice = opened ? REDIRECT_NOTICES[currentPhase][phase] : undefined
    return (
      <Navigate
        to={HOME_BY_PHASE[currentPhase]}
        replace
        state={notice ? ({ flash: notice, tone: 'info' } satisfies FlashState) : undefined}
      />
    )
  }

  if (!challenge) return <Outlet />
  return (
    <ChallengeProvider challenge={challenge} userId={user.id}>
      {phase === 'active' && <ChallengeRealtime />}
      <Outlet />
    </ChallengeProvider>
  )
}

/**
 * Atualização ao vivo (check-ins, reações e cutucadas do parceiro).
 * Fica aqui, e não no AppShell, para valer também no Novo Check-in, que
 * abre fora das abas: assim o toggle "Treinamos juntos" reage na hora a um
 * check-in do parceiro. Montado uma vez; trocar de aba não reconecta.
 */
function ChallengeRealtime() {
  useChallengeRealtime()
  return null
}
