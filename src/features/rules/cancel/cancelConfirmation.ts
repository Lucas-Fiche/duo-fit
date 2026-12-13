/** Texto que a pessoa digita para confirmar o cancelamento. */
export const CANCEL_PHRASE = 'cancelar desafio'

/**
 * Confere o texto digitado. Mesma regra do banco (cancel_active_challenge):
 * ignora maiúsculas e espaços sobrando, então "Cancelar  Desafio " vale.
 */
export function matchesCancelPhrase(typed: string): boolean {
  return typed.trim().replace(/\s+/g, ' ').toLowerCase() === CANCEL_PHRASE
}
