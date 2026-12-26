import { ErrorMessage } from '@/components/ui'
import type { CategoryKey, CategorySetting } from '@/constants/activityCatalog'
import type { RewardKind, RewardOption } from '@/types/domain'
import { BasicsSection } from './BasicsSection'
import { CategoryPointsSection } from './categories/CategoryPointsSection'
import { CoupleRulesSection } from './CoupleRulesSection'
import { DraftSummary } from './DraftSummary'
import { RewardsSection } from './RewardsSection'
import type { DraftError } from './draftValidation'
import type { ChallengeDraft } from './useChallengeDraft'

type Props = {
  draft: ChallengeDraft
  onChange: (patch: Partial<ChallengeDraft>) => void
  onSelectReward: (kind: RewardKind, rewardId: string) => void
  onAddReward: (kind: RewardKind, reward: RewardOption) => void
  onSetCategory: (key: CategoryKey, setting: CategorySetting) => void
  /** Erros da validação (aparecem depois da 1ª tentativa de criar). */
  errors: DraftError[]
}

/** Etapa 2 de "Criar Novo Desafio": nome, duração, prêmios, pontos e regras. */
export function RulesStep({ draft, onChange, onSelectReward, onAddReward, onSetCategory, errors }: Props) {
  // Só os erros sem campo próprio (categorias); os outros aparecem embaixo do campo.
  const otherErrors = errors.filter((error) => error.field === 'other')

  return (
    <>
      <BasicsSection draft={draft} onChange={onChange} errors={errors} />
      <RewardsSection
        draft={draft}
        onChange={onChange}
        onSelectReward={onSelectReward}
        onAddReward={onAddReward}
        errors={errors}
      />
      <CategoryPointsSection mode={draft.mode} settings={draft.categories} onChange={onSetCategory} />
      <CoupleRulesSection draft={draft} onChange={onChange} />
      <DraftSummary draft={draft} />

      {otherErrors.length > 0 && (
        <div id="setup-errors" className="flex flex-col gap-2">
          {otherErrors.map((error) => (
            <ErrorMessage key={error.message} message={error.message} />
          ))}
        </div>
      )}
    </>
  )
}
