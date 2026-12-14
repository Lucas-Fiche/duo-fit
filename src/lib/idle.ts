/**
 * Roda a função quando o navegador estiver ocioso (Safari antigo: após 1s).
 * Devolve a função de cancelamento, pronta para o cleanup de um useEffect.
 */
export function whenIdle(task: () => void) {
  if ('requestIdleCallback' in window) {
    const id = window.requestIdleCallback(task)
    return () => window.cancelIdleCallback(id)
  }
  const id = setTimeout(task, 1000)
  return () => clearTimeout(id)
}
