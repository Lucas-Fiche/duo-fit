import { ArrowLeft, History } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router'
import { BottomNav } from '@/components/layout/BottomNav'
import { ErrorMessage, IconButton, Skeleton } from '@/components/ui'
import { cn } from '@/lib/cn'
import { useChallengeHistory } from '@/hooks/useChallengeHistory'
import { useCurrentChallenge } from '@/hooks/useChallenges'
import { getErrorMessage } from '@/lib/errors'
import { PastChallengeCard } from './PastChallengeCard'

/** Histórico de desafios encerrados (acessível pelo Perfil e pelo Lobby). */
export function HistoryPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { data: challenges, isLoading, error } = useChallengeHistory()
  // Vindo do Perfil (desafio ativo), mantém a navegação inferior das abas.
  // Vindo do Lobby (sem desafio), as abas não levariam a lugar nenhum.
  const { data: current } = useCurrentChallenge()
  const showNav = current?.status === 'active'

  return (
    <>
      <main
        className={cn(
          'mx-auto flex min-h-dvh max-w-md flex-col gap-4 px-4 pt-4',
          showNav ? 'pb-nav-clearance' : 'pb-10',
        )}
      >
        <header className="flex items-center gap-2">
          {/* Aberta direto pelo link (sem página anterior)? Volta para o início. */}
          <IconButton label="Voltar" onClick={() => (location.key === 'default' ? navigate('/') : navigate(-1))}>
            <ArrowLeft className="size-5" />
          </IconButton>
          <h1 className="text-headline-md text-on-surface">Histórico de desafios</h1>
        </header>

        {isLoading ? (
          <Skeleton className="h-56" />
        ) : error ? (
          <ErrorMessage message={getErrorMessage(error)} />
        ) : challenges?.length ? (
          challenges.map((challenge) => <PastChallengeCard key={challenge.id} challenge={challenge} />)
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-lg bg-surface-container-lowest px-6 py-10 text-center shadow-card">
            <History className="size-8 text-on-surface-variant" aria-hidden />
            <p className="text-body-md text-on-surface-variant">
              Nenhum desafio encerrado ainda. Quando um desafio terminar, o resultado final fica guardado aqui.
            </p>
          </div>
        )}
      </main>
      {showNav && <BottomNav />}
    </>
  )
}
