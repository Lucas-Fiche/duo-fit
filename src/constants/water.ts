/** Meta de Água: cada garrafinha da escala vale 500 ml. */
export const BOTTLE_ML = 500
const DEFAULT_WATER_GOAL_ML = 2000
const MIN_WATER_GOAL_ML = 1000
const MAX_WATER_GOAL_ML = 6000
/** Garrafas extras (tracejadas) depois da meta, para registrar o que passou. */
export const BONUS_BOTTLES = 2
/** Ml de água por kg de peso (recomendação usual: 35 ml/kg). */
const ML_PER_KG = 35

/** 2500 → "2,5 L", 2000 → "2,0 L" */
export function formatLiters(ml: number): string {
  return `${(ml / 1000).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} L`
}

/**
 * Meta diária pela pesagem: peso × 35 ml, arredondado para os 500 ml mais
 * próximos e limitado a 1–6 L. Mesma conta da função water_goal_ml no banco
 * (em centésimos de kg, para não ter erro de arredondamento do JavaScript).
 */
export function waterGoalFromWeight(weightKg: number): number {
  const bottles = Math.round((Math.round(weightKg * 100) * ML_PER_KG) / (BOTTLE_ML * 100))
  return Math.min(MAX_WATER_GOAL_ML, Math.max(MIN_WATER_GOAL_ML, bottles * BOTTLE_ML))
}

/** Meta pela última pesagem do desafio (em ordem de semana); sem pesagem, 2 L. */
export function waterGoalFromLogs(logs: { weight_kg: number }[] | undefined): number {
  const last = logs?.at(-1)
  return last ? waterGoalFromWeight(last.weight_kg) : DEFAULT_WATER_GOAL_ML
}
