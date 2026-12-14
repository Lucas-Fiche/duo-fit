import { ArrowLeft, History } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router'
import { BottomNav } from '@/components/layout/BottomNav'
import { Card, ErrorMessage, IconButton, Skeleton } from '@/components/ui'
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
          'mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-4 pt-4',
          showNav ? 'pb-nav-clearance' : 'pb-10',
        )}
      >
        <header className="flex flex-col items-start gap-4">
          {/* Aberta direto pelo link (sem página anterior)? Volta para o início. */}
          <IconButton label="Voltar" onClick={() => (location.key === 'default' ? navigate('/') : navigate(-1))}>
            <ArrowLeft className="size-5" />
          </IconButton>
          <h1 className="font-display text-[28px] leading-[34px] font-black tracking-tight text-on-surface">
            Histórico de desafios
          </h1>
        </header>

        {isLoading ? (
          <Skeleton className="h-72 rounded-2xl" />
        ) : error ? (
          <ErrorMessage message={getErrorMessage(error)} />
        ) : challenges?.length ? (
          challenges.map((challenge) => <PastChallengeCard key={challenge.id} challenge={challenge} />)
        ) : (
          <Card className="flex flex-col items-center gap-3 px-6 py-10 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-surface-container-low">
              <History className="size-7 text-on-surface-variant" aria-hidden />
            </span>
            <p className="text-body-md text-on-surface-variant">
              Nenhum desafio encerrado ainda. Quando um desafio terminar, o resultado final fica guardado aqui.
            </p>
          </Card>
        )}
      </main>
      {showNav && <BottomNav />}
    </>
  )
}
