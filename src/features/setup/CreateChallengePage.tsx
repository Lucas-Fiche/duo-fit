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
import { getDraftCoopGoal, useChallengeDraft, validateDraft } from './useChallengeDraft'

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

export function CreateChallengePage() {
  const navigate = useNavigate()
  const { draft, patch, selectReward, addCustomReward, saveActivity, removeActivity } = useChallengeDraft()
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
    if (validateDraft(draft).length > 0) return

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
      <header className="sticky top-0 z-10 flex flex-col gap-3 bg-background px-4 pt-4 pb-3">
        <div className="flex items-center gap-3">
          <IconButton label="Voltar" onClick={() => navigate('/lobby')}>
            <ArrowLeft className="size-5" />
          </IconButton>
          <h1 className="flex-1 text-headline-md">Criar Novo Desafio</h1>
          <span className="text-label-sm text-on-surface-variant">Configuração</span>
        </div>
        <ProgressBar value={progress} max={100} tone="coral" label="Progresso da configuração" className="h-1.5" />
      </header>

      <main className="flex flex-col gap-4 px-4 pt-1">
        <BasicsSection draft={draft} onChange={patch} />
        <RewardsSection draft={draft} onChange={patch} onSelectReward={selectReward} onAddReward={addCustomReward} />
        <ActivityCatalogSection activities={draft.activities} onSave={saveActivity} onRemove={removeActivity} />
        <CoupleRulesSection draft={draft} onChange={patch} />
        <DraftSummary draft={draft} coopGoal={coopGoal} />

        {validationErrors.map((message) => (
          <ErrorMessage key={message} message={message} />
        ))}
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
