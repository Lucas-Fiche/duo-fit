import { useState } from 'react'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useCreateCheckIn } from '@/hooks/useCheckInMutations'
import { useTodayStatus } from '@/hooks/useTodayStatus'
import { firstName } from '@/lib/names'
import { publishFlash } from './publishFlash'
import { choiceName, scoresToday, summarizeMyDay, type CheckInChoice } from './selection'
import { getShareOption } from './shareRules'
import { getPartnerTogetherLock, togetherLockMessage } from './togetherRules'
import type { useOtherChallengeDay } from './useOtherChallengeDay'
import { useSharePreference } from './useSharePreference'
import { useWaterCheckIn } from './water/useWaterCheckIn'
import { clearWaterDraft } from './water/useWaterDraft'

type Options = {
  /** O dia no outro desafio, para "Vale também em…" (null se só há um). */
  otherDay: ReturnType<typeof useOtherChallengeDay>
  /** Publicou: recebe a mensagem que aparece na Home. */
  onPublished: (flash: string) => void
}

/** Estado e regras do modo atividade do Novo Check-in. Fica fora da tela para não se perder ao abrir o Day Off. */
export function useCheckInForm({ otherDay, onPublished }: Options) {
  const { challenge, me, partner, duel, other } = useChallenge()
  const today = useTodayStatus()
  const createCheckIn = useCreateCheckIn()

  const [choice, setChoice] = useState<CheckInChoice | null>(null)
  const [trainedTogether, setTrainedTogether] = useState(false)
  const [photo, setPhoto] = useState<File | null>(null)
  const [isCompressing, setIsCompressing] = useState(false)
  const [effort, setEffort] = useState(3)
  const [caption, setCaption] = useState('')
  const [wantsShare, setWantsShare] = useSharePreference(me.user_id)
  const activity = choice?.activity ?? null

  // Meu dia: categorias que já pontuaram no placar e modalidades já feitas.
  const day = summarizeMyDay(today.me.checkIns, challenge.activities)
  // Categoria que já pontuou hoje: este check-in não soma de novo no placar.
  const repeatedCategory = choice !== null && !scoresToday(choice, day)

  // Toggle travado se o parceiro já registrou esta modalidade hoje.
  // O valor travado é derivado (não copiado para o estado): se o check-in
  // do parceiro chegar pelo Realtime com o formulário aberto, já vale.
  const togetherLock = choice ? getPartnerTogetherLock(today.partner?.checkIns ?? [], choice) : null
  const together = togetherLock ? togetherLock === 'together' : trainedTogether
  const partnerName = partner ? firstName(partner.profile.display_name) : 'Seu parceiro'

  const isWater = activity?.is_water ?? false
  // Meta de Água: garrafinhas do dia + meta pela pesagem (sem foto; só pontua com 100%).
  const water = useWaterCheckIn(isWater)
  const needsPhoto = activity !== null && !isWater && activity.proof !== 'none'
  const canPublish =
    activity !== null &&
    (!needsPhoto || photo !== null) &&
    water.missingMl === 0 &&
    !(isWater && water.isGoalLoading) &&
    !(wantsShare && otherDay?.isLoading) &&
    !isCompressing

  // "Vale também em…": só com a atividade escolhida e o dia do outro desafio em mãos.
  const share =
    choice && otherDay && !otherDay.isLoading
      ? getShareOption(otherDay, {
          choice,
          together,
          partnerId: partner?.user_id ?? null,
          asksPhoto: needsPhoto,
          // Com a meta daqui por bater, o botão já explica o que falta: não trava a chave antes.
          waterMl: water.missingMl > 0 ? Infinity : water.draft.ml,
        })
      : null
  const sharedIn =
    other && share && share.blockedReason === null && wantsShare
      ? { challengeId: other.challenge.id, activityId: share.activityId, trainedTogether: share.together }
      : null

  function selectChoice(next: CheckInChoice) {
    // A lista some e a tela encolhe: volta ao topo para mostrar o que falta preencher.
    if (!choice) window.scrollTo({ top: 0 })
    setChoice(next)
    // A foto vale só para a atividade escolhida (regras de comprovação diferentes).
    if (next.activity.id !== activity?.id) setPhoto(null)
    if (!next.activity.counts_as_workout) setTrainedTogether(false)
  }

  /** "Trocar": volta para a lista; foto e "junto" eram da atividade anterior. */
  function clearChoice() {
    setChoice(null)
    setPhoto(null)
    setTrainedTogether(false)
  }

  function publish() {
    if (!activity || !canPublish) return
    createCheckIn.mutate(
      {
        activityId: activity.id,
        modalityName: choice?.modality ?? null,
        // Esforço só em treinos (issue #3); nos hábitos vai null.
        effort: activity.counts_as_workout ? effort : null,
        caption,
        trainedTogether: together,
        photo: isWater ? null : photo,
        waterMl: isWater ? water.draft.ml : null,
        sharedIn,
      },
      {
        onSuccess: () => {
          if (isWater) water.draft.clear()
          if (isWater && sharedIn) clearWaterDraft(sharedIn.challengeId, me.user_id)
          onPublished(
            publishFlash({
              points: activity.points,
              isWater,
              together,
              repeatedCategory,
              isDuel: duel !== null,
              inBoth: sharedIn !== null,
            }),
          )
        },
      },
    )
  }

  return {
    day,
    choice,
    activity,
    selectChoice,
    clearChoice,
    /** A lista espera o dia carregar (o que já foi feito hoje) e a foto terminar de ser preparada. */
    isPickerDisabled: today.query.isLoading || isCompressing,
    repeatedCategory,
    together,
    setTogether: setTrainedTogether,
    togetherLockedMessage: togetherLockMessage(togetherLock, partnerName, choice ? choiceName(choice) : ''),
    partnerName,
    isWater,
    water,
    needsPhoto,
    missingPhoto: needsPhoto && !photo,
    setPhoto,
    setIsCompressing,
    effort,
    setEffort,
    caption,
    setCaption,
    share,
    wantsShare,
    setWantsShare,
    /** Já escolheu ou escreveu algo? */
    hasDraft: activity !== null || photo !== null || caption.trim() !== '',
    canPublish,
    publish,
    isPending: createCheckIn.isPending,
    error: createCheckIn.error,
  }
}
