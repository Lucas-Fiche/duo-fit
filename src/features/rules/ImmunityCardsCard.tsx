import { Shield } from 'lucide-react'
import { Badge, Card, CardTitle, Skeleton } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useScoreboard } from '@/hooks/useChallengeData'
import { MemberCardsRow } from './MemberCardsRow'

/**
 * "Cartas de Imunidade / Days Off": saldo de cada um. O saldo vem do
 * banco (get_scoreboard), que já desconta as cartas usadas e devolve as
 * estornadas.
 */
export function ImmunityCardsCard() {
  const { challenge, me, partner } = useChallenge()
  const { data: scores, isLoading } = useScoreboard()
  const totalCards = challenge.immunity_cards_per_person
  const members = partner ? [me, partner] : [me]

  return (
    <Card aria-label="Cartas de Imunidade" className="flex flex-col gap-3">
      <header className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Shield className="size-5 text-tertiary" aria-hidden />
          <CardTitle>Cartas de Imunidade / Days Off</CardTitle>
        </div>
        {totalCards > 0 && <Badge tone="cooperative">Protege o streak</Badge>}
      </header>

      {totalCards === 0 ? (
        <p className="text-body-md text-on-surface-variant">Este desafio não tem cartas de imunidade.</p>
      ) : isLoading ? (
        <Skeleton className="h-24" />
      ) : (
        <ul className="flex flex-col divide-y divide-outline-variant">
          {members.map((member) => (
            <MemberCardsRow
              key={member.user_id}
              member={member}
              isMe={member.user_id === me.user_id}
              totalCards={totalCards}
              cardsLeft={scores?.find((score) => score.userId === member.user_id)?.cardsLeft ?? totalCards}
            />
          ))}
        </ul>
      )}

      {totalCards > 0 && (
        <p className="rounded-md bg-tertiary-container/50 px-3 py-2 text-body-sm text-on-surface-variant">
          Uso sempre manual, pelo Novo Check-in. Vale 0 pts e mantém a sequência. Se você treinar depois no mesmo dia, a
          carta volta para o saldo.
        </p>
      )}
    </Card>
  )
}
