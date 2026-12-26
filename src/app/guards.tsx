import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router'
import { SplashScreen } from '@/components/brand/SplashScreen'
import type { FlashState } from '@/components/layout/FlashMessage'
import { ErrorMessage } from '@/components/ui'
import { freeModes } from '@/constants/challengeModes'
import { ChallengeProvider } from '@/contexts/ChallengeContext'
import { useAuth, useRequiredUser } from '@/contexts/AuthContext'
import { inviteCodeFromPath, postLoginPath } from '@/features/auth/inviteRedirect'
import { OnboardingGate } from '@/features/onboarding/OnboardingGate'
import { useChallengeRealtime } from '@/hooks/useChallengeData'
import { useCurrentChallenge } from '@/hooks/useChallenges'
import { getErrorMessage } from '@/lib/errors'
import { queryKeys } from '@/lib/queryKeys'
import { CHALLENGE_PARAM, selectChallenge } from '@/lib/selectedChallenge'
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

const BOTH_TAKEN = 'Você já tem um desafio de cada tipo. Para criar ou entrar em outro, termine ou cancele um deles.'

/**
 * Por que a pessoa foi levada para outra tela, conforme a fase real
 * (chave de fora) e a fase da rota que ela tentou abrir (chave de dentro).
 */
const REDIRECT_NOTICES: Record<ChallengePhase, Partial<Record<ChallengePhase, string>>> = {
  active: {
    none: BOTH_TAKEN,
    waiting: 'Todo mundo já entrou: o desafio está em andamento.',
  },
  waiting: {
    none: BOTH_TAKEN,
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
 * Decide para onde o usuário pode ir de acordo com o desafio atual (com dois em
 * andamento, o escolhido em "Seus desafios"):
 *   falta alguém entrar → Sala de espera
 *   desafio ativo      → Abas principais
 *   nenhum, ou falta um dos dois tipos → também o Lobby / Criar desafio
 * Se a rota não combina com a fase, redireciona para a tela certa.
 */
export function ChallengeGate({ phase }: { phase: ChallengePhase }) {
  const user = useRequiredUser()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const { data: challenge, ongoing = [], isLoading, isFetching, error } = useCurrentChallenge()
  const currentPhase: ChallengePhase | null = isLoading || error ? null : phaseOf(challenge)
  const isAllowed = phase === 'none' ? freeModes(ongoing).length > 0 : currentPhase === phase

  // Guarda em qual endereço a fase já bateu. Se ela muda com a pessoa
  // parada na tela (criou, cancelou, trocou de desafio, o parceiro entrou), o
  // redirecionamento é a consequência esperada e não precisa de aviso. Só
  // explicamos quando a pessoa ABRIU uma rota da fase errada (link antigo, URL
  // digitada). (Ajuste de estado durante a renderização, padrão indicado pela
  // doc do React para guardar algo da renderização anterior.)
  const [matchedAt, setMatchedAt] = useState<string | null>(null)
  if (currentPhase !== null && isAllowed && matchedAt !== location.key) setMatchedAt(location.key)

  if (isLoading) return <SplashScreen />
  if (error) {
    return (
      <div className="mx-auto max-w-md p-4 pt-10">
        <ErrorMessage message={getErrorMessage(error)} />
      </div>
    )
  }

  // Convite aceito ou notificação de um dos desafios: troca para ele antes de abrir a tela.
  const requestedId = searchParams.get(CHALLENGE_PARAM)
  if (requestedId !== null) {
    const isKnown = ongoing.some(({ id }) => id === requestedId)
    // O cache do aparelho pode ser de antes deste desafio: espera a lista nova.
    if (!isKnown && isFetching) return <SplashScreen />
    return <OpenRequestedChallenge challengeId={isKnown ? requestedId : null} userId={user.id} />
  }

  if (currentPhase === null) return null // não acontece: tratado acima
  if (!isAllowed) {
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

  // Lobby e Criar desafio não são de um desafio, mesmo que a pessoa já esteja em outro.
  if (!challenge || phase === 'none') return <Outlet />
  return (
    // key: ao trocar de desafio, nada da tela do outro (filtros, formulários) fica para trás.
    <ChallengeProvider
      key={challenge.id}
      challenge={challenge}
      otherChallenge={ongoing.find(({ id }) => id !== challenge.id) ?? null}
      userId={user.id}
    >
      {ongoing.map(({ id }) => (
        <ChallengeRealtime key={id} challengeId={id} userId={user.id} />
      ))}
      <Outlet />
    </ChallengeProvider>
  )
}

/** Troca para o desafio pedido no endereço (?desafio=…) e limpa o parâmetro. null = ele já acabou. */
function OpenRequestedChallenge({ challengeId, userId }: { challengeId: string | null; userId: string }) {
  const navigate = useNavigate()
  const { pathname, search, state } = useLocation()

  useEffect(() => {
    if (challengeId) selectChallenge(userId, challengeId)
    const params = new URLSearchParams(search)
    params.delete(CHALLENGE_PARAM)
    void navigate({ pathname, search: params.toString() }, { replace: true, state: state as unknown })
  }, [challengeId, navigate, pathname, search, state, userId])

  return <SplashScreen />
}

/**
 * Atualização ao vivo (check-ins, reações e cutucadas do parceiro).
 * Fica aqui, e não no AppShell, para valer também no Novo Check-in, que
 * abre fora das abas: assim o toggle "Treinamos juntos" reage na hora a um
 * check-in do parceiro. Trocar de aba não reconecta.
 */
function ChallengeRealtime({ challengeId, userId }: { challengeId: string; userId: string }) {
  useChallengeRealtime(challengeId, userId)
  return null
}
