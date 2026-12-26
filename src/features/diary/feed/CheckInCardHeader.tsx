import { AuthorTeamBadge } from '@/components/duel/AuthorTeamBadge'
import { Avatar } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import { useChallenge } from '@/contexts/ChallengeContext'
import { cn } from '@/lib/cn'
import { formatRelativeDateTime } from '@/lib/dates'
import { firstName } from '@/lib/names'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import type { FeedItem, MemberWithProfile } from '@/types/domain'
import { CheckInMenu } from './CheckInMenu'
import { CountedBadge, type CountedKind } from './CountedBadge'

/** Check-in extra na mesma categoria no mesmo dia: vale 0 no placar e os pontos inteiros na meta. */
function countedKind(item: FeedItem, isDuel: boolean): CountedKind {
  if (item.points === 0 || item.competitive_points > 0) return 'counted'
  return isDuel ? 'repeated' : 'coopOnly'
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
  /** Só nos meus check-ins com o desafio em andamento: mostra o "⋮" com "Remover check-in". */
  onRemove?: () => void
}

/** Topo dos cards de check-in: quem fez, quando e os pontos na cor da pessoa. */
export function CheckInCardHeader({ item, author, isMine, together = false, onRemove }: CheckInCardHeaderProps) {
  const { challenge, duel } = useChallenge()
  // Entre casais só existe o placar; no casal, o número é o que o check-in soma na meta.
  const points = duel ? item.competitive_points : item.points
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
        <span
          className={cn(
            'truncate font-display text-title-md tracking-tight',
            together ? cn('font-extrabold text-white', textShadow) : 'text-on-surface',
          )}
        >
          {isMine ? `${name} (você)` : name}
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
          <CountedBadge kind={countedKind(item, duel !== null)} onColor={together} />
          <AuthorTeamBadge userId={author.user_id} />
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
          {`+${formatNumber(points)}`}
        </span>
        <span
          className={cn(
            'font-display text-label-sm tracking-wide uppercase',
            together ? 'font-bold text-white/85' : 'font-extrabold opacity-80',
          )}
        >
          {points >= 2 ? 'pts' : 'pt'}
        </span>
      </p>
      {onRemove && <CheckInMenu onRemove={onRemove} onColor={together} />}
    </header>
  )
}
