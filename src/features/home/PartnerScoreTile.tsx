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
  /** Quem lidera ganha coroa 👑 e um brilho dourado atrás da foto. */
  isLeader: boolean
}

/**
 * Uma coluna do Placar Competitivo (o card fica no ScoreboardCard). As duas
 * colunas têm a mesma estrutura — avatar, nome, pontos, streak — para ficarem
 * alinhadas linha a linha. A cor da pessoa aparece no anel, nos pontos e no streak.
 */
export function PartnerScoreTile({ member, score, isMe, isLeader }: Props) {
  const styles = PARTNER_STYLES[member.color]
  const streak = score?.currentStreak ?? 0
  const streakText = `${streak} ${streak === 1 ? 'dia seguido' : 'dias seguidos'}`
  const name = firstName(member.profile.display_name)

  return (
    <div className="flex min-w-0 flex-col items-center gap-1.5 text-center">
      {/* Coroa, brilho e "Você" ficam em posição absoluta: não criam linhas a
          mais nesta coluna, que desalinhariam o placar. */}
      <div className="relative mt-4 mb-2">
        {isLeader && (
          <>
            <span aria-hidden className="absolute -inset-2 rounded-full bg-gold/35 blur-md" />
            <span
              aria-hidden
              className="absolute -top-5 left-1/2 z-10 -translate-x-1/2 rotate-[-12deg] text-2xl leading-none drop-shadow-sm"
            >
              👑
            </span>
          </>
        )}
        <Avatar
          name={member.profile.display_name}
          src={member.profile.avatar_url}
          color={member.color}
          size="score"
          thickRing
        />
        {isMe && (
          <span
            className={cn(
              'absolute -bottom-2.5 left-1/2 -translate-x-1/2 rounded-full px-2 py-1 font-display text-[11px] leading-none font-extrabold whitespace-nowrap ring-2 ring-surface-container-lowest',
              styles.solid,
            )}
          >
            Você
          </span>
        )}
      </div>

      <span className="w-full truncate font-display text-label-lg font-bold text-on-surface">
        {name}
        {isLeader && <span className="sr-only"> (na liderança)</span>}
      </span>

      <p className={cn('flex items-baseline gap-0.5', styles.text)}>
        <span className="tabular font-display text-3xl leading-none font-black tracking-tight sm:text-4xl">
          {formatNumber(score?.points ?? 0)}
        </span>
        <span className="font-display text-[10px] font-extrabold tracking-wide uppercase opacity-80">pts</span>
      </p>

      {/* Selo curto ("3d"); o texto completo fica para o leitor de tela e o toque longo. */}
      <span
        title={streakText}
        aria-label={streakText}
        className={cn(
          'inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-display text-label-sm font-extrabold',
          streak > 0 ? cn(styles.softBg, styles.text) : 'bg-surface-container-low text-on-surface-variant',
        )}
      >
        {/* Chama apagada (cinza) quando a sequência está zerada. */}
        <Flame className={cn('size-3', streak > 0 && 'fill-current')} aria-hidden />
        <span aria-hidden className="tabular">
          {streak}d
        </span>
      </span>
    </div>
  )
}
