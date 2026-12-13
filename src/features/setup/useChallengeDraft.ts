import { useReducer } from 'react'
import { DEFAULT_ACTIVITIES } from '@/constants/activities'
import { PRESET_REWARDS } from '@/constants/rewards'
import { DEFAULT_GOAL_INTENSITY, MAX_COOP_GOAL, suggestCoopGoal, type GoalIntensity } from '@/lib/coopGoal'
import { todayIn } from '@/lib/dates'
import type { ActivityDraft, RewardKind, RewardOption } from '@/types/domain'

/** Tudo que o casal preenche na tela "Criar Novo Desafio". */
export type ChallengeDraft = {
  name: string
  startDate: string
  durationDays: number
  /**
   * Meta cooperativa: uma intensidade (valor calculado na hora a partir da
   * duração e do catálogo) ou 'custom' (valor digitado em customCoopGoalPts).
   */
  coopGoalMode: GoalIntensity | 'custom'
  customCoopGoalPts: number
  togetherBonusPts: number
  immunityCards: number
  weeklyWeight: boolean
  /** Cards disponíveis nas duas grades (pré-definidos + criados pelo casal). */
  rewardOptions: RewardOption[]
  x1RewardId: string | null
  coopRewardId: string | null
  activities: ActivityDraft[]
}

type Action =
  | { type: 'patch'; patch: Partial<ChallengeDraft> }
  | { type: 'selectReward'; kind: RewardKind; rewardId: string }
  | { type: 'addCustomReward'; kind: RewardKind; reward: RewardOption }
  | { type: 'saveActivity'; activity: ActivityDraft }
  | { type: 'removeActivity'; activityId: string }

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

    case 'saveActivity': {
      const exists = state.activities.some((activity) => activity.id === action.activity.id)
      return {
        ...state,
        activities: exists
          ? state.activities.map((activity) => (activity.id === action.activity.id ? action.activity : activity))
          : [...state.activities, action.activity],
      }
    }

    case 'removeActivity':
      return { ...state, activities: state.activities.filter((activity) => activity.id !== action.activityId) }
  }
}

function createInitialDraft(): ChallengeDraft {
  return {
    name: 'Projeto 60 Dias',
    startDate: todayIn(),
    durationDays: 60,
    coopGoalMode: DEFAULT_GOAL_INTENSITY,
    customCoopGoalPts: 0,
    togetherBonusPts: 2,
    immunityCards: 3,
    weeklyWeight: true,
    rewardOptions: PRESET_REWARDS,
    x1RewardId: 'sushi',
    coopRewardId: 'massagem',
    activities: DEFAULT_ACTIVITIES,
  }
}

/**
 * Meta que será gravada. Nas intensidades ela é recalculada a cada render,
 * então acompanha qualquer mudança de duração ou de catálogo; o valor
 * personalizado não muda sozinho.
 */
export function getDraftCoopGoal(draft: ChallengeDraft): number {
  if (draft.coopGoalMode === 'custom') return draft.customCoopGoalPts
  return suggestCoopGoal(draft.activities, draft.durationDays, draft.coopGoalMode)
}

/** Lista de problemas que impedem criar o desafio (vazia = pode criar). */
export function validateDraft(draft: ChallengeDraft): string[] {
  const errors: string[] = []
  if (!draft.name.trim()) errors.push('Dê um nome ao desafio.')
  if (!draft.startDate || draft.startDate < todayIn()) errors.push('A data de início não pode estar no passado.')
  const goal = getDraftCoopGoal(draft)
  if (!(goal > 0)) errors.push('Defina a meta de pontos do casal.')
  else if (goal > MAX_COOP_GOAL) errors.push(`A meta do casal pode ter no máximo ${MAX_COOP_GOAL} pts.`)
  if (!draft.x1RewardId) errors.push('Escolha o prêmio do vencedor (X1).')
  if (!draft.coopRewardId) errors.push('Escolha o prêmio conjunto.')
  if (draft.activities.length === 0) errors.push('Adicione ao menos uma atividade ao catálogo.')

  const names = draft.activities.map((activity) => activity.name.trim().toLowerCase())
  if (new Set(names).size !== names.length) errors.push('Há atividades com o mesmo nome no catálogo.')
  return errors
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
    saveActivity: (activity: ActivityDraft) => dispatch({ type: 'saveActivity', activity }),
    removeActivity: (activityId: string) => dispatch({ type: 'removeActivity', activityId }),
  }
}
