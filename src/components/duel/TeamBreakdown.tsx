import { Heart } from 'lucide-react'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { firstName } from '@/lib/names'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import type { MemberWithProfile, PartnerColor, ScoreboardEntry } from '@/types/domain'

type Props = {
  color: PartnerColor
  /** Na mesma ordem das fotos: os pontos de cada um ficam do lado da própria foto. */
  members: MemberWithProfile[]
  scores: ScoreboardEntry[] | undefined
  /** Bônus de treino junto (sem ele, a soma dos dois não fecharia com o total). null = desafio sem bônus. */
  bonusPoints: number | null
  /** Quem está vendo: aparece como "Você". */
  userId: string
  /** Fundo e margem do quadro, que mudam conforme o card em volta. */
  className: string
}

/** De onde vem a soma do casal: os pontos de cada um, lado a lado, e o bônus de treino junto embaixo. */
export function TeamBreakdown({ color, members, scores, bonusPoints, userId, className }: Props) {
  return (
    <div className={cn('flex w-full flex-col gap-2 rounded-xl px-1 py-2.5', className)}>
      <ul className="grid grid-cols-2">
        {members.map((member) => (
          // Nome antes no código (leitor de tela) e embaixo na tela.
          <li key={member.user_id} className="flex min-w-0 flex-col-reverse px-0.5 text-center">
            <span className="truncate text-body-sm text-on-surface-variant">
              {member.user_id === userId ? 'Você' : firstName(member.profile.display_name)}
            </span>
            <span className={cn('tabular font-display text-headline-md leading-6', PARTNER_STYLES[color].text)}>
              {formatNumber(scores?.find((score) => score.userId === member.user_id)?.points ?? 0)}
            </span>
          </li>
        ))}
      </ul>
      {bonusPoints !== null && (
        <p className="flex flex-wrap items-center justify-center gap-x-1 text-body-sm text-on-surface-variant">
          {/* Coração do Treino em Casal: apagado enquanto não há bônus. */}
          <Heart
            className={cn('size-3.5', bonusPoints > 0 ? 'fill-current text-pink-accent' : 'text-outline')}
            aria-hidden
          />
          {bonusPoints > 0 && (
            <strong className="tabular font-display font-extrabold text-pink">+{formatNumber(bonusPoints)}</strong>
          )}
          {bonusPoints > 0 ? 'treino junto' : 'Sem treino junto'}
        </p>
      )}
    </div>
  )
}
