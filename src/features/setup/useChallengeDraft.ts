import { useReducer } from 'react'
import {
  defaultCategorySettings,
  settingsToActivities,
  type CategoryKey,
  type CategorySetting,
  type CategorySettings,
} from '@/constants/activityCatalog'
import { PRESET_REWARDS } from '@/constants/rewards'
import { DEFAULT_GOAL_INTENSITY, suggestCoopGoal, type GoalIntensity } from '@/lib/coopGoal'
import { todayIn } from '@/lib/dates'
import { newTeamDraft } from '@/lib/teamDraft'
import type { CreateChallengeInput } from '@/services/challenges.service'
import type { ChallengeMode, RewardKind, RewardOption, TeamInput } from '@/types/domain'

/** Tudo que se preenche em "Criar Novo Desafio" (nas duas etapas). */
export type ChallengeDraft = {
  mode: ChallengeMode
  /** Meu casal: só vale no Duelo entre Casais. */
  team: TeamInput
  name: string
  startDate: string
  durationDays: number
  /**
   * Meta cooperativa (só no Duelo no Casal): uma intensidade (valor calculado na hora a partir da
   * duração e do catálogo) ou 'custom' (o valor de customCoopGoal).
   */
  coopGoalMode: GoalIntensity | 'custom'
  /** Meta personalizada já adicionada (tem um card próprio), ou nulo. */
  customCoopGoal: number | null
  /**
   * Texto do formulário "Personalizar meta de pontos", ou nulo se fechado. Fica
   * exatamente como foi digitado: "0" ou "999999" continuam no campo (com o
   * erro embaixo) em vez de virar vazio ou ser cortados sem aviso.
   */
  goalInput: string | null
  togetherBonusPts: number
  immunityCards: number
  weeklyWeight: boolean
  /** Cards disponíveis nas duas grades (pré-definidos + criados pelo casal). */
  rewardOptions: RewardOption[]
  winnerRewardId: string | null
  /** Só no Duelo no Casal. */
  coopRewardId: string | null
  /** Categorias de treino e hábitos: ligado/desligado e pontos de cada um. */
  categories: CategorySettings
}

type Action =
  | { type: 'patch'; patch: Partial<ChallengeDraft> }
  | { type: 'selectReward'; kind: RewardKind; rewardId: string }
  | { type: 'addCustomReward'; kind: RewardKind; reward: RewardOption }
  | { type: 'setCategory'; key: CategoryKey; setting: CategorySetting }

const REWARD_FIELD: Record<RewardKind, 'winnerRewardId' | 'coopRewardId'> = {
  x1: 'winnerRewardId',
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
function createInitialDraft(mode: ChallengeMode): ChallengeDraft {
  return {
    mode,
    team: newTeamDraft(),
    name: '',
    startDate: todayIn(),
    durationDays: 60,
    coopGoalMode: DEFAULT_GOAL_INTENSITY,
    customCoopGoal: null,
    goalInput: null,
    togetherBonusPts: 2,
    immunityCards: 3,
    weeklyWeight: true,
    rewardOptions: PRESET_REWARDS,
    winnerRewardId: null,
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
  if (draft.coopGoalMode === 'custom') return draft.customCoopGoal ?? 0
  return suggestCoopGoal(settingsToActivities(draft.categories), draft.durationDays, draft.coopGoalMode)
}

/** Número digitado na meta personalizada (inteiro: o banco arredondaria 299,95 → 300). Vazio = 0. */
export function parseGoalInput(text: string): number {
  const value = Number(text.replace(',', '.'))
  return Number.isFinite(value) ? Math.round(value) : 0
}

export function findReward(draft: ChallengeDraft, id: string | null): RewardOption | undefined {
  return draft.rewardOptions.find((reward) => reward.id === id)
}

/** Converte o formulário (já validado) no que a RPC recebe. */
export function toCreateInput(draft: ChallengeDraft): CreateChallengeInput {
  const common = {
    name: draft.name,
    startDate: draft.startDate,
    durationDays: draft.durationDays,
    togetherBonusPts: draft.togetherBonusPts,
    immunityCards: draft.immunityCards,
    weeklyWeight: draft.weeklyWeight,
    winnerReward: findReward(draft, draft.winnerRewardId)!,
    activities: settingsToActivities(draft.categories),
  }
  if (draft.mode === 'teams') return { ...common, mode: 'teams', team: draft.team }
  return {
    ...common,
    mode: 'couple',
    coopGoalPts: getDraftCoopGoal(draft),
    coopReward: findReward(draft, draft.coopRewardId)!,
  }
}

/**
 * Estado do formulário de criação com useReducer: todas as regras de
 * alteração ficam no reducer acima, e os componentes só disparam ações.
 */
export function useChallengeDraft(initialMode: ChallengeMode) {
  const [draft, dispatch] = useReducer(reducer, initialMode, createInitialDraft)

  return {
    draft,
    patch: (patch: Partial<ChallengeDraft>) => dispatch({ type: 'patch', patch }),
    selectReward: (kind: RewardKind, rewardId: string) => dispatch({ type: 'selectReward', kind, rewardId }),
    addCustomReward: (kind: RewardKind, reward: RewardOption) => dispatch({ type: 'addCustomReward', kind, reward }),
    setCategory: (key: CategoryKey, setting: CategorySetting) => dispatch({ type: 'setCategory', key, setting }),
  }
}
