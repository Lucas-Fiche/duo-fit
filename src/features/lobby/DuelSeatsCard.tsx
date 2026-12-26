import { UserPlus } from 'lucide-react'
import { TeamArt } from '@/components/duel/TeamArt'
import { TeamBadge } from '@/components/duel/TeamBadge'
import { Avatar, Card } from '@/components/ui'
import type { Duel } from '@/contexts/ChallengeContext'
import { firstName } from '@/lib/names'
import type { ChallengeTeam } from '@/types/domain'

const COUPLE_SIZE = 2

/** Sala de espera do Duelo entre Casais: quem já entrou e quantos lugares faltam em cada casal. */
export function DuelSeatsCard({ duel: { myTeam, rivalTeam } }: { duel: Duel }) {
  return (
    <Card className="flex flex-col gap-4">
      <p role="status" className="text-center font-display text-title-md tracking-tight text-on-surface">
        Seu casal: {myTeam.members.length}/{COUPLE_SIZE} · Casal adversário: {rivalTeam?.members.length ?? 0}/
        {COUPLE_SIZE}
      </p>
      <div className="grid grid-cols-2 gap-3">
        <TeamSeats label="Seu casal" team={myTeam} side="left" />
        <TeamSeats label="Adversário" team={rivalTeam} side="right" />
      </div>
    </Card>
  )
}

function TeamSeats({ label, team, side }: { label: string; team: ChallengeTeam | null; side: 'left' | 'right' }) {
  return (
    <section aria-label={label} className="flex min-w-0 flex-col items-center gap-2">
      <div className="flex aspect-[400/331] w-full items-center justify-center">
        {team ? (
          <TeamArt mascot={team.mascot} side={side} />
        ) : (
          <span className="flex size-full items-center justify-center rounded-2xl border-2 border-dashed border-stroke font-display text-display-lg text-outline-variant">
            ?
          </span>
        )}
      </div>
      {team ? (
        <TeamBadge team={team} />
      ) : (
        <span className="py-0.5 font-display text-label-sm font-extrabold text-on-surface-variant">{label}</span>
      )}
      <ul className="flex justify-center gap-3">
        {Array.from({ length: COUPLE_SIZE }, (_, seat) => {
          const member = team?.members[seat]
          return (
            <li key={seat} className="flex w-16 flex-col items-center gap-1.5">
              {member ? (
                <Avatar
                  name={member.profile.display_name}
                  src={member.profile.avatar_url}
                  color={member.color}
                  size="md"
                />
              ) : (
                <span className="flex size-12 items-center justify-center rounded-full border-2 border-dashed border-stroke text-outline">
                  <UserPlus className="size-5" aria-hidden />
                </span>
              )}
              <span className="w-full truncate text-center text-body-sm text-on-surface-variant">
                {member ? firstName(member.profile.display_name) : 'Livre'}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
