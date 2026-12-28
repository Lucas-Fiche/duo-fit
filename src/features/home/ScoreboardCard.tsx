import { cardClasses, QueryError, Skeleton } from '@/components/ui'
import { CHALLENGE_MODES } from '@/constants/challengeModes'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useScoreboard } from '@/hooks/useChallengeData'
import { firstName } from '@/lib/names'
import { PageSection } from '@/components/layout/PageSection'
import { LeadLabel } from './LeadLabel'
import { PartnerScoreTile } from './PartnerScoreTile'
import { TugOfWarBar } from './TugOfWarBar'
import { VersusMark } from './VersusMark'

/**
 * Seção "Placar Competitivo" em clima de duelo: você à esquerda, o parceiro à
 * direita, o VS dourado no meio e o cabo de guerra das capivaras na base.
 */
export function ScoreboardCard() {
  const { me, partner } = useChallenge()
  const scoreboard = useScoreboard()
  const scores = scoreboard.data

  const myScore = scores?.find((score) => score.userId === me.user_id)
  const partnerScore = partner ? scores?.find((score) => score.userId === partner.user_id) : undefined
  const myPoints = myScore?.points ?? 0
  const partnerPoints = partnerScore?.points ?? 0
  const diff = myPoints - partnerPoints
  const hasBoth = Boolean(myScore && partnerScore && partner)

  const partnerName = partner ? firstName(partner.profile.display_name) : ''
  const leader =
    diff === 0 || !partner
      ? null
      : diff > 0
        ? { name: 'Você', color: me.color }
        : { name: partnerName, color: partner.color }

  return (
    <PageSection
      title={CHALLENGE_MODES.couple.scoreboard}
      aside={hasBoth && <LeadLabel leader={leader} lead={Math.abs(diff)} />}
      alignAside="center"
    >
      {!scores ? (
        // Sem dados, nunca mostra 0 × 0: pareceria um placar de verdade.
        scoreboard.error ? <QueryError query={scoreboard} /> : <Skeleton className="h-64 rounded-2xl" />
      ) : (
        <div className={cardClasses({ className: 'px-3 py-4 sm:px-5' })}>
          {/* Grade simétrica: colunas iguais nas pontas e o VS com a largura dele no meio. */}
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1 sm:gap-2">
            <PartnerScoreTile member={me} score={myScore} isMe isLeader={hasBoth && diff > 0} />
            {/* 80–96px, e 64px em telas < 360px para não encostar nos avatares. */}
            <VersusMark className="size-20 max-[359px]:size-16 sm:size-24" />
            {partner && (
              <PartnerScoreTile member={partner} score={partnerScore} isMe={false} isLeader={hasBoth && diff < 0} />
            )}
          </div>

          {partner && (
            <TugOfWarBar
              left={{ name: 'Você', color: me.color, points: myPoints }}
              right={{ name: partnerName, color: partner.color, points: partnerPoints }}
            />
          )}
        </div>
      )}
    </PageSection>
  )
}
