/**
 * Avisos curtos ("Check-in removido", "Peso salvo") para qualquer tela.
 * Um store mínimo fora do React: showToast() pode ser chamado de handlers e
 * callbacks de mutation, e o ToastHost (montado uma vez no RootLayout) desenha.
 */
export type ToastMessage = { id: number; text: string }

let current: ToastMessage | null = null
let nextId = 1
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((listener) => listener())
}

/** Mostra um aviso (substitui o anterior, se ainda estiver na tela). */
export function showToast(text: string): void {
  current = { id: nextId++, text }
  emit()
}

/** Some com o aviso, se ainda for o mesmo (um mais novo não é apagado por engano). */
export function dismissToast(id: number): void {
  if (current?.id !== id) return
  current = null
  emit()
}

export function subscribeToast(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getToast(): ToastMessage | null {
  return current
}
