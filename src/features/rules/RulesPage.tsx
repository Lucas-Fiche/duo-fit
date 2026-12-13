import { PageHeader } from '@/components/layout/PageHeader'
import { useChallenge } from '@/contexts/ChallengeContext'
import { ImmunityCardsCard } from './ImmunityCardsCard'
import { PointsCatalogCard } from './PointsCatalogCard'
import { PrizesCard } from './PrizesCard'

/** Regras & Inventário (print 4): prêmios, cartas de imunidade e catálogo de pontos. */
export function RulesPage() {
  const { challenge } = useChallenge()

  return (
    <>
      <PageHeader eyebrow={challenge.name} title="Regras & Inventário" />
      <main className="flex flex-col gap-4 px-4">
        <PrizesCard />
        <ImmunityCardsCard />
        <PointsCatalogCard />
      </main>
    </>
  )
}
