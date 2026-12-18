import { Check, Share2 } from 'lucide-react'
import { Button } from '@/components/ui'
import { useCopyFeedback } from '@/hooks/useCopyFeedback'
import type { ChallengeResult } from '@/services/result.service'
import { buildShareText } from './shareText'

/**
 * Abre o compartilhamento do celular. Onde não existe (ex.: alguns
 * navegadores de computador), copia o resumo para a área de transferência.
 */
export function ShareResultButton({ result }: { result: ChallengeResult }) {
  const { copied, copy } = useCopyFeedback(2500)

  async function handleShare() {
    const text = buildShareText(result)
    if (navigator.share) {
      try {
        await navigator.share({ text })
        return
      } catch (error) {
        // Fechar a janela de compartilhamento não é erro.
        if (error instanceof DOMException && error.name === 'AbortError') return
      }
    }
    // Sem permissão de área de transferência: não há mais o que tentar.
    await copy(text)
  }

  return (
    <Button
      variant="outline"
      fullWidth
      onClick={() => void handleShare()}
      leftIcon={copied ? <Check className="size-4" /> : <Share2 className="size-4" />}
    >
      {copied ? 'Resumo copiado!' : 'Compartilhar resultado'}
    </Button>
  )
}
