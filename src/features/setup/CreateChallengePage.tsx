import { ArrowLeft, ArrowRight, Share2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { BottomActionBar } from '@/components/layout/BottomActionBar'
import { Button, ErrorMessage, IconButton } from '@/components/ui'
import { creatableModes } from '@/constants/challengeModes'
import { useCreateChallenge, useOngoingChallenges } from '@/hooks/useChallenges'
import { COUPLES_DUEL_ENABLED } from '@/lib/env'
import { getErrorMessage } from '@/lib/errors'
import { ModeStep } from './ModeStep'
import { RulesStep } from './RulesStep'
import { ScrollProgressBar } from './ScrollProgressBar'
import { validateDraft, validateModeStep, type DraftError, type DraftField } from './draftValidation'
import { toCreateInput, useChallengeDraft } from './useChallengeDraft'

/** Onde cada erro aparece na tela (o campo, ou o bloco de erros do rodapé). */
const ERROR_TARGET: Record<DraftField, string> = {
  teamName: 'team-name',
  name: 'challenge-name',
  startDate: 'challenge-start-date',
  winnerReward: 'reward-x1',
  coopGoal: 'coop-goal',
  coopReward: 'reward-coop',
  other: 'setup-errors',
}

/**
 * Leva a pessoa até o primeiro problema: rola até ele e, se for um campo,
 * já deixa o cursor lá. Espera o próximo quadro porque o bloco de erros do
 * rodapé só aparece depois desta renderização.
 */
function revealError({ field }: DraftError) {
  requestAnimationFrame(() => {
    const element = document.getElementById(ERROR_TARGET[field])
    if (!element) return
    element.scrollIntoView({ behavior: 'smooth', block: 'center' })
    if (field !== 'other') element.focus({ preventScroll: true })
  })
}

/**
 * "Criar Novo Desafio" em 2 etapas: modalidade (e o casal) → regras. A etapa
 * fica na URL (?etapa=2) para o "voltar" do celular voltar à etapa 1 sem
 * perder o que foi preenchido. Sem o Duelo entre Casais, há só a etapa 2.
 */
export function CreateChallengePage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  // Já está em um desafio? Só dá para criar do outro tipo.
  const { data: ongoing = [] } = useOngoingChallenges()
  const available = creatableModes(ongoing)
  const { draft, patch, selectReward, addCustomReward, setCategory } = useChallengeDraft(available[0] ?? 'couple')
  const createChallenge = useCreateChallenge()
  // Trava síncrona contra duplo toque: isPending só muda na próxima renderização.
  const submitting = useRef(false)

  // Link direto para a etapa 2 com a 1 incompleta: volta para a 1.
  const wantsRules = searchParams.get('etapa') === '2' && validateModeStep(draft).length === 0
  const step = !COUPLES_DUEL_ENABLED || wantsRules ? 2 : 1

  // Depois da 1ª tentativa em cada etapa, os erros são recalculados a cada
  // mudança: some sozinho o que já foi corrigido (ex.: "Dê um nome ao desafio").
  const [attempted, setAttempted] = useState({ 1: false, 2: false })
  const validate = step === 1 ? validateModeStep : validateDraft
  const errors = attempted[step] ? validate(draft) : []

  function submitStep(onValid: () => void) {
    setAttempted((current) => ({ ...current, [step]: true }))
    const found = validate(draft)
    if (found.length > 0) revealError(found[0])
    else onValid()
  }

  function goToRules() {
    // Formulário aberto não sobrevive à troca de etapa (igual ao da "Nova recompensa").
    patch({ goalInput: null })
    setSearchParams({ etapa: '2' })
    window.scrollTo(0, 0)
  }

  function create() {
    if (submitting.current) return
    submitting.current = true
    createChallenge.mutate(toCreateInput(draft), {
      onSuccess: () => navigate('/sala-de-espera', { replace: true }),
      onSettled: () => {
        submitting.current = false
      },
    })
  }

  function goBack() {
    if (step === 2 && COUPLES_DUEL_ENABLED) navigate(-1)
    else navigate('/lobby')
  }

  // Não há mais o que criar (nesta versão, ou já tem um de cada tipo). Logo depois de
  // criar, a lista também fica cheia: aí quem decide a tela é o onSuccess acima.
  if (available.length === 0 && createChallenge.isIdle) return <Navigate to="/lobby" replace />

  return (
    <div className="mx-auto min-h-dvh max-w-md pb-action-bar">
      <header className="sticky top-0 z-10 flex flex-col gap-3 border-b-2 border-stroke bg-surface px-4 pt-4 pb-3">
        <div className="flex items-center gap-3">
          <IconButton label="Voltar" onClick={goBack}>
            <ArrowLeft className="size-5" />
          </IconButton>
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="font-display text-label-lg font-extrabold text-on-surface-variant">
              {COUPLES_DUEL_ENABLED ? `Etapa ${step} de 2` : 'Configuração'}
            </span>
            <h1 className="font-display text-headline-lg font-black tracking-tight text-on-surface">
              Criar Novo Desafio
            </h1>
          </div>
        </div>
        {step === 2 && <ScrollProgressBar />}
      </header>

      <main className="flex flex-col gap-7 px-4 pt-5">
        {step === 1 ? (
          <ModeStep draft={draft} onChange={patch} errors={errors} available={available} />
        ) : (
          <RulesStep
            draft={draft}
            onChange={patch}
            onSelectReward={selectReward}
            onAddReward={addCustomReward}
            onSetCategory={setCategory}
            errors={errors}
          />
        )}
        <ErrorMessage message={createChallenge.error ? getErrorMessage(createChallenge.error) : null} />
      </main>

      <BottomActionBar>
        {step === 1 ? (
          <Button fullWidth onClick={() => submitStep(goToRules)}>
            Continuar <ArrowRight className="size-4" aria-hidden />
          </Button>
        ) : (
          <Button
            fullWidth
            isLoading={createChallenge.isPending}
            onClick={() => submitStep(create)}
            leftIcon={<Share2 className="size-4" />}
          >
            Criar Desafio e Gerar Convite
          </Button>
        )}
      </BottomActionBar>
    </div>
  )
}
