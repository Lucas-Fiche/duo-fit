import { readStorage, removeStorage, writeStorage } from './storage'

/**
 * Registro local de "tutorial visto", um por conta. Ele deixa a abertura do
 * app instantânea (sem esperar o banco) e impede o tutorial de piscar de
 * volta. O registro de verdade fica no banco (user_settings).
 */
const PREFIX = 'duofit:onboarding_completed:'

export function hasLocalOnboarding(userId: string): boolean {
  return readStorage(PREFIX + userId) === '1'
}

export function setLocalOnboarding(userId: string): void {
  writeStorage(PREFIX + userId, '1')
}

/** Ao sair da conta: apaga os registros locais (o do banco continua). */
export function clearLocalOnboarding(): void {
  removeStorage((key) => key.startsWith(PREFIX))
}

/**
 * Aviso único sobre os dois duelos, para quem já tinha visto o tutorial. É do
 * aparelho, não da conta (não guarda quem viu), então sair e entrar de novo
 * não faz o aviso voltar.
 */
const DUELS_NEWS_KEY = 'duofit:novidade-dois-duelos'

/** Só null é "não viu": com o armazenamento bloqueado, o aviso voltaria a cada abertura. */
export function hasSeenDuelsNews(): boolean {
  return readStorage(DUELS_NEWS_KEY) !== null
}

export function setDuelsNewsSeen(): void {
  writeStorage(DUELS_NEWS_KEY, '1')
}
