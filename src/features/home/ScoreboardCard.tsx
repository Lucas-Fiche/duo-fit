import vsGoldUrl from '@/assets/brand/vs-gold.webp'
import { cardClasses, Skeleton } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useScoreboard } from '@/hooks/useChallengeData'
import { cn } from '@/lib/cn'
import { firstName } from '@/lib/names'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import { PageSection } from '@/components/layout/PageSection'
import { PartnerScoreTile } from './PartnerScoreTile'
import { TugOfWarBar } from './TugOfWarBar'

/**
 * Seção "Placar Competitivo" em clima de duelo: você à esquerda, o parceiro à
 * direita, o VS dourado no meio e o cabo de guerra das capivaras na base.
 */
export function ScoreboardCard() {
  const { me, partner } = useChallenge()
  const { data: scores, isLoading } = useScoreboard()

  const myScore = scores?.find((score) => score.userId === me.user_id)
  const partnerScore = partner ? scores?.find((score) => score.userId === partner.user_id) : undefined
  const myPoints = myScore?.points ?? 0
  const partnerPoints = partnerScore?.points ?? 0
  const diff = myPoints - partnerPoints
  const hasBoth = Boolean(myScore && partnerScore && partner)

  // Pílula à direita do título: quem lidera (na cor dele) ou "Empate" neutro.
  function renderLeader() {
    if (!hasBoth || !partner) return null
    if (diff === 0) {
      return (
        <span className="rounded-full bg-surface-container-low px-2.5 py-1 font-display font-extrabold text-on-surface-variant">
          Empate
        </span>
      )
    }
    const leader = diff > 0 ? me : partner
    const styles = PARTNER_STYLES[leader.color]
    return (
      <span className={cn('rounded-full px-2.5 py-1 font-display font-extrabold', styles.softBg, styles.text)}>
        🔥 {firstName(leader.profile.display_name)} <span className="tabular">+{formatNumber(Math.abs(diff))} pts</span>
      </span>
    )
  }

  return (
    <PageSection title="Placar Competitivo" aside={renderLeader()}>
      {isLoading ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : (
        <div className={cardClasses({ className: 'px-3 py-4 sm:px-5' })}>
          {/* Grade simétrica: colunas iguais nas pontas e o VS com a largura dele no meio. */}
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1 sm:gap-2">
            <PartnerScoreTile member={me} score={myScore} isMe isLeader={hasBoth && diff > 0} />
            {/* VS dourado: WebP de 192px (~11 KB), exibido a 80–96px (64px em telas < 360px,
                para não encostar nos avatares). Decorativo. */}
            <img
              src={vsGoldUrl}
              alt=""
              width={80}
              height={80}
              decoding="async"
              draggable={false}
              className="size-20 object-contain drop-shadow-sm select-none max-[359px]:size-16 sm:size-24"
            />
            {partner && (
              <PartnerScoreTile member={partner} score={partnerScore} isMe={false} isLeader={hasBoth && diff < 0} />
            )}
          </div>

          {partner && (
            <TugOfWarBar
              left={{ name: 'Você', color: me.color, points: myPoints }}
              right={{ name: firstName(partner.profile.display_name), color: partner.color, points: partnerPoints }}
            />
          )}
        </div>
      )}
    </PageSection>
  )
}
