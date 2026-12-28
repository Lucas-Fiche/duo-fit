/**
 * localStorage que nunca derruba a tela. Alguns navegadores o bloqueiam (modo
 * privado antigo, cookies desativados) ou ficam sem espaço, e aí até ler dá erro.
 */

/** Valor guardado; null = nunca foi guardado; undefined = armazenamento bloqueado. */
export function readStorage(key: string): string | null | undefined {
  try {
    return localStorage.getItem(key)
  } catch {
    return undefined
  }
}

/** Guarda o valor. Bloqueado ou sem espaço: a escolha só não é lembrada. */
export function writeStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Nada a fazer: quem chamou segue com o valor na memória.
  }
}

/** Apaga todas as chaves que passam no filtro. */
export function removeStorage(matches: (key: string) => boolean): void {
  try {
    Object.keys(localStorage).filter(matches).forEach((key) => localStorage.removeItem(key))
  } catch {
    // Bloqueado: não havia nada guardado.
  }
}
