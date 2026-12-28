import { useCopyFeedback } from './useCopyFeedback'

/**
 * Abre o compartilhar do celular (WhatsApp etc.). Onde ele não existe (alguns
 * navegadores de computador) ou falha, copia `fallbackText`; sem permissão para
 * copiar, não há mais o que tentar. `copied` liga por alguns segundos.
 */
export function useShareOrCopy(durationMs?: number) {
  const { copied, copy } = useCopyFeedback(durationMs)

  async function share(data: ShareData, fallbackText: string) {
    if (navigator.share) {
      try {
        await navigator.share(data)
        return
      } catch (error) {
        // Fechar a janela de compartilhamento não é erro.
        if (error instanceof DOMException && error.name === 'AbortError') return
      }
    }
    await copy(fallbackText)
  }

  return { copied, copy, share }
}
