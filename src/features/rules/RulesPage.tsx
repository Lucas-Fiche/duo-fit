import { ComingSoon } from '@/components/layout/ComingSoon'
import { useChallenge } from '@/contexts/ChallengeContext'

// Próxima etapa: Prêmios em jogo, Cartas de Imunidade e Catálogo de Pontos.
export function RulesPage() {
  const { challenge } = useChallenge()
  return <ComingSoon eyebrow={challenge.name} title="Regras & Inventário" />
}
