import { Check, Share2 } from 'lucide-react'
import { Button } from '@/components/ui'
import { useShareOrCopy } from '@/hooks/useShareOrCopy'
import type { Standings } from '@/lib/standings'
import type { ChallengeResult } from '@/services/result.service'
import { buildShareText } from './shareText'

/** Manda o resumo do desafio em texto. */
export function ShareResultButton({ result, standings }: { result: ChallengeResult; standings: Standings }) {
  const { copied, share } = useShareOrCopy(2500)

  function handleShare() {
    const text = buildShareText(result, standings)
    void share({ text }, text)
  }

  return (
    <Button
      variant="outline"
      fullWidth
      onClick={handleShare}
      leftIcon={copied ? <Check className="size-4" /> : <Share2 className="size-4" />}
    >
      {copied ? 'Resumo copiado!' : 'Compartilhar resultado'}
    </Button>
  )
}
