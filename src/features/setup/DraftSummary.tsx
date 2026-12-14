import { formatNumber } from '@/constants/activities'
import { GOAL_INTENSITIES } from '@/lib/coopGoal'
import { formatDateBR } from '@/lib/dates'
import { SetupSection } from './SetupSection'
import type { ChallengeDraft } from './useChallengeDraft'

type Props = {
  draft: ChallengeDraft
  /** A mesma meta que vai para o banco: quem chama passa getDraftCoopGoal(draft). */
  coopGoal: number
}

/**
 * Resumo final logo acima do botão de criar. A meta mostrada aqui é
 * exatamente o número enviado ao banco: como ela é recalculada quando o
 * catálogo ou a duração mudam, o valor visto lá em cima podia ficar
 * desatualizado (era a divergência 300 × 290).
 */
export function DraftSummary({ draft, coopGoal }: Props) {
  const intensity = GOAL_INTENSITIES.find((item) => item.id === draft.coopGoalMode)
  const findReward = (id: string | null) => draft.rewardOptions.find((reward) => reward.id === id)
  const x1Reward = findReward(draft.x1RewardId)
  const coopReward = findReward(draft.coopRewardId)

  const rows = [
    { label: 'Início', value: draft.startDate ? formatDateBR(draft.startDate) : '—' },
    { label: 'Duração', value: `${draft.durationDays} dias` },
    {
      label: 'Meta do casal',
      value: `${formatNumber(coopGoal)} pts (${intensity ? intensity.label : 'personalizada'})`,
    },
    { label: 'Prêmio do Vencedor', value: x1Reward ? `${x1Reward.emoji} ${x1Reward.title}` : '—' },
    { label: 'Prêmio da meta', value: coopReward ? `${coopReward.emoji} ${coopReward.title}` : '—' },
  ]

  return (
    <SetupSection title="Resumo">
      <dl className="flex flex-col divide-y-2 divide-stroke text-body-md">
        {rows.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
            <dt className="text-on-surface-variant">{row.label}</dt>
            <dd className="text-right font-display font-extrabold text-on-surface">{row.value}</dd>
          </div>
        ))}
      </dl>
    </SetupSection>
  )
}
