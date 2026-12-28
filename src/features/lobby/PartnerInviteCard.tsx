import { Heart } from 'lucide-react'
import { Avatar } from '@/components/ui'
import { cn } from '@/lib/cn'
import { joinNames } from '@/lib/names'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import type { InvitePreview } from '@/services/invites.service'

/**
 * Convite para completar um casal: quem convidou + "Você", na cor do casal.
 * A prévia do convite só traz o primeiro nome (sem foto), então o avatar são as iniciais.
 */
export function PartnerInviteCard({ team }: { team: InvitePreview['teams'][number] }) {
  const inviter = joinNames(team.members)
  const styles = PARTNER_STYLES[team.color]

  return (
    <section
      aria-label="Seu convite"
      className="relative flex flex-col items-center gap-4 overflow-hidden rounded-3xl border-2 border-b-4 border-stroke bg-surface-container-lowest p-5 pt-6 text-center"
    >
      {/* Filete na cor do casal. */}
      <span aria-hidden className={cn('absolute inset-x-0 top-0 h-1.5', styles.solid)} />
      <div aria-hidden className="relative flex gap-1">
        <Avatar name={inviter} color={team.color} size="lg" />
        <span
          className={cn(
            'inline-flex size-[72px] items-center justify-center rounded-full border-2 border-dashed font-display text-title-md font-extrabold',
            styles.border,
            styles.softBg,
            styles.text,
          )}
        >
          Você
        </span>
        <span className="absolute -bottom-2 left-1/2 inline-flex size-8 -translate-x-1/2 items-center justify-center rounded-full border-2 border-stroke bg-surface-container-lowest">
          <Heart className={cn('size-4 fill-current', styles.accentText)} />
        </span>
      </div>
      <div className="flex min-w-0 flex-col items-center gap-1">
        <h2 className="font-display text-headline-lg font-black tracking-tight text-balance break-words text-on-surface">
          Fazer dupla com {inviter}
        </h2>
        <p className="flex max-w-full items-center gap-2 text-body-md text-on-surface-variant">
          <span aria-hidden className={cn('size-2 shrink-0 rounded-full', styles.solid)} />
          <span className="min-w-0 break-words">Casal {team.name}</span>
        </p>
      </div>
    </section>
  )
}
