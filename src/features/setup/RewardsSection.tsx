import { Info } from 'lucide-react'
import { CHALLENGE_MODES } from '@/constants/challengeModes'
import type { RewardKind, RewardOption } from '@/types/domain'
import { CoopGoalSelector } from './CoopGoalSelector'
import { NewRewardForm } from './NewRewardForm'
import { RewardCard } from './RewardCard'
import { SetupSection } from './SetupSection'
import { fieldError, type DraftError } from './draftValidation'
import type { ChallengeDraft } from './useChallengeDraft'

export type RewardsSectionProps = {
  draft: ChallengeDraft
  onChange: (patch: Partial<ChallengeDraft>) => void
  onSelectReward: (kind: RewardKind, rewardId: string) => void
  onAddReward: (kind: RewardKind, reward: RewardOption) => void
  /** Erros da validação (aparecem depois da 1ª tentativa de criar). */
  errors: DraftError[]
}

function RewardGrid({
  kind,
  label,
  options,
  selectedId,
  onSelect,
  onAdd,
  error,
}: {
  kind: RewardKind
  label: string
  options: RewardOption[]
  selectedId: string | null
  onSelect: (id: string) => void
  onAdd: (reward: RewardOption) => void
  error?: string
}) {
  const messageId = `reward-${kind}-message`
  return (
    <div className="flex flex-col gap-2">
      {/* tabIndex -1: recebe o foco quando o envio aponta este erro (o leitor de tela lê a mensagem). */}
      <div
        id={`reward-${kind}`}
        tabIndex={-1}
        role="group"
        aria-label={label}
        aria-describedby={error ? messageId : undefined}
        className="grid grid-cols-2 gap-2.5 rounded-md outline-none"
      >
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
      {error && (
        <span id={messageId} className="text-body-sm text-error">
          {error}
        </span>
      )}
      <NewRewardForm kind={kind} onAdd={onAdd} />
    </div>
  )
}

export function RewardsSection({ draft, onChange, onSelectReward, onAddReward, errors }: RewardsSectionProps) {
  const isTeams = draft.mode === 'teams'
  const winnerPrize = CHALLENGE_MODES[draft.mode].winnerPrize

  return (
    <SetupSection step={2} title="Recompensas">
      <div className="flex flex-col gap-2">
        <h3 className="font-display text-title-md tracking-tight text-on-surface">{winnerPrize}</h3>
        <p className="-mt-1 text-body-sm text-on-surface-variant">
          {isTeams ? 'Pago pelo casal que ficar em 2º lugar.' : 'Pago por quem ficar em 2º lugar no placar.'}
        </p>
        <RewardGrid
          kind="x1"
          label={winnerPrize}
          options={draft.rewardOptions}
          selectedId={draft.winnerRewardId}
          onSelect={(id) => onSelectReward('x1', id)}
          onAdd={(reward) => onAddReward('x1', reward)}
          error={fieldError(errors, 'winnerReward')}
        />
      </div>

      {isTeams ? (
        <p className="flex gap-2 rounded-md border-2 border-stroke bg-surface-container-low px-3 py-2.5 text-body-sm text-on-surface-variant">
          <Info className="mt-px size-4 shrink-0" aria-hidden />
          Nesta modalidade não há Meta Cooperativa — a disputa é direta pela maior soma entre os casais.
        </p>
      ) : (
        <>
          <hr className="border-t-2 border-stroke" />

          <CoopGoalSelector draft={draft} onChange={onChange} error={fieldError(errors, 'coopGoal')} />

          <div className="flex flex-col gap-2">
            <h3 className="font-display text-title-md tracking-tight text-on-surface">Prêmio Conjunto (Cooperativo)</h3>
            <p className="-mt-1 text-body-sm text-on-surface-variant">Liberado quando a soma dos dois bater a meta.</p>
            <RewardGrid
              kind="coop"
              label="Prêmio Conjunto"
              options={draft.rewardOptions}
              selectedId={draft.coopRewardId}
              onSelect={(id) => onSelectReward('coop', id)}
              onAdd={(reward) => onAddReward('coop', reward)}
              error={fieldError(errors, 'coopReward')}
            />
          </div>
        </>
      )}
    </SetupSection>
  )
}
