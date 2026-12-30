import { PageSection } from '@/components/layout/PageSection'
import { Card, QueryError, Skeleton } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useScoreboard } from '@/hooks/useChallengeData'
import { MemberCardsRow } from './MemberCardsRow'

/**
 * "Days Off": saldo de cada um. Vem do banco (get_scoreboard), que já
 * desconta os Days Off usados e devolve os estornados.
 */
export function ImmunityCardsCard() {
  const { challenge, me, partner, duel } = useChallenge()
  const scoreboard = useScoreboard()
  const scores = scoreboard.data
  const totalCards = challenge.immunity_cards_per_person
  // Meu casal primeiro (eu no topo) e, no Duelo entre Casais, os adversários depois.
  const members = [me, ...(partner ? [partner] : []), ...(duel?.rivalTeam?.members ?? [])]

  return (
    <PageSection title="Days Off">
      <Card className="flex flex-col gap-3">
        {totalCards === 0 ? (
          <p className="text-body-md text-on-surface-variant">Este desafio não tem Days Off.</p>
        ) : !scores ? (
          scoreboard.error ? <QueryError query={scoreboard} /> : <Skeleton className="h-28" />
        ) : (
          <ul className="flex flex-col divide-y-2 divide-stroke">
            {members.map((member) => (
              <MemberCardsRow
                key={member.user_id}
                member={member}
                isMe={member.user_id === me.user_id}
                totalCards={totalCards}
                cardsLeft={scores.find((score) => score.userId === member.user_id)?.cardsLeft ?? totalCards}
              />
            ))}
          </ul>
        )}

        {totalCards > 0 && (
          <p className="border-t-2 border-stroke pt-3 text-body-sm text-balance text-on-surface-variant">
            Peça no check-in e descanse sem perder a sequência.
          </p>
        )}
      </Card>
    </PageSection>
  )
}
