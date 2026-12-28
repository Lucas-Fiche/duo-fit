import { useState } from 'react'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useScoreboard } from '@/hooks/useChallengeData'
import { useActivateDayOff } from '@/hooks/useCheckInMutations'
import { useTodayStatus } from '@/hooks/useTodayStatus'
import { getDayOffBlockedReason } from './dayOffRules'
import type { useOtherChallengeDay } from './useOtherChallengeDay'

type Options = {
  /** O dia no outro desafio, para "Usar também em…" (null se só há um). */
  otherDay: ReturnType<typeof useOtherChallengeDay>
  /** Ativou: recebe a mensagem que aparece na Home. */
  onActivated: (flash: string) => void
}

/** Estado e regras do modo Day Off do Novo Check-in. */
export function useDayOffForm({ otherDay, onActivated }: Options) {
  const { me, other } = useChallenge()
  const today = useTodayStatus()
  const { data: scores } = useScoreboard()
  const activateDayOff = useActivateDayOff()
  const [reason, setReason] = useState('')
  const [wantsInOther, setWantsInOther] = useState(true)

  /** undefined = saldo ainda carregando. */
  const cardsLeft = scores?.find((score) => score.userId === me.user_id)?.cardsLeft
  const alsoIn = other && wantsInOther && !otherDay?.dayOffBlockedReason ? other.challenge.id : null

  function activate() {
    activateDayOff.mutate(
      { reason, alsoIn },
      { onSuccess: () => onActivated(`Day Off ativado${alsoIn ? ' nos dois desafios' : ''}. Seu streak está protegido! 🛡️`) },
    )
  }

  return {
    /** Já está de Day Off hoje. */
    isActive: Boolean(today.me.dayOff),
    cardsLeft,
    /** Motivo de não poder usar agora (null = disponível). */
    blockedReason: getDayOffBlockedReason(today.me, cardsLeft),
    reason,
    setReason,
    wantsInOther,
    setWantsInOther,
    hasDraft: reason.trim() !== '',
    activate,
    isPending: activateDayOff.isPending,
    error: activateDayOff.error,
  }
}
