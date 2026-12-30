import { TeamBreakdown } from '@/components/duel/TeamBreakdown'
import { AvatarPair } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useScoreboard } from '@/hooks/useChallengeData'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import type { ChallengeTeam, TeamScore } from '@/types/domain'

/** Um lado do placar: fotos do casal, nome, soma e de onde ela vem (TeamBreakdown). */
export function TeamScoreTile({ team, score }: { team: ChallengeTeam; score: TeamScore | undefined }) {
  const { me, challenge } = useChallenge()
  const { data: scores } = useScoreboard()

  return (
    <section aria-label={team.name} className="row-span-4 grid min-w-0 grid-cols-1 grid-rows-subgrid justify-items-center text-center">
      <AvatarPair members={team.members} size="duel" />
      <h3 className="line-clamp-2 w-full font-display text-label-lg font-extrabold break-words text-on-surface">
        {team.name}
      </h3>
      <p className={cn('flex items-baseline gap-0.5', PARTNER_STYLES[team.color].text)}>
        <span className="tabular font-display text-3xl leading-none font-black tracking-tight sm:text-4xl">
          {formatNumber(score?.totalPoints ?? 0)}
        </span>
        <span className="font-display text-[10px] font-extrabold tracking-wide uppercase opacity-80">pts</span>
      </p>
      <TeamBreakdown
        color={team.color}
        members={team.members}
        scores={scores}
        bonusPoints={challenge.together_bonus_pts > 0 ? (score?.bonusPoints ?? 0) : null}
        userId={me.user_id}
        className={cn('mt-1.5', PARTNER_STYLES[team.color].softBg)}
      />
    </section>
  )
}
