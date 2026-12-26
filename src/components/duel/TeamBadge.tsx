import { cn } from '@/lib/cn'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import type { ChallengeTeam } from '@/types/domain'

/** Etiqueta discreta com o nome do casal, na cor dele. Nomes longos são cortados com "…". */
export function TeamBadge({ team, className }: { team: Pick<ChallengeTeam, 'name' | 'color'>; className?: string }) {
  const styles = PARTNER_STYLES[team.color]
  return (
    <span
      className={cn(
        'inline-block max-w-full truncate rounded-full px-2 py-0.5 font-display text-label-sm font-extrabold',
        styles.softBg,
        styles.text,
        className,
      )}
    >
      {team.name}
    </span>
  )
}
