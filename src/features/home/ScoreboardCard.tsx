import vsBadgeUrl from '@/assets/brand/vs-badge.webp'
import { cardClasses, Skeleton } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useScoreboard } from '@/hooks/useChallengeData'
import { cn } from '@/lib/cn'
import { firstName } from '@/lib/names'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import { PageSection } from '@/components/layout/PageSection'
import { PartnerScoreTile } from './PartnerScoreTile'

/** Seção "Placar Competitivo": um card branco com os dois lado a lado e o "VS" no meio. */
export function ScoreboardCard() {
  const { me, partner } = useChallenge()
  const { data: scores, isLoading } = useScoreboard()

  const myScore = scores?.find((score) => score.userId === me.user_id)
  const partnerScore = partner ? scores?.find((score) => score.userId === partner.user_id) : undefined

  // Quem está na frente, em texto simples na cor de quem lidera (sem pílula).
  function renderLeader() {
    if (!myScore || !partnerScore || !partner) return null
    const diff = myScore.points - partnerScore.points
    if (diff === 0) return <span>Empate</span>
    const leader = diff > 0 ? me : partner
    return (
      <span className={cn('font-display font-extrabold', PARTNER_STYLES[leader.color].text)}>
        {firstName(leader.profile.display_name)} <span className="tabular">+{formatNumber(Math.abs(diff))}</span>
      </span>
    )
  }

  return (
    <PageSection title="Placar Competitivo" aside={renderLeader()}>
      {isLoading ? (
        <Skeleton className="h-60 rounded-2xl" />
      ) : (
        // Grade simétrica: colunas iguais nas pontas e o "VS" com a largura dele no meio.
        <div className={cardClasses({ className: 'grid grid-cols-[1fr_auto_1fr] items-stretch gap-2 p-5' })}>
          <PartnerScoreTile member={me} score={myScore} isMe />
          <div aria-hidden className="relative flex w-16 items-center justify-center">
            {/* Linha vertical bem sutil atrás do selo */}
            <span className="absolute inset-y-2 left-1/2 w-px -translate-x-1/2 bg-surface-container" />
            {/* Selo "VS" das capivaras: WebP de 192px (3x os 64px da tela, nítido no
                iPhone) com ~11 KB. Decorativo: os nomes já dizem quem disputa. */}
            <img
              src={vsBadgeUrl}
              alt=""
              width={64}
              height={64}
              decoding="async"
              draggable={false}
              className="relative size-16 select-none"
            />
          </div>
          {partner && <PartnerScoreTile member={partner} score={partnerScore} isMe={false} />}
        </div>
      )}
    </PageSection>
  )
}
