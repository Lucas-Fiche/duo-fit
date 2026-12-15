/** Ícone que transforma a atividade em Meta de Água (activities.is_water no banco). */
export const WATER_ICON = 'droplet'

/** Meta de Água: cada garrafinha da escala vale 500 ml. */
export const BOTTLE_ML = 500
export const DEFAULT_WATER_GOAL_ML = 2000
export const MIN_WATER_GOAL_ML = 1000
export const MAX_WATER_GOAL_ML = 6000
/** Garrafas extras (tracejadas) depois da meta, para registrar o que passou. */
export const BONUS_BOTTLES = 2
/** Ml de água por kg de peso (recomendação usual: 35 ml/kg). */
const ML_PER_KG = 35

/** 2500 → "2,5 L", 2000 → "2,0 L" */
export function formatLiters(ml: number): string {
  return `${(ml / 1000).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} L`
}

/** Peso × 35 ml, arredondado para os 500 ml mais próximos e limitado a 1–6 L. */
export function suggestWaterGoal(weightKg: number): number {
  const rounded = Math.round((weightKg * ML_PER_KG) / BOTTLE_ML) * BOTTLE_ML
  return Math.min(MAX_WATER_GOAL_ML, Math.max(MIN_WATER_GOAL_ML, rounded))
}

/** "72,4" ou "72.4" → 72.4; vazio ou fora de 20–400 kg → null. */
export function parseWeight(text: string): number | null {
  const value = Number(text.replace(',', '.').trim())
  if (!text.trim() || !Number.isFinite(value) || value < 20 || value > 400) return null
  return Math.round(value * 10) / 10
}
