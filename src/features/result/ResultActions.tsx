import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui'
import { useCurrentChallenge } from '@/hooks/useChallenges'
import { useLeaveResult } from '@/hooks/useChallengeResult'
import type { Standings } from '@/lib/standings'
import type { ChallengeResult } from '@/services/result.service'
import { ShareResultButton } from './ShareResultButton'

/**
 * Botões do fim da tela. Quem já está num desafio novo (ex.: abriu pelo
 * Histórico) não vê "Começar novo desafio".
 */
export function ResultActions({ result, standings }: { result: ChallengeResult; standings: Standings }) {
  const { data: current, isLoading } = useCurrentChallenge()
  const leave = useLeaveResult()

  return (
    <div className="flex flex-col gap-2">
      <ShareResultButton result={result} standings={standings} />
      {isLoading ? null : current ? (
        <Button fullWidth onClick={() => void leave(result.id, '/')}>
          Ir para o desafio atual
        </Button>
      ) : (
        <>
          <Button fullWidth leftIcon={<ArrowRight className="size-4" />} onClick={() => void leave(result.id, '/desafio/novo')}>
            Começar novo desafio
          </Button>
          <Button variant="ghost" fullWidth onClick={() => void leave(result.id, '/lobby')}>
            Ir para o início
          </Button>
        </>
      )}
    </div>
  )
}
