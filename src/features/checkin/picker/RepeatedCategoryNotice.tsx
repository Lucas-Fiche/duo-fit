import { CHALLENGE_MODES } from '@/constants/challengeModes'
import { useChallenge } from '@/contexts/ChallengeContext'
import { formatGain } from '@/lib/format'
import { InfoNotice } from '../InfoNotice'

type Props = { categoryName: string; points: number }

/**
 * Aviso antes de publicar: a categoria já pontuou hoje no placar. No Duelo no
 * Casal, este check-in soma só para a Meta do Casal; no Duelo entre Casais, não
 * soma pontos. Nos dois, aparece normalmente no Diário.
 */
export function RepeatedCategoryNotice({ categoryName, points }: Props) {
  const { challenge, duel } = useChallenge()

  return (
    <InfoNotice role="status">
      Você já pontuou em <strong>{categoryName}</strong> hoje no {CHALLENGE_MODES[challenge.mode].scoreboard}.{' '}
      {duel ? (
        'Este check-in não soma mais pontos, mas aparece no Diário.'
      ) : (
        <>
          Este check-in vai somar <strong>{formatGain(points)}</strong> para a Meta do Casal! 💜
        </>
      )}
    </InfoNotice>
  )
}
