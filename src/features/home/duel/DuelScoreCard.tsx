import { TeamArt } from '@/components/duel/TeamArt'
import { PageSection } from '@/components/layout/PageSection'
import { cardClasses, Skeleton } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useDuelScore } from '@/hooks/useChallengeData'
import { LeadLabel } from '../LeadLabel'
import { TugBar } from '../TugBar'
import { TugPuller } from '../TugPuller'
import { VersusMark } from '../VersusMark'
import { TeamScoreTile } from './TeamScoreTile'

/**
 * Placar do Duelo entre Casais: meu casal sempre à esquerda, o adversário à
 * direita, os mascotes puxando a mesma corda e a barra proporcional embaixo.
 */
export function DuelScoreCard() {
  const { duel } = useChallenge()
  const { mine, rival, isLoading } = useDuelScore()
  if (!duel?.rivalTeam) return null

  const { myTeam, rivalTeam } = duel
  const myPoints = mine?.totalPoints ?? 0
  const rivalPoints = rival?.totalPoints ?? 0
  const diff = myPoints - rivalPoints
  const leader = diff > 0 ? { name: 'Seu casal', color: myTeam.color } : rivalTeam

  return (
    <PageSection
      title="Placar do Duelo"
      aside={mine && rival && <LeadLabel leader={diff === 0 ? null : leader} lead={Math.abs(diff)} />}
      alignAside="center"
    >
      {isLoading ? (
        <Skeleton className="h-80 rounded-2xl" />
      ) : (
        <div className={cardClasses({ className: 'flex flex-col gap-4 px-3 py-4 sm:px-5' })}>
          {/* As duas imagens se encostam no meio: a corda de uma continua na da outra. */}
          <div className="relative flex">
            <TugPuller side="left" pulling={diff > 0} className="w-1/2">
              <TeamArt mascot={myTeam.mascot} side="left" />
            </TugPuller>
            <TugPuller side="right" pulling={diff < 0} className="w-1/2">
              <TeamArt mascot={rivalTeam.mascot} side="right" />
            </TugPuller>
            {/* No vão entre as cabeças, acima da corda: não cobre orelhas nem mãos. */}
            <VersusMark className="absolute -top-2 left-1/2 size-14 -translate-x-1/2 sm:size-16" />
          </div>
          <TugBar
            left={{ color: myTeam.color, points: myPoints }}
            right={{ color: rivalTeam.color, points: rivalPoints }}
          />
          <div className="grid grid-cols-2 gap-3">
            <TeamScoreTile team={myTeam} score={mine} />
            <TeamScoreTile team={rivalTeam} score={rival} />
          </div>
        </div>
      )}
    </PageSection>
  )
}
