import { TeamSprite } from '@/components/duel/TeamSprite'
import { cn } from '@/lib/cn'
import { coupleName } from '@/lib/names'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import type { ChallengeTeam } from '@/types/domain'

/** Título do grupo de um casal: os mascotes dele, de quem se trata e o nome na cor do casal. */
export function TodayTeamHeader({ id, team, isMine }: { id: string; team: ChallengeTeam; isMine: boolean }) {
  return (
    <header className="flex items-center gap-3">
      <span className="w-12 shrink-0" aria-hidden>
        <TeamSprite mascot={team.mascot} side={isMine ? 'left' : 'right'} />
      </span>
      <h3 id={id} className="flex min-w-0 flex-col">
        <span className="text-xs font-medium text-on-surface-variant">{isMine ? 'Seu casal' : 'Casal adversário'}</span>
        <span className={cn('flex font-display text-title-md font-extrabold tracking-tight', PARTNER_STYLES[team.color].text)}>
          <span className="truncate">{coupleName(team.name)}</span>
          {isMine && <span className="shrink-0 whitespace-pre"> (Você)</span>}
        </span>
      </h3>
    </header>
  )
}
