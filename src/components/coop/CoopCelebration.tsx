import { Mascot } from '@/components/brand/Mascot'
import { RewardArt } from '@/components/reward/RewardArt'

/**
 * Comemoração da meta cooperativa batida: a dupla com o troféu e o prêmio
 * do casal. Aparece no topo do card da meta (Home e tela de resultado).
 */
export function CoopCelebration({
  reward,
  lazy = false,
}: {
  reward?: { emoji: string; title: string }
  lazy?: boolean
}) {
  return (
    <div className="flex flex-col items-center gap-2 border-b-2 border-stroke pb-4 text-center">
      <Mascot pose="goal-reached" lazy={lazy} className="w-40" />
      <p className="font-display text-headline-md tracking-tight text-balance text-on-surface">
        Vocês conseguiram! Meta cooperativa batida! 🏆
      </p>
      {reward && (
        <div className="flex max-w-full items-center gap-3 rounded-2xl border-2 border-tertiary-line bg-tertiary-soft py-2 pr-4 pl-2 text-left">
          <RewardArt emoji={reward.emoji} className="size-16" />
          <p className="flex min-w-0 flex-col text-body-sm text-on-surface-variant">
            Hora de aproveitar:
            <strong className="font-display text-title-md font-extrabold tracking-tight break-words text-tertiary">
              {reward.title}
            </strong>
          </p>
        </div>
      )}
    </div>
  )
}
