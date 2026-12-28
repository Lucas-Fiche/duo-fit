import { RewardArt } from '@/components/reward/RewardArt'
import { CHALLENGE_MODES } from '@/constants/challengeModes'
import { GOAL_INTENSITIES } from '@/lib/coopGoal'
import { formatDateBR } from '@/lib/dates'
import { formatDays, formatNumber } from '@/lib/format'
import type { RewardOption } from '@/types/domain'
import { SetupSection } from './SetupSection'
import { findReward, getDraftCoopGoal, type ChallengeDraft } from './useChallengeDraft'

/**
 * Resumo final logo acima do botão de criar. A meta mostrada aqui é
 * exatamente o número enviado ao banco: como ela é recalculada quando o
 * catálogo ou a duração mudam, o valor visto lá em cima podia ficar
 * desatualizado (era a divergência 300 × 290).
 */
export function DraftSummary({ draft }: { draft: ChallengeDraft }) {
  const intensity = GOAL_INTENSITIES.find((item) => item.id === draft.coopGoalMode)
  const isTeams = draft.mode === 'teams'

  const rows = [
    ...(isTeams ? [{ label: 'Seu casal', value: draft.team.name.trim() }] : []),
    { label: 'Início', value: draft.startDate ? formatDateBR(draft.startDate) : '—' },
    { label: 'Duração', value: formatDays(draft.durationDays) },
    { label: CHALLENGE_MODES[draft.mode].winnerPrize, value: <RewardValue reward={findReward(draft, draft.winnerRewardId)} /> },
    ...(isTeams
      ? []
      : [
          {
            label: 'Meta do casal',
            value: `${formatNumber(getDraftCoopGoal(draft))} pts (${intensity ? intensity.label : 'personalizada'})`,
          },
          { label: 'Prêmio da meta', value: <RewardValue reward={findReward(draft, draft.coopRewardId)} /> },
        ]),
  ]

  return (
    <SetupSection title="Resumo">
      <dl className="flex flex-col divide-y-2 divide-stroke text-body-md">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
            <dt className="text-on-surface-variant">{row.label}</dt>
            <dd className="text-right font-display font-extrabold text-on-surface">{row.value}</dd>
          </div>
        ))}
      </dl>
    </SetupSection>
  )
}

/** Prêmio na linha do resumo: nome e imagem, ou um traço enquanto não foi escolhido. */
function RewardValue({ reward }: { reward: RewardOption | undefined }) {
  if (!reward) return '—'
  return (
    <span className="flex items-center justify-end gap-2">
      {reward.title}
      <RewardArt emoji={reward.emoji} className="-my-1 size-9" />
    </span>
  )
}
