import { ComingSoon } from '@/components/layout/ComingSoon'
import { useChallenge } from '@/contexts/ChallengeContext'

// Próxima etapa: Placar X1, Meta Cooperativa e Status de Hoje.
export function HomePage() {
  const { challenge } = useChallenge()
  return <ComingSoon eyebrow="Painel do casal" title={challenge.name} />
}
