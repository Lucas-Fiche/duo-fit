import { TeamArt } from '@/components/duel/TeamArt'
import { TeamBadge } from '@/components/duel/TeamBadge'
import { Card } from '@/components/ui'
import { joinNames } from '@/lib/names'
import type { InvitePreview } from '@/services/invites.service'

/**
 * De que lado a pessoa vai entrar num Duelo entre Casais: fazendo dupla num
 * casal que já existe ou como casal adversário. Vem antes de tudo, para
 * ninguém entrar no lado errado.
 */
export function InviteTeams({ invite }: { invite: InvitePreview }) {
  const isRival = invite.inviteKind === 'rival'
  const mine = invite.teams.find((team) => team.isYours)
  const others = invite.teams.filter((team) => !team.isYours)

  return (
    <Card tone={isRival ? 'coral' : 'teal'} className="flex flex-col gap-4">
      <p className="text-center font-display text-title-md tracking-tight text-balance text-on-surface">
        {isRival
          ? 'Você vai entrar como casal adversário, contra:'
          : `Você vai fazer dupla com ${mine ? joinNames(mine.members) : invite.creatorName} no casal:`}
      </p>
      {(isRival ? others : mine ? [mine] : []).map((team) => (
        <TeamPreview key={team.color} team={team} />
      ))}
      {!isRival && others.length > 0 && (
        <p className="text-center text-body-md text-on-surface-variant">
          Casal adversário: <strong className="text-on-surface">{others.map((team) => team.name).join(', ')}</strong>
        </p>
      )}
    </Card>
  )
}

function TeamPreview({ team }: { team: InvitePreview['teams'][number] }) {
  return (
    <div className="flex flex-col items-center gap-1.5 rounded-2xl border-2 border-stroke bg-surface-container-lowest p-3">
      <span className="w-36">
        <TeamArt mascot={team.mascot} side="left" />
      </span>
      <TeamBadge team={team} className="text-label-lg" />
      <span className="text-body-md text-on-surface-variant">{joinNames(team.members)}</span>
    </div>
  )
}
