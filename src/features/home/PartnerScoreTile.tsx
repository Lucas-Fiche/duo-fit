import { Flame } from 'lucide-react'
import { Avatar } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import { cn } from '@/lib/cn'
import { firstName } from '@/lib/names'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import type { MemberWithProfile, ScoreboardEntry } from '@/types/domain'

type Props = {
  member: MemberWithProfile
  score: ScoreboardEntry | undefined
  isMe: boolean
}

/**
 * Uma coluna do placar X1 (o card branco fica no ScoreboardCard). As duas
 * colunas têm exatamente a mesma estrutura — avatar, nome, pontos, streak —
 * para ficarem alinhadas linha a linha. A cor do parceiro aparece só no
 * anel do avatar, nos pontos e no selo de streak.
 */
export function PartnerScoreTile({ member, score, isMe }: Props) {
  const styles = PARTNER_STYLES[member.color]
  const streak = score?.currentStreak ?? 0
  const streakText = `${streak} ${streak === 1 ? 'dia seguido' : 'dias seguidos'}`

  return (
    <div className="flex min-w-0 flex-col items-center gap-3 text-center">
      {/* "Você" fica sobre a borda do avatar (posição absoluta): não cria uma
          linha a mais nesta coluna, que desalinharia o placar. */}
      <div className="relative">
        <Avatar
          name={member.profile.display_name}
          src={member.profile.avatar_url}
          color={member.color}
          size="lg"
          thickRing
        />
        {isMe && (
          <span
            className={cn(
              'absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded-full px-2 py-0.5 font-display text-[10px] leading-none font-extrabold whitespace-nowrap ring-2 ring-surface-container-lowest',
              styles.solid,
            )}
          >
            Você
          </span>
        )}
      </div>

      <span className="w-full truncate font-display text-title-md tracking-tight text-on-surface">
        {firstName(member.profile.display_name)}
      </span>

      <p className={cn('flex flex-col items-center', styles.text)}>
        <span className="tabular font-display text-4xl leading-none font-black tracking-tight">
          {formatNumber(score?.points ?? 0)}
        </span>
        <span className="mt-1 font-display text-label-sm font-extrabold tracking-wide uppercase opacity-80">pts</span>
      </p>

      {/* Selo curto ("3d"); o nome completo fica para o leitor de tela e o toque longo. */}
      <span
        title={streakText}
        aria-label={streakText}
        className={cn(
          'inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-display text-label-lg font-extrabold',
          streak > 0 ? cn(styles.softBg, styles.text) : 'bg-surface-container-low text-on-surface-variant',
        )}
      >
        {/* Chama apagada (cinza) quando a sequência está zerada. */}
        <Flame className={cn('size-3.5', streak > 0 && 'fill-current')} aria-hidden />
        <span aria-hidden className="tabular">
          {streak}d
        </span>
      </span>
    </div>
  )
}
