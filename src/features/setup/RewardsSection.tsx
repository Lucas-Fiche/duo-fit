import type { RewardKind, RewardOption } from '@/types/domain'
import { CoopGoalSelector } from './CoopGoalSelector'
import { NewRewardForm } from './NewRewardForm'
import { RewardCard } from './RewardCard'
import { SetupSection } from './SetupSection'
import type { ChallengeDraft } from './useChallengeDraft'

type Props = {
  draft: ChallengeDraft
  onChange: (patch: Partial<ChallengeDraft>) => void
  onSelectReward: (kind: RewardKind, rewardId: string) => void
  onAddReward: (kind: RewardKind, reward: RewardOption) => void
}

function RewardGrid({
  kind,
  options,
  selectedId,
  onSelect,
  onAdd,
}: {
  kind: RewardKind
  options: RewardOption[]
  selectedId: string | null
  onSelect: (id: string) => void
  onAdd: (reward: RewardOption) => void
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-2.5">
        {options.map((reward) => (
          <RewardCard
            key={reward.id}
            reward={reward}
            kind={kind}
            selected={reward.id === selectedId}
            onSelect={() => onSelect(reward.id)}
          />
        ))}
      </div>
      <NewRewardForm kind={kind} onAdd={onAdd} />
    </div>
  )
}

export function RewardsSection({ draft, onChange, onSelectReward, onAddReward }: Props) {
  return (
    <SetupSection step={2} title="Recompensas">
      <div className="flex flex-col gap-2">
        <h3 className="font-display text-title-md tracking-tight text-on-surface">Prêmio do Vencedor</h3>
        <p className="-mt-1 text-body-sm text-on-surface-variant">Pago por quem ficar em 2º lugar no placar.</p>
        <RewardGrid
          kind="x1"
          options={draft.rewardOptions}
          selectedId={draft.x1RewardId}
          onSelect={(id) => onSelectReward('x1', id)}
          onAdd={(reward) => onAddReward('x1', reward)}
        />
      </div>

      <hr className="border-t-2 border-stroke" />

      <CoopGoalSelector draft={draft} onChange={onChange} />

      <div className="flex flex-col gap-2">
        <h3 className="font-display text-title-md tracking-tight text-on-surface">Prêmio Conjunto (Cooperativo)</h3>
        <p className="-mt-1 text-body-sm text-on-surface-variant">Liberado quando a soma dos dois bater a meta.</p>
        <RewardGrid
          kind="coop"
          options={draft.rewardOptions}
          selectedId={draft.coopRewardId}
          onSelect={(id) => onSelectReward('coop', id)}
          onAdd={(reward) => onAddReward('coop', reward)}
        />
      </div>
    </SetupSection>
  )
}
