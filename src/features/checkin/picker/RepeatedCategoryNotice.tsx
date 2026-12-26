import { Info } from 'lucide-react'
import { formatPoints } from '@/constants/activities'
import { useChallenge } from '@/contexts/ChallengeContext'

type Props = { categoryName: string; points: number }

/**
 * Aviso antes de publicar: a categoria já pontuou hoje no placar. No Duelo no
 * Casal, este check-in soma só para a Meta do Casal; no Duelo entre Casais, não
 * soma pontos. Nos dois, aparece normalmente no Diário.
 */
export function RepeatedCategoryNotice({ categoryName, points }: Props) {
  const { duel } = useChallenge()

  return (
    <div
      role="status"
      className="flex items-start gap-2 rounded-2xl border-2 border-tertiary-line bg-tertiary-soft p-3 text-body-sm text-on-tertiary-container"
    >
      <Info className="mt-px size-4 shrink-0 text-tertiary" aria-hidden />
      <span>
        Você já pontuou em <strong>{categoryName}</strong> hoje no Placar Competitivo.{' '}
        {duel ? (
          'Este check-in não soma mais pontos, mas aparece no Diário.'
        ) : (
          <>
            Este check-in vai somar <strong>{formatPoints(points)}</strong> para a Meta do Casal! 💜
          </>
        )}
      </span>
    </div>
  )
}
