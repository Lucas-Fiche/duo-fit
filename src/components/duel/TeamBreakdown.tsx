import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { firstName } from '@/lib/names'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import type { MemberWithProfile, PartnerColor, ScoreboardEntry, TeamScore } from '@/types/domain'
import { TogetherBonusBar } from './TogetherBonusBar'

type Props = {
  color: PartnerColor
  /** Na mesma ordem das fotos do casal. */
  members: MemberWithProfile[]
  /** Pontos de cada pessoa. */
  scores: ScoreboardEntry[] | undefined
  /** Placar do casal, de onde sai o bônus de treino junto. */
  teamScore: TeamScore | undefined
  /** Desafio criado sem bônus não mostra a barra do bônus. */
  hasBonus: boolean
  /** Quem está vendo: aparece como "Você", com a peça na cor do casal. */
  userId: string
  /** Moldura em volta das peças, quando a tela não tem uma. */
  className?: string
}

/** De onde vem a soma do casal: uma peça com os pontos de cada um e, embaixo, a barra do bônus de treino junto. */
export function TeamBreakdown({ color, members, scores, teamScore, hasBonus, userId, className }: Props) {
  const styles = PARTNER_STYLES[color]
  const isMyTeam = members.some((member) => member.user_id === userId)

  return (
    <div className={cn('flex w-full min-w-0 flex-col gap-1.5', className)}>
      <ul className="grid grid-cols-2 gap-1.5">
        {members.map((member) => {
          const isMe = member.user_id === userId
          return (
            // Nome antes no código (leitor de tela) e embaixo na tela.
            <li
              key={member.user_id}
              className={cn(
                'flex min-w-0 flex-col-reverse rounded-[12px] border-2 border-b-4 px-0.5 py-1.5 text-center',
                isMe ? cn(styles.softBg, styles.selfBorder) : 'border-stroke bg-surface-container-lowest',
              )}
            >
              <span
                className={cn(
                  'truncate text-[11px] leading-4 min-[390px]:text-xs',
                  isMe ? 'font-bold text-on-surface' : 'text-on-surface-variant',
                )}
              >
                {isMe ? 'Você' : firstName(member.profile.display_name)}
              </span>
              <span
                className={cn(
                  'tabular font-display text-base leading-6 font-black min-[360px]:text-xl min-[360px]:leading-6',
                  styles.text,
                )}
              >
                {formatNumber(scores?.find((score) => score.userId === member.user_id)?.points ?? 0)}
              </span>
            </li>
          )
        })}
      </ul>
      {hasBonus && <TogetherBonusBar points={teamScore?.bonusPoints ?? 0} isMyTeam={isMyTeam} />}
    </div>
  )
}
