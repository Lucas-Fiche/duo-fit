import { ArrowLeft } from 'lucide-react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { Button, IconButton, QueryError, Skeleton } from '@/components/ui'
import { useRequiredUser } from '@/contexts/AuthContext'
import { useChallengeResult, useSkipResult } from '@/hooks/useChallengeResult'
import { getStandings } from '@/lib/standings'
import { CoopResultCard } from './CoopResultCard'
import { FinalScoreCard } from './FinalScoreCard'
import { ResultActions } from './ResultActions'
import { ResultHero } from './ResultHero'
import { RetrospectiveCard } from './RetrospectiveCard'

/**
 * Tela de fim do desafio (/resultado/:challengeId). Aparece sozinha uma vez
 * antes do Lobby, pela notificação "O desafio acabou!" ou pelo Histórico.
 */
export function ResultPage() {
  const { challengeId = '' } = useParams()
  const user = useRequiredUser()
  const navigate = useNavigate()
  const location = useLocation()
  const query = useChallengeResult(challengeId)
  const result = query.data
  const skipResult = useSkipResult()
  const standings = result && getStandings(result, user.id)

  // Aberta pelo Histórico? Mostra a seta de voltar para a lista.
  const cameFromHistory = (location.state as { fromHistory?: boolean } | null)?.fromHistory === true

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-7 px-4 pt-4 pb-10">
      {cameFromHistory && (
        <IconButton label="Voltar" onClick={() => navigate(-1)} className="self-start">
          <ArrowLeft className="size-5" />
        </IconButton>
      )}

      {!result || !standings ? (
        query.error ? (
          <div className="flex flex-col gap-3 pt-10">
            <QueryError query={query} />
            <Button variant="ghost" fullWidth onClick={skipResult}>
              Ir para o início
            </Button>
          </div>
        ) : (
          <>
            <Skeleton className="mt-8 h-24 rounded-2xl" />
            <Skeleton className="h-80 rounded-2xl" />
            <Skeleton className="h-40 rounded-2xl" />
          </>
        )
      ) : (
        <>
          <ResultHero result={result} />
          <FinalScoreCard result={result} standings={standings} userId={user.id} />
          {result.coop && <CoopResultCard result={result} coop={result.coop} />}
          <RetrospectiveCard result={result} userId={user.id} />
          <ResultActions result={result} standings={standings} />
        </>
      )}
    </main>
  )
}
