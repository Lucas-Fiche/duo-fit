import { HeartHandshake } from 'lucide-react'
import { cn } from '@/lib/cn'
import { formatNumber, formatTogetherWorkouts } from '@/lib/format'
import { firstName } from '@/lib/names'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import type { MemberWithProfile, PartnerColor, ScoreboardEntry, TeamScore } from '@/types/domain'

type Props = {
  color: PartnerColor
  /** Na mesma ordem das fotos do casal. */
  members: MemberWithProfile[]
  /** Pontos de cada pessoa. */
  scores: ScoreboardEntry[] | undefined
  /** Placar do casal, de onde sai o bônus de treino junto. */
  teamScore: TeamScore | undefined
  /** Desafio criado sem bônus não mostra essa linha. */
  hasBonus: boolean
  /** Casal na frente: a borda ganha a cor dele. No empate, nenhum dos dois. */
  isLeader: boolean
  /** Quem está vendo: aparece como "Você". */
  userId: string
  className?: string
}

/**
 * Extrato da soma do casal, lido de cima para baixo: os pontos de cada um e,
 * depois do tracejado, o bônus de treino junto. O total fica fora, acima do card.
 */
export function TeamBreakdown({ color, members, scores, teamScore, hasBonus, isLeader, userId, className }: Props) {
  const styles = PARTNER_STYLES[color]
  const isMyTeam = members.some((member) => member.user_id === userId)
  const bonusPoints = teamScore?.bonusPoints ?? 0

  return (
    <div
      className={cn(
        'flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border-2 border-b-4 bg-surface-container-lowest text-left',
        isLeader ? styles.leadBorder : 'border-stroke border-b-slate-300',
        className,
      )}
    >
      {/* Filete na cor do casal. */}
      <span aria-hidden className={cn('h-1 w-full shrink-0', styles.solid)} />

      <div className="flex flex-1 flex-col px-2.5 py-2.5 min-[390px]:px-3">
        <ul className="space-y-1.5">
          {members.map((member) => {
            const isMe = member.user_id === userId
            return (
              // Pela linha de base: nome e número têm fontes diferentes e, centralizados, ficariam 1px fora.
              <li key={member.user_id} className="flex items-baseline justify-between gap-2">
                <span
                  className={cn(
                    'min-w-0 truncate text-xs leading-snug',
                    isMe ? 'font-bold text-on-surface' : 'text-on-surface-variant',
                  )}
                >
                  {/* No meu casal, a bolinha do parceiro é mais suave que a minha. */}
                  <span
                    aria-hidden
                    className={cn(
                      'mr-1.5 inline-block size-1.5 rounded-full align-middle',
                      styles.solid,
                      isMyTeam && !isMe && 'opacity-50',
                    )}
                  />
                  {isMe ? 'Você' : firstName(member.profile.display_name)}
                </span>
                <span className="tabular shrink-0 font-display text-[13px] leading-snug font-extrabold text-on-surface">
                  {formatNumber(scores?.find((score) => score.userId === member.user_id)?.points ?? 0)}
                </span>
              </li>
            )
          })}
        </ul>

        {hasBonus && (
          <div className="mt-auto">
            <div aria-hidden className="my-2 border-t border-dashed border-slate-300" />
            <p className="flex items-center justify-between gap-1.5">
              <span className="flex min-w-0 items-center gap-1.5">
                <HeartHandshake className="size-3.5 shrink-0 text-tertiary" aria-hidden />
                <span className="truncate text-[11px] leading-snug font-semibold text-on-surface-variant">
                  Juntos
                </span>
                {/* Quantos treinos geraram o bônus (o número à direita são os pontos). */}
                <span className="sr-only">({formatTogetherWorkouts(teamScore?.togetherDays ?? 0)})</span>
              </span>
              <span
                className={cn(
                  'tabular shrink-0 font-display text-xs leading-snug font-extrabold',
                  bonusPoints > 0 ? 'text-tertiary' : 'text-outline',
                )}
              >
                +{formatNumber(bonusPoints)}
              </span>
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
