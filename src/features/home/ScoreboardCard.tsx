import { Badge, Card, CardTitle, Skeleton } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useScoreboard } from '@/hooks/useChallengeData'
import { PartnerScoreTile } from './PartnerScoreTile'

/** Card "Placar Competitivo (X1)". */
export function ScoreboardCard() {
  const { me, partner } = useChallenge()
  const { data: scores, isLoading } = useScoreboard()

  const myScore = scores?.find((score) => score.userId === me.user_id)
  const partnerScore = partner ? scores?.find((score) => score.userId === partner.user_id) : undefined

  // Selo de quem está na frente ("Lucas +4 pts") na cor de quem lidera.
  function renderLeaderBadge() {
    if (!myScore || !partnerScore || !partner) return null
    const diff = myScore.points - partnerScore.points
    if (diff === 0) return <Badge>Empate</Badge>
    const leader = diff > 0 ? me : partner
    return (
      <Badge tone={leader.color}>
        {leader.profile.display_name.split(' ')[0]} +{formatNumber(Math.abs(diff))} pts
      </Badge>
    )
  }

  return (
    <Card aria-label="Placar Competitivo X1" className="flex flex-col gap-3">
      <header className="flex items-center justify-between gap-2">
        <CardTitle>Placar Competitivo (X1)</CardTitle>
        {renderLeaderBadge()}
      </header>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-3">
          <Skeleton className="h-44" />
          <Skeleton className="h-44" />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <PartnerScoreTile member={me} score={myScore} isMe />
          {partner && <PartnerScoreTile member={partner} score={partnerScore} isMe={false} />}
        </div>
      )}
    </Card>
  )
}
