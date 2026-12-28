import { Check, Trophy } from 'lucide-react'
import { CoopCelebration } from '@/components/coop/CoopCelebration'
import { CoopProgressBar } from '@/components/coop/CoopProgressBar'
import { buildCoopSegments } from '@/components/coop/buildCoopSegments'
import { cardClasses, QueryError, Skeleton } from '@/components/ui'
import { rewardOf } from '@/constants/rewards'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useCoopProgress, useScoreboard } from '@/hooks/useChallengeData'
import { useChallengeTiming } from '@/hooks/useChallengeToday'
import { getCoopPace } from '@/lib/coopPace'
import { formatNumber } from '@/lib/format'
import { CoopPaceBadge } from './CoopPaceBadge'
import { RewardArt } from '@/components/reward/RewardArt'
import { PageSection } from '@/components/layout/PageSection'
import { ShareButton } from '@/features/share/ShareButton'
import { coopShareContent } from '@/features/share/shareContent'

/** A partir daqui (em %) aparece o selo "Quase lá!". */
const ALMOST_THERE_PERCENT = 80

/** Seção "Meta Cooperativa": soma dos dois + bônus de Treino Junto, rumo ao prêmio. */
export function CoopGoalCard({ goalPts }: { goalPts: number }) {
  const { challenge } = useChallenge()
  const progress = useCoopProgress()
  const coop = progress.data
  const { data: scores } = useScoreboard()
  const { today } = useChallengeTiming()
  const reward = rewardOf(challenge.rewards, 'coop')

  const total = coop?.totalPoints ?? 0
  // A meta nunca é 0 (regra do banco): se a consulta vier vazia, usa a do desafio
  // em vez de "comemorar" com 0 pontos.
  const goal = coop?.goalPoints || goalPts
  const reached = goal > 0 && total >= goal
  const percent = goal > 0 ? Math.floor((total / goal) * 100) : 0
  // Reta final: um selo discreto de "quase lá" antes da comemoração dos 100%.
  const almostThere = !reached && percent >= ALMOST_THERE_PERCENT
  const pace = getCoopPace({
    total,
    goal,
    startDate: challenge.start_date,
    endDate: challenge.end_date,
    today,
  })

  return (
    <PageSection
      title="Meta Cooperativa"
      aside={
        coop && (
          <span className="flex items-center gap-2">
            {almostThere && (
              <span className="inline-flex items-center gap-1 rounded-full border-2 border-tertiary-line bg-tertiary-soft px-2 py-0.5 font-display text-label-sm font-extrabold text-tertiary">
                <Trophy className="size-3.5" aria-hidden /> Quase lá!
              </span>
            )}
            <span className="tabular font-display font-extrabold text-tertiary">{percent}%</span>
          </span>
        )
      }
    >
      {/* cardClasses (e não <Card>): o <Card> já põe p-4, e aqui o respiro é p-5 como no placar. */}
      <div className={cardClasses({ className: 'flex flex-col gap-3 p-5' })}>
        {reached && <CoopCelebration reward={reward} lazy />}
        {!coop && progress.error ? (
          <QueryError query={progress} />
        ) : !coop ? (
          <>
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-4" />
            <Skeleton className="h-3 w-48" />
          </>
        ) : (
          <>
            {/* Linha de cima: pontos à esquerda, ritmo à direita (mesma altura). */}
            <div className="flex items-center justify-between gap-3">
              <p className="tabular flex min-w-0 items-baseline gap-1.5 font-display font-extrabold">
                <span className="text-[32px] leading-none font-black tracking-tight text-tertiary">
                  {formatNumber(total)}
                </span>
                <span className="truncate text-title-md text-on-surface-variant">/ {formatNumber(goal)} pts</span>
              </p>
              <div className="shrink-0">
                {reached ? (
                  <span className="inline-flex items-center gap-1 font-display text-label-lg font-extrabold text-tertiary">
                    <Check className="size-4" aria-hidden /> Meta batida
                  </span>
                ) : (
                  pace && <CoopPaceBadge pace={pace} />
                )}
              </div>
            </div>

            {/* Barra na largura toda; o prêmio vai para o rodapé (não na ponta da barra). */}
            <CoopProgressBar
              segments={buildCoopSegments(challenge.members, scores, coop?.bonusPoints ?? 0)}
              goal={goal}
              compact
            />
          </>
        )}

        {/* Meta batida: o marco do casal vira um card para os Stories. */}
        {reached && (
          <ShareButton
            label="Compartilhar marco"
            content={coopShareContent(reward?.title)}
            totalLine={`Juntos: ${formatNumber(total)} / ${formatNumber(goal)} pts`}
            shareText="Batemos a meta cooperativa no DuoFit! 🏆"
          />
        )}

        {/* Rodapé do prêmio. Com a meta batida, a comemoração do topo já mostra
            o prêmio, então o rodapé sai (o prêmio nunca aparece duas vezes). */}
        {reward && !reached && (
          <div className="mt-1 flex items-center justify-between gap-3 border-t-2 border-surface-container-low pt-3">
            <span className="shrink-0 text-body-sm text-on-surface-variant">Prêmio da meta</span>
            <span className="flex min-w-0 items-center gap-2 font-display text-title-md tracking-tight text-on-surface">
              <span className="min-w-0 text-right text-balance break-words">{reward.title}</span>
              <RewardArt emoji={reward.emoji} className="-my-1 size-12" />
            </span>
          </div>
        )}
      </div>
    </PageSection>
  )
}
