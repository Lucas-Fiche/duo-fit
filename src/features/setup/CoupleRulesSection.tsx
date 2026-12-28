import { Stepper, Toggle } from '@/components/ui'
import { SetupSection } from './SetupSection'
import type { ChallengeDraft } from './useChallengeDraft'

type Props = {
  draft: ChallengeDraft
  onChange: (patch: Partial<ChallengeDraft>) => void
}

export function CoupleRulesSection({ draft, onChange }: Props) {
  const isTeams = draft.mode === 'teams'

  return (
    <SetupSection step={4} title={isTeams ? 'Regras do Duelo' : 'Regras do Casal'}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <span className="font-display text-title-md tracking-tight text-on-surface">Days Off por pessoa</span>
          <span className="text-body-sm text-on-surface-variant">Proteja sua sequência.</span>
        </div>
        <Stepper
          label="Days Off por pessoa"
          value={draft.immunityCards}
          min={0}
          max={10}
          onChange={(immunityCards) => onChange({ immunityCards })}
        />
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <span className="font-display text-title-md tracking-tight text-on-surface">Bônus de Treino Junto (pts)</span>
          <span className="text-body-sm text-on-surface-variant">
            Soma {isTeams ? 'no placar' : 'na meta'} do casal, 1x por dia.
          </span>
        </div>
        <Stepper
          label="bônus de treino junto"
          value={draft.togetherBonusPts}
          min={0}
          max={10}
          onChange={(togetherBonusPts) => onChange({ togetherBonusPts })}
          valueClassName="text-tertiary"
        />
      </div>

      <hr className="border-t-2 border-stroke" />

      <div className="flex items-center justify-between gap-3">
        <span className="font-display text-title-md tracking-tight text-on-surface">
          Ativar lembrete semanal de peso
        </span>
        <Toggle
          label="Ativar lembrete semanal de peso"
          checked={draft.weeklyWeight}
          onChange={(weeklyWeight) => onChange({ weeklyWeight })}
        />
      </div>
    </SetupSection>
  )
}
