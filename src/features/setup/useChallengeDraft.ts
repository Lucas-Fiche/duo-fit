import { useReducer } from 'react'
import {
  defaultCategorySettings,
  settingsToActivities,
  WORKOUT_CATEGORIES,
  type CategoryKey,
  type CategorySetting,
  type CategorySettings,
} from '@/constants/activityCatalog'
import { formatNumber } from '@/constants/activities'
import { PRESET_REWARDS } from '@/constants/rewards'
import { DEFAULT_GOAL_INTENSITY, MAX_COOP_GOAL, suggestCoopGoal, type GoalIntensity } from '@/lib/coopGoal'
import { todayIn } from '@/lib/dates'
import type { RewardKind, RewardOption } from '@/types/domain'

/** Tudo que o casal preenche na tela "Criar Novo Desafio". */
export type ChallengeDraft = {
  name: string
  startDate: string
  durationDays: number
  /**
   * Meta cooperativa: uma intensidade (valor calculado na hora a partir da
   * duração e do catálogo) ou 'custom' (valor digitado em customCoopGoalInput).
   */
  coopGoalMode: GoalIntensity | 'custom'
  /**
   * O texto exatamente como foi digitado: "0" ou "999999" continuam no campo
   * (com o erro embaixo) em vez de virar vazio ou ser cortados sem aviso.
   */
  customCoopGoalInput: string
  togetherBonusPts: number
  immunityCards: number
  weeklyWeight: boolean
  /** Cards disponíveis nas duas grades (pré-definidos + criados pelo casal). */
  rewardOptions: RewardOption[]
  x1RewardId: string | null
  coopRewardId: string | null
  /** Categorias de treino e hábitos: ligado/desligado e pontos de cada um. */
  categories: CategorySettings
}

type Action =
  | { type: 'patch'; patch: Partial<ChallengeDraft> }
  | { type: 'selectReward'; kind: RewardKind; rewardId: string }
  | { type: 'addCustomReward'; kind: RewardKind; reward: RewardOption }
  | { type: 'setCategory'; key: CategoryKey; setting: CategorySetting }

const REWARD_FIELD: Record<RewardKind, 'x1RewardId' | 'coopRewardId'> = {
  x1: 'x1RewardId',
  coop: 'coopRewardId',
}

function reducer(state: ChallengeDraft, action: Action): ChallengeDraft {
  switch (action.type) {
    case 'patch':
      return { ...state, ...action.patch }

    case 'selectReward':
      return { ...state, [REWARD_FIELD[action.kind]]: action.rewardId }

    case 'addCustomReward':
      // O card novo aparece nas duas grades e já fica selecionado onde foi criado.
      return {
        ...state,
        rewardOptions: [...state.rewardOptions, action.reward],
        [REWARD_FIELD[action.kind]]: action.reward.id,
      }

    case 'setCategory':
      return { ...state, categories: { ...state.categories, [action.key]: action.setting } }
  }
}

/**
 * Formulário sempre limpo ao entrar: nome e prêmios em branco (não há
 * rascunho salvo). Antes o nome "Projeto 60 Dias" e os prêmios Sushi/Massagem
 * vinham marcados de fábrica e pareciam dados de um desafio antigo.
 */
function createInitialDraft(): ChallengeDraft {
  return {
    name: '',
    startDate: todayIn(),
    durationDays: 60,
    coopGoalMode: DEFAULT_GOAL_INTENSITY,
    customCoopGoalInput: '',
    togetherBonusPts: 2,
    immunityCards: 3,
    weeklyWeight: true,
    rewardOptions: PRESET_REWARDS,
    x1RewardId: null,
    coopRewardId: null,
    categories: defaultCategorySettings(),
  }
}

/**
 * Meta que será gravada. Nas intensidades ela é recalculada a cada render,
 * então acompanha qualquer mudança de duração ou de catálogo; o valor
 * personalizado não muda sozinho.
 */
export function getDraftCoopGoal(draft: ChallengeDraft): number {
  if (draft.coopGoalMode === 'custom') return parseGoalInput(draft.customCoopGoalInput)
  return suggestCoopGoal(settingsToActivities(draft.categories), draft.durationDays, draft.coopGoalMode)
}

/** Número digitado na meta personalizada (inteiro: o banco arredondaria 299,95 → 300). Vazio = 0. */
function parseGoalInput(text: string): number {
  const value = Number(text.replace(',', '.'))
  return Number.isFinite(value) ? Math.round(value) : 0
}

/**
 * Erro da meta personalizada. `onSubmit: false` é a checagem ao digitar:
 * campo vazio ainda não é erro (a pessoa pode estar apagando para reescrever).
 */
export function coopGoalInputError(text: string, { onSubmit }: { onSubmit: boolean }): string | undefined {
  if (!text.trim()) return onSubmit ? 'Informe a meta de pontos do casal.' : undefined
  const value = parseGoalInput(text)
  if (!(value > 0)) return 'A meta precisa ser maior que 0.'
  if (value > MAX_COOP_GOAL) return `A meta máxima é ${formatNumber(MAX_COOP_GOAL)} pontos.`
  return undefined
}

/**
 * Campos com erro mostrado logo embaixo deles, na ordem da tela; "other"
 * (categorias) vai para o rodapé.
 */
export type DraftField = 'name' | 'startDate' | 'x1Reward' | 'coopGoal' | 'coopReward' | 'other'

export type DraftError = { field: DraftField; message: string }

/** Problemas que impedem criar o desafio, na ordem da tela (vazia = pode criar). */
export function validateDraft(draft: ChallengeDraft): DraftError[] {
  const errors: DraftError[] = []
  const other = (message: string) => errors.push({ field: 'other', message })

  if (!draft.name.trim()) errors.push({ field: 'name', message: 'Dê um nome ao desafio.' })
  if (!draft.startDate || draft.startDate < todayIn()) {
    errors.push({ field: 'startDate', message: 'A data de início não pode estar no passado.' })
  }
  if (!draft.x1RewardId) errors.push({ field: 'x1Reward', message: 'Escolha o prêmio do vencedor.' })
  if (draft.coopGoalMode === 'custom') {
    const message = coopGoalInputError(draft.customCoopGoalInput, { onSubmit: true })
    if (message) errors.push({ field: 'coopGoal', message })
  }
  if (!draft.coopRewardId) errors.push({ field: 'coopReward', message: 'Escolha o prêmio conjunto.' })
  if (WORKOUT_CATEGORIES.every((category) => !draft.categories[category.key].enabled)) {
    other('Ative ao menos uma categoria de treino.')
  }
  return errors
}

/** Mensagem de erro de um campo, se houver. */
export function fieldError(errors: DraftError[], field: DraftField): string | undefined {
  return errors.find((error) => error.field === field)?.message
}

/**
 * Estado do formulário de criação com useReducer: todas as regras de
 * alteração ficam no reducer acima, e os componentes só disparam ações.
 */
export function useChallengeDraft() {
  const [draft, dispatch] = useReducer(reducer, undefined, createInitialDraft)

  return {
    draft,
    patch: (patch: Partial<ChallengeDraft>) => dispatch({ type: 'patch', patch }),
    selectReward: (kind: RewardKind, rewardId: string) => dispatch({ type: 'selectReward', kind, rewardId }),
    addCustomReward: (kind: RewardKind, reward: RewardOption) => dispatch({ type: 'addCustomReward', kind, reward }),
    setCategory: (key: CategoryKey, setting: CategorySetting) => dispatch({ type: 'setCategory', key, setting }),
  }
}
