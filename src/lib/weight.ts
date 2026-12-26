/** Faixa aceita pelo banco (weight_logs.weight_kg between 20 and 400). */
export const WEIGHT_MIN_KG = 20
export const WEIGHT_MAX_KG = 400
export const WEIGHT_RANGE_ERROR = `Informe um peso entre ${WEIGHT_MIN_KG} e ${WEIGHT_MAX_KG} kg`

/** Aceita "76,4" ou "76.4"; fora da faixa (ou vazio) devolve null. Arredonda para 0,1 kg. */
export function parseWeight(raw: string): number | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  const value = Number(trimmed.replace(',', '.'))
  return Number.isFinite(value) && value >= WEIGHT_MIN_KG && value <= WEIGHT_MAX_KG ? Math.round(value * 10) / 10 : null
}
