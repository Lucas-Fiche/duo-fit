import { CircleCheck, Heart } from 'lucide-react'
import { Avatar } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import { useChallenge } from '@/contexts/ChallengeContext'
import { cn } from '@/lib/cn'
import { formatRelativeDateTime } from '@/lib/dates'
import { firstName } from '@/lib/names'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import type { FeedItem, MemberWithProfile } from '@/types/domain'

/**
 * Check-in extra na mesma categoria no mesmo dia: vale 0 no X1 e os pontos
 * inteiros na meta. (=== 0 de propósito: check-ins de antes da migration
 * de categorias não trazem o campo.)
 */
function isCoopOnly(item: FeedItem): boolean {
  return item.kind === 'activity' && item.points > 0 && item.competitive_points === 0
}

type CheckInCardHeaderProps = {
  item: FeedItem
  author: MemberWithProfile
  isMine: boolean
  /**
   * Treino em casal: o card é um degradê coral → roxo, então tudo vira branco
   * (ou pílula sólida/translúcida) para nada ficar apagado sobre o fundo.
   */
  together?: boolean
}

/** Topo dos cards de check-in: quem fez, quando e os pontos na cor da pessoa. */
export function CheckInCardHeader({ item, author, isMine, together = false }: CheckInCardHeaderProps) {
  const { challenge } = useChallenge()
  const name = firstName(author.profile.display_name)
  const styles = PARTNER_STYLES[author.color]
  // Sombra curtinha: separa o texto branco do degradê sem parecer "brilho".
  const textShadow = 'drop-shadow-[0_1px_1px_rgba(0,0,0,0.22)]'

  const avatar = <Avatar name={author.profile.display_name} src={author.profile.avatar_url} color={author.color} />

  return (
    <header className="flex items-center gap-3">
      {together ? (
        // Anel branco por fora do anel da cor: o turquesa não encosta direto no coral do fundo.
        <span className="inline-flex shrink-0 rounded-full bg-white p-[3px] shadow-sm">{avatar}</span>
      ) : (
        avatar
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex min-w-0 items-center gap-1.5">
          <span
            className={cn(
              'truncate font-display text-title-md tracking-tight',
              together ? cn('font-extrabold text-white', textShadow) : 'text-on-surface',
            )}
          >
            {isMine ? `${name} (você)` : name}
          </span>
          {together && (
            <span className="shrink-0 rounded-full bg-white px-2 py-0.5 font-display text-[11px] leading-tight font-extrabold text-violet-700 uppercase shadow-sm">
              Em casal
            </span>
          )}
        </span>
        <span
          className={cn(
            'inline-flex flex-wrap items-center gap-x-1.5 gap-y-1 text-body-sm',
            together ? 'text-white' : 'text-on-surface-variant',
          )}
        >
          <time
            dateTime={item.created_at}
            className={cn(together && cn('text-xs font-medium', 'drop-shadow-[0_1px_1px_rgba(0,0,0,0.18)]'))}
          >
            {formatRelativeDateTime(item.created_at, challenge.timezone)}
          </time>
          {!together && <span aria-hidden>·</span>}
          <CountedBadge coopOnly={isCoopOnly(item)} together={together} />
        </span>
      </div>
      <p
        className={cn(
          'flex flex-col items-end leading-none',
          together ? cn('text-white', 'drop-shadow-[0_1px_2px_rgba(0,0,0,0.22)]') : styles.text,
        )}
      >
        <span
          className={cn('tabular font-display text-[26px] leading-[28px]', together ? 'font-black' : 'font-extrabold')}
        >
          {`+${formatNumber(item.points)}`}
        </span>
        <span
          className={cn(
            'font-display text-label-sm tracking-wide uppercase',
            together ? 'font-bold text-white/85' : 'font-extrabold opacity-80',
          )}
        >
          {item.points >= 2 ? 'pts' : 'pt'}
        </span>
      </p>
    </header>
  )
}

/** "Contabilizado" ou "Só Meta do Casal". No card colorido vira pílula escura translúcida (contraste > 5:1). */
function CountedBadge({ coopOnly, together }: { coopOnly: boolean; together: boolean }) {
  const Icon = coopOnly ? Heart : CircleCheck
  const text = coopOnly ? 'Só Meta do Casal' : 'Contabilizado'
  if (together) {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/20 px-2 py-0.5 text-[11px] font-bold',
          coopOnly ? 'text-pink-100' : 'text-emerald-100',
        )}
      >
        <Icon className={cn('size-3', coopOnly ? 'text-pink-200' : 'text-emerald-200')} aria-hidden />
        {text}
      </span>
    )
  }
  // A categoria já tinha pontuado no X1 neste dia: soma só para a Meta do Casal.
  return (
    <span className={cn('inline-flex items-center gap-1 font-medium', coopOnly ? 'text-tertiary' : 'text-success')}>
      <Icon className="size-3.5" aria-hidden />
      {text}
    </span>
  )
}
