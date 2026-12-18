import { Crown } from 'lucide-react'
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

  // Ao lado do título: quem lidera e a vantagem, texto com ícone na cor da pessoa
  // (mesmo acabamento do "✓ No ritmo" da Meta Cooperativa, sem pílula).
  function renderLeader() {
    if (!hasBoth || !partner) return null
    const base = 'inline-flex max-w-full items-center gap-1 font-display text-label-lg font-extrabold whitespace-nowrap'
    if (diff === 0) return <span className={cn(base, 'text-on-surface-variant')}>Empate</span>
    const meLeads = diff > 0
    const leader = meLeads ? me : partner
    const name = meLeads ? 'Você' : firstName(leader.profile.display_name)
    const lead = formatNumber(Math.abs(diff))
    return (
      <span className={cn(base, PARTNER_STYLES[leader.color].text)}>
        <Crown className="size-4 shrink-0" aria-hidden />
        {/* Sem "pts": é a vantagem no placar, não pontos ganhos agora. */}
        {/* Só o nome encolhe (com …) se faltar espaço; ícone e vantagem ficam inteiros. */}
        <span aria-hidden className="min-w-0 truncate">
          {name}
        </span>
        <span aria-hidden className="tabular shrink-0">{`+${lead}`}</span>
        <span className="sr-only">
          {meLeads ? 'Você está' : `${name} está`} na frente por {lead} {Math.abs(diff) === 1 ? 'ponto' : 'pontos'}
        </span>
      </span>
    )
  }

  return (
    <PageSection title="Placar Competitivo" aside={renderLeader()} alignAside="center">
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
