import { Mascot } from '@/components/brand/Mascot'

/**
 * Comemoração da meta cooperativa batida: a dupla com o troféu e o prêmio
 * do casal. Aparece no topo do card da meta (Home e tela de resultado).
 */
export function CoopCelebration({ rewardTitle, lazy = false }: { rewardTitle?: string; lazy?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2 border-b-2 border-stroke pb-4 text-center">
      <Mascot pose="goal-reached" lazy={lazy} className="w-40" />
      <p className="font-display text-headline-md tracking-tight text-balance text-on-surface">
        Vocês conseguiram! Meta cooperativa batida! 🏆
      </p>
      {rewardTitle && (
        <p className="text-body-md text-on-surface-variant">
          Hora de aproveitar: <strong className="font-display font-extrabold text-tertiary">{rewardTitle}</strong>
        </p>
      )}
    </div>
  )
}
