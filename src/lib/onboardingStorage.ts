/**
 * Registro local de "tutorial visto", um por conta. Ele deixa a abertura do
 * app instantânea (sem esperar o banco) e impede o tutorial de piscar de
 * volta. O registro de verdade fica no banco (user_settings).
 */
const PREFIX = 'duofit:onboarding_completed:'

export function hasLocalOnboarding(userId: string): boolean {
  try {
    return localStorage.getItem(PREFIX + userId) === '1'
  } catch {
    return false // modo privado sem localStorage: decide pelo banco
  }
}

export function setLocalOnboarding(userId: string): void {
  try {
    localStorage.setItem(PREFIX + userId, '1')
  } catch {
    // sem localStorage: o banco continua valendo
  }
}

/**
 * Aviso único sobre os dois duelos, para quem já tinha visto o tutorial. É do
 * aparelho, não da conta (não guarda quem viu), então sair e entrar de novo
 * não faz o aviso voltar.
 */
const DUELS_NEWS_KEY = 'duofit:novidade-dois-duelos'

export function hasSeenDuelsNews(): boolean {
  try {
    return localStorage.getItem(DUELS_NEWS_KEY) === '1'
  } catch {
    return true // sem localStorage não dá para lembrar: melhor não repetir a cada abertura
  }
}

export function setDuelsNewsSeen(): void {
  try {
    localStorage.setItem(DUELS_NEWS_KEY, '1')
  } catch {
    // sem localStorage o aviso nem aparece
  }
}

/** Ao sair da conta: apaga os registros locais (o do banco continua). */
export function clearLocalOnboarding(): void {
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX))
      .forEach((key) => localStorage.removeItem(key))
  } catch {
    // nada a limpar
  }
}
