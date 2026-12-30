import { TugOfWarTeams } from '@/components/duel/TugOfWarTeams'
import { PageSection } from '@/components/layout/PageSection'
import { cardClasses, QueryError, Skeleton } from '@/components/ui'
import { CHALLENGE_MODES } from '@/constants/challengeModes'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useDuelScore } from '@/hooks/useChallengeData'
import { LeadLabel } from '../LeadLabel'
import { TugBar } from '../TugBar'
import { VersusMark } from '../VersusMark'
import { TeamScoreTile } from './TeamScoreTile'

/**
 * Placar do Duelo entre Casais: meu casal sempre à esquerda, o adversário à
 * direita, os mascotes puxando a mesma corda e a barra proporcional embaixo.
 */
export function DuelScoreCard() {
  const { duel } = useChallenge()
  const { query, mine, rival } = useDuelScore()
  if (!duel?.rivalTeam) return null

  const { myTeam, rivalTeam } = duel
  const myPoints = mine?.totalPoints ?? 0
  const rivalPoints = rival?.totalPoints ?? 0
  const diff = myPoints - rivalPoints
  const leader = diff > 0 ? { name: 'Seu casal', color: myTeam.color } : rivalTeam

  return (
    <PageSection
      title={CHALLENGE_MODES.teams.scoreboard}
      aside={mine && rival && <LeadLabel leader={diff === 0 ? null : leader} lead={Math.abs(diff)} />}
      alignAside="center"
    >
      {!query.data ? (
        query.error ? <QueryError query={query} /> : <Skeleton className="h-80 rounded-2xl" />
      ) : (
        <div className={cardClasses({ className: 'flex flex-col gap-4 px-3 py-4 sm:px-5' })}>
          <div className="relative">
            <TugOfWarTeams
              left={myTeam.mascot}
              right={rivalTeam.mascot}
              leading={diff === 0 ? null : diff > 0 ? 'left' : 'right'}
            />
            {/* No vão entre as cabeças, acima da corda: não cobre orelhas, bicos nem mãos. */}
            <VersusMark className="absolute -top-2 left-1/2 aspect-square h-auto w-[14%] -translate-x-1/2" />
          </div>
          <TugBar
            left={{ color: myTeam.color, points: myPoints }}
            right={{ color: rivalTeam.color, points: rivalPoints }}
          />
          {/* 4 linhas compartilhadas (fotos, nome, pontos, detalhe): um nome maior não desalinha o outro lado. */}
          <div className="grid grid-cols-2 grid-rows-[repeat(4,auto)] gap-x-3 gap-y-1.5">
            <TeamScoreTile team={myTeam} score={mine} isLeader={diff > 0} />
            <TeamScoreTile team={rivalTeam} score={rival} isLeader={diff < 0} />
          </div>
        </div>
      )}
    </PageSection>
  )
}
