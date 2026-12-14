import { ArrowLeft, Share2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { BottomActionBar } from '@/components/layout/BottomActionBar'
import { Button, ErrorMessage, IconButton, ProgressBar } from '@/components/ui'
import { useCreateChallenge } from '@/hooks/useChallenges'
import { getErrorMessage } from '@/lib/errors'
import { ActivityCatalogSection } from './ActivityCatalogSection'
import { BasicsSection } from './BasicsSection'
import { CoupleRulesSection } from './CoupleRulesSection'
import { DraftSummary } from './DraftSummary'
import { RewardsSection } from './RewardsSection'
import { getDraftCoopGoal, useChallengeDraft, validateDraft, type DraftField } from './useChallengeDraft'

/** Quanto da página já foi rolado (0–100), para a barrinha do topo. */
function useScrollProgress() {
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    function update() {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? (window.scrollY / max) * 100 : 100)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])
  return progress
}

/** Onde cada erro aparece na tela (o campo, ou o bloco de erros do rodapé). */
const ERROR_TARGET: Record<DraftField, string> = {
  name: 'challenge-name',
  startDate: 'challenge-start-date',
  other: 'setup-errors',
}

/**
 * Leva a pessoa até o primeiro problema: rola até ele e, se for um campo,
 * já deixa o cursor lá. Espera o próximo quadro porque o bloco de erros do
 * rodapé só aparece depois desta renderização.
 */
function revealFirstError(field: DraftField) {
  requestAnimationFrame(() => {
    const element = document.getElementById(ERROR_TARGET[field])
    if (!element) return
    element.scrollIntoView({ behavior: 'smooth', block: 'center' })
    if (field !== 'other') element.focus({ preventScroll: true })
  })
}

export function CreateChallengePage() {
  const navigate = useNavigate()
  const { draft, patch, selectReward, addCustomReward, saveActivity, removeActivity, applyCatalog } =
    useChallengeDraft()
  const createChallenge = useCreateChallenge()
  const progress = useScrollProgress()
  // Depois da 1ª tentativa, os erros são recalculados a cada mudança: some
  // sozinho o que já foi corrigido (ex.: "Dê um nome ao desafio").
  const [showErrors, setShowErrors] = useState(false)
  const validationErrors = showErrors ? validateDraft(draft) : []
  // Calculada uma vez por render: o Resumo mostra e o envio usa o mesmo número.
  const coopGoal = getDraftCoopGoal(draft)

  function handleCreate() {
    setShowErrors(true)
    const errors = validateDraft(draft)
    if (errors.length > 0) {
      revealFirstError(errors[0].field)
      return
    }

    const findReward = (id: string | null) => draft.rewardOptions.find((reward) => reward.id === id)!
    createChallenge.mutate(
      {
        name: draft.name,
        startDate: draft.startDate,
        durationDays: draft.durationDays,
        coopGoalPts: coopGoal,
        togetherBonusPts: draft.togetherBonusPts,
        immunityCards: draft.immunityCards,
        weeklyWeight: draft.weeklyWeight,
        x1Reward: findReward(draft.x1RewardId),
        coopReward: findReward(draft.coopRewardId),
        activities: draft.activities,
      },
      { onSuccess: () => navigate('/sala-de-espera', { replace: true }) },
    )
  }

  return (
    <div className="mx-auto min-h-dvh max-w-md pb-28">
      <header className="sticky top-0 z-10 flex flex-col gap-3 border-b-2 border-stroke bg-surface px-4 pt-4 pb-3">
        <div className="flex items-center gap-3">
          <IconButton label="Voltar" onClick={() => navigate('/lobby')}>
            <ArrowLeft className="size-5" />
          </IconButton>
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="font-display text-label-lg font-extrabold text-on-surface-variant">Configuração</span>
            <h1 className="font-display text-headline-lg font-black tracking-tight text-on-surface">
              Criar Novo Desafio
            </h1>
          </div>
        </div>
        <ProgressBar value={progress} max={100} tone="coral" label="Progresso da configuração" className="h-2.5" />
      </header>

      <main className="flex flex-col gap-7 px-4 pt-5">
        <BasicsSection draft={draft} onChange={patch} errors={validationErrors} />
        <RewardsSection draft={draft} onChange={patch} onSelectReward={selectReward} onAddReward={addCustomReward} />
        <ActivityCatalogSection
          activities={draft.activities}
          onSave={saveActivity}
          onRemove={removeActivity}
          onApplyCatalog={applyCatalog}
        />
        <CoupleRulesSection draft={draft} onChange={patch} />
        <DraftSummary draft={draft} coopGoal={coopGoal} />

        {/* Só os erros sem campo próprio; nome e data aparecem embaixo do campo. */}
        {validationErrors.some((error) => error.field === 'other') && (
          <div id="setup-errors" className="flex flex-col gap-2">
            {validationErrors
              .filter((error) => error.field === 'other')
              .map((error) => (
                <ErrorMessage key={error.message} message={error.message} />
              ))}
          </div>
        )}
        <ErrorMessage message={createChallenge.error ? getErrorMessage(createChallenge.error) : null} />
      </main>

      <BottomActionBar>
        <Button
          fullWidth
          isLoading={createChallenge.isPending}
          onClick={handleCreate}
          leftIcon={<Share2 className="size-4" />}
        >
          Criar Desafio e Gerar Convite
        </Button>
      </BottomActionBar>
    </div>
  )
}
