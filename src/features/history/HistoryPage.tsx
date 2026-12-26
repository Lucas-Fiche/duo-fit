import { ArrowLeft } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router'
import { Mascot } from '@/components/brand/Mascot'
import { BottomNav } from '@/components/layout/BottomNav'
import { buttonClasses, ErrorMessage, IconButton, Skeleton } from '@/components/ui'
import { cn } from '@/lib/cn'
import { useRequiredUser } from '@/contexts/AuthContext'
import { useChallengeHistory } from '@/hooks/useChallengeHistory'
import { useCurrentChallenge } from '@/hooks/useChallenges'
import { getErrorMessage } from '@/lib/errors'
import { getStandings } from '@/lib/standings'
import { PastChallengeCard } from './PastChallengeCard'

/** Histórico de desafios encerrados (acessível pelo Perfil e pelo Lobby). */
export function HistoryPage() {
  const navigate = useNavigate()
  const user = useRequiredUser()
  const location = useLocation()
  const { data: challenges, isLoading, error } = useChallengeHistory()
  // Vindo do Perfil (desafio ativo), mantém a navegação inferior das abas.
  // Vindo do Lobby (sem desafio), as abas não levariam a lugar nenhum.
  const { data: current } = useCurrentChallenge()
  const showNav = current?.status === 'active'

  const isEmpty = !isLoading && !error && challenges?.length === 0

  return (
    <>
      <main
        className={cn(
          'mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-4 pt-4',
          showNav ? 'pb-nav-clearance' : 'pb-10',
        )}
      >
        {/* Aberta direto pelo link (sem página anterior)? Volta para o início. */}
        <IconButton
          label="Voltar"
          className="self-start"
          onClick={() => (location.key === 'default' ? navigate('/') : navigate(-1))}
        >
          <ArrowLeft className="size-5" />
        </IconButton>

        {/* Cabeçalho com a dupla folheando o álbum. Vazio, ele mesmo vira o aviso. */}
        <header className="flex flex-col items-center gap-2 text-center">
          <Mascot pose="history" className="w-44" />
          <span className="font-display text-label-sm font-extrabold tracking-wide text-primary uppercase">
            Histórico de desafios
          </span>
          <h1 className="font-display text-[28px] leading-[34px] font-black tracking-tight text-on-surface">
            Nossas memórias
          </h1>
          {challenges && challenges.length > 0 && (
            <p className="text-body-md text-on-surface-variant">Olha só tudo o que vocês já conquistaram juntos! 🏆</p>
          )}
          {isEmpty && (
            <>
              <p className="text-body-md text-balance text-on-surface-variant">
                Seu histórico está pronto para ser preenchido! Conclua seu primeiro desafio para guardar suas conquistas
                aqui.
              </p>
              {/* Vindo do Lobby não há desafio atual: o convite é para criar o primeiro. */}
              <Link
                to={current ? '/' : '/desafio/novo'}
                className={buttonClasses({ fullWidth: true, className: 'mt-3' })}
              >
                {current ? 'Ver desafio atual' : 'Criar meu primeiro desafio'}
              </Link>
            </>
          )}
        </header>

        {isLoading ? (
          <Skeleton className="h-72 rounded-2xl" />
        ) : error ? (
          <ErrorMessage message={getErrorMessage(error)} />
        ) : (
          challenges?.map((challenge) => (
            <PastChallengeCard key={challenge.id} challenge={challenge} standings={getStandings(challenge, user.id)} />
          ))
        )}
      </main>
      {showNav && <BottomNav />}
    </>
  )
}
