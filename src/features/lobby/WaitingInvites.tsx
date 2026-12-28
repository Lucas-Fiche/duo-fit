import { PageSection } from '@/components/layout/PageSection'
import { useChallenge } from '@/contexts/ChallengeContext'
import type { Duel } from '@/lib/challengeView'
import { InviteCard } from './InviteCard'

/** Os convites que ainda faltam aceitar: um no Duelo no Casal, até dois no Duelo entre Casais. */
export function WaitingInvites() {
  const { challenge, duel } = useChallenge()
  if (duel) return <DuelInvites duel={duel} />

  return (
    <PageSection title="Código de convite" aside="Toque para copiar">
      <InviteCard
        color="coral"
        code={challenge.invite_code}
        label="Compartilhar convite"
        message={`Bora fazer o desafio "${challenge.name}" comigo no DuoFit?`}
      />
    </PageSection>
  )
}

function DuelInvites({ duel: { myTeam, rivalTeam } }: { duel: Duel }) {
  const { challenge, partner } = useChallenge()

  return (
    <>
      {!partner && myTeam.inviteCode && (
        <PageSection title="Seu casal" aside="Toque para copiar">
          <InviteCard
            color={myTeam.color}
            code={myTeam.inviteCode}
            description={`Só para a pessoa que faz dupla com você no casal ${myTeam.name}.`}
            label="Convidar parceiro/a"
            message={`Vem ser minha dupla no "${challenge.name}"? A gente joga como ${myTeam.name} no DuoFit!`}
          />
        </PageSection>
      )}
      {!rivalTeam ? (
        <PageSection title="Casal adversário" aside="Toque para copiar">
          <InviteCard
            code={challenge.invite_code}
            description="Mande para uma pessoa do outro casal. Ela escolhe nome, cor e mascotes e convida o par dela."
            label="Convidar casal adversário"
            message={`O casal ${myTeam.name} desafia vocês no "${challenge.name}"! Topam um Duelo entre Casais no DuoFit?`}
          />
        </PageSection>
      ) : (
        rivalTeam.members.length < 2 && (
          <p className="text-center text-body-md text-on-surface-variant">
            Falta uma pessoa do casal {rivalTeam.name}. O convite dela está com o próprio casal.
          </p>
        )
      )}
    </>
  )
}
