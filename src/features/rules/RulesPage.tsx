import { ChallengeSwitcher } from '@/components/challenge/ChallengeSwitcher'
import { PageHeader } from '@/components/layout/PageHeader'
import { useChallenge } from '@/contexts/ChallengeContext'
import { CancelChallengeCard } from './cancel/CancelChallengeCard'
import { ImmunityCardsCard } from './ImmunityCardsCard'
import { PointsCatalogCard } from './PointsCatalogCard'
import { PrizesCard } from './PrizesCard'

/** Regras & Inventário (print 4): prêmios, Days Off, catálogo de pontos e cancelar desafio. */
export function RulesPage() {
  const { challenge } = useChallenge()

  return (
    <>
      <PageHeader eyebrow={challenge.name} title="Regras & Inventário" subtitle={<ChallengeSwitcher />} />
      <main className="flex flex-col gap-7 px-4 pt-1">
        <PrizesCard />
        <ImmunityCardsCard />
        <PointsCatalogCard />
        <CancelChallengeCard />
      </main>
    </>
  )
}
