import { Shield } from 'lucide-react'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { BottomActionBar } from '@/components/layout/BottomActionBar'
import { Button, ErrorMessage } from '@/components/ui'
import { CHALLENGE_MODES } from '@/constants/challengeModes'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useActivateDayOff, useCreateCheckIn } from '@/hooks/useCheckInMutations'
import { useScoreboard } from '@/hooks/useChallengeData'
import { useTodayStatus } from '@/hooks/useTodayStatus'
import { useChallengeTiming } from '@/hooks/useChallengeToday'
import { firstName } from '@/lib/names'
import { getErrorMessage } from '@/lib/errors'
import type { FlashState } from '@/components/layout/FlashMessage'
import { CaptionField } from './CaptionField'
import { DayOffActiveNotice } from './DayOffActiveNotice'
import { DayOffButton } from './DayOffButton'
import { DayOffPanel } from './DayOffPanel'
import { DiscardSheet } from './DiscardSheet'
import { getDayOffBlockedReason } from './dayOffRules'
import { EffortSelector } from './EffortSelector'
import { NewCheckInHeader } from './NewCheckInHeader'
import { NotStartedCard } from './NotStartedCard'
import { ProofPicker } from './ProofPicker'
import { PublishButton } from './PublishButton'
import { publishFlash } from './publishFlash'
import { ActivitySelector } from './picker/ActivitySelector'
import { RepeatedCategoryNotice } from './picker/RepeatedCategoryNotice'
import { choiceName, scoresToday, summarizeMyDay, type CheckInChoice } from './selection'
import { getPartnerTogetherLock, togetherLockMessage } from './togetherRules'
import { getShareOption } from './shareRules'
import { ShareToggle } from './ShareToggle'
import { TogetherToggle } from './TogetherToggle'
import { useOtherChallengeDay } from './useOtherChallengeDay'
import { useSharePreference } from './useSharePreference'
import { useWaterCheckIn } from './water/useWaterCheckIn'
import { clearWaterDraft } from './water/useWaterDraft'
import { WaterCheckInSection } from './water/WaterCheckInSection'

type Mode = 'activity' | 'day_off'

/** Novo Check-in (prints 3 e 3b). */
export function NewCheckInPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { challenge, me, partner, duel, other } = useChallenge()
  const timing = useChallengeTiming()
  const today = useTodayStatus()
  const { data: scores } = useScoreboard()
  const createCheckIn = useCreateCheckIn()
  const activateDayOff = useActivateDayOff()

  // Estado do formulário
  const [mode, setMode] = useState<Mode>('activity')
  const [choice, setChoice] = useState<CheckInChoice | null>(null)
  const activity = choice?.activity ?? null
  const [trainedTogether, setTrainedTogether] = useState(false)
  const [photo, setPhoto] = useState<File | null>(null)
  const [isCompressing, setIsCompressing] = useState(false)
  const [effort, setEffort] = useState(3)
  const [caption, setCaption] = useState('')
  const [dayOffReason, setDayOffReason] = useState('')
  // Com dois desafios: este check-in (ou Day Off) vale também no outro?
  const otherDay = useOtherChallengeDay()
  const [wantsShare, setWantsShare] = useSharePreference(me.user_id)
  const [wantsDayOffInOther, setWantsDayOffInOther] = useState(true)

  const cardsLeft = scores?.find((score) => score.userId === me.user_id)?.cardsLeft
  const dayOffBlockedReason = getDayOffBlockedReason(today.me, cardsLeft)

  const [confirmingDiscard, setConfirmingDiscard] = useState(false)

  // Fecha o modal: volta para a tela anterior, ou para a Home se abriu direto pelo link.
  const leave = () => (location.key === 'default' ? navigate('/') : navigate(-1))
  // Já escolheu algo? Pergunta antes de jogar fora (atividade, foto ou texto).
  const hasDraft = activity !== null || photo !== null || caption.trim() !== '' || dayOffReason.trim() !== ''
  const close = () => (hasDraft ? setConfirmingDiscard(true) : leave())
  const finish = (flash: string) => navigate('/', { replace: true, state: { flash } satisfies FlashState })

  // Meu dia: categorias que já pontuaram no placar e modalidades já feitas.
  const myDay = summarizeMyDay(today.me.checkIns, challenge.activities)
  // Categoria que já pontuou hoje: este check-in não soma de novo no placar.
  const repeatedCategory = choice !== null && !scoresToday(choice, myDay)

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

  // Toggle travado se o parceiro já registrou esta modalidade hoje.
  // O valor travado é derivado (não copiado para o estado): se o check-in
  // do parceiro chegar pelo Realtime com o formulário aberto, já vale.
  const togetherLock = choice ? getPartnerTogetherLock(today.partner?.checkIns ?? [], choice) : null
  const effectiveTogether = togetherLock ? togetherLock === 'together' : trainedTogether
  const partnerName = partner ? firstName(partner.profile.display_name) : 'Seu parceiro'
  const togetherLockedMessage = togetherLockMessage(togetherLock, partnerName, choice ? choiceName(choice) : '')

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
          together: effectiveTogether,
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
  const dayOffInOther = other && wantsDayOffInOther && !otherDay?.dayOffBlockedReason ? other.challenge.id : null

  function handlePublish() {
    if (!activity || !canPublish) return
    createCheckIn.mutate(
      {
        activityId: activity.id,
        modalityName: choice?.modality ?? null,
        // Esforço só em treinos (issue #3); nos hábitos vai null.
        effort: activity.counts_as_workout ? effort : null,
        caption,
        trainedTogether: effectiveTogether,
        photo: isWater ? null : photo,
        waterMl: isWater ? water.draft.ml : null,
        sharedIn,
      },
      {
        onSuccess: () => {
          if (isWater) water.draft.clear()
          if (isWater && sharedIn) clearWaterDraft(sharedIn.challengeId, me.user_id)
          finish(
            publishFlash({
              points: activity.points,
              isWater,
              together: effectiveTogether,
              repeatedCategory,
              isDuel: duel !== null,
              inBoth: sharedIn !== null,
            }),
          )
        },
      },
    )
  }

  function handleActivateDayOff() {
    activateDayOff.mutate(
      { reason: dayOffReason, alsoIn: dayOffInOther },
      {
        onSuccess: () =>
          finish(`Day Off ativado${dayOffInOther ? ' nos dois desafios' : ''}. Seu streak está protegido! 🛡️`),
      },
    )
  }

  const mutationError = mode === 'activity' ? createCheckIn.error : activateDayOff.error

  return (
    <div className="mx-auto min-h-dvh max-w-md pb-action-bar">
      <NewCheckInHeader onClose={close} />

      <main className="flex flex-col gap-7 px-4 pt-5">
        {!timing.hasStarted ? (
          <NotStartedCard startDate={challenge.start_date} />
        ) : mode === 'day_off' ? (
          <DayOffPanel
            cardsLeft={cardsLeft ?? 0}
            reason={dayOffReason}
            onReasonChange={setDayOffReason}
            onCancel={() => setMode('activity')}
            shareToggle={
              other &&
              otherDay && (
                <ShareToggle
                  title={`Usar também em ${other.challenge.name}`}
                  detail={`Gasta 1 Day Off de lá (${otherDay.cardsLeft === 1 ? 'resta 1' : `restam ${otherDay.cardsLeft}`})`}
                  mode={other.challenge.mode}
                  checked={wantsDayOffInOther}
                  onChange={setWantsDayOffInOther}
                  blockedReason={otherDay.dayOffBlockedReason}
                />
              )
            }
          />
        ) : (
          <>
            {today.me.dayOff && <DayOffActiveNotice />}

            {/* Atividades + Day Off ficam juntos: são as opções do dia. */}
            <div className="flex flex-col gap-2.5">
              <ActivitySelector
                activities={challenge.activities}
                day={myDay}
                choice={choice}
                disabled={today.query.isLoading || isCompressing}
                onChoose={selectChoice}
                onClear={clearChoice}
              />
              {!choice && (
                <DayOffButton
                  cardsLeft={cardsLeft}
                  blockedReason={dayOffBlockedReason}
                  onClick={() => setMode('day_off')}
                />
              )}
            </div>

            {repeatedCategory && activity && (
              <RepeatedCategoryNotice categoryName={activity.name} points={Number(activity.points)} />
            )}

            {other && share && (
              <ShareToggle
                title={`Vale também em ${other.challenge.name}`}
                detail={[CHALLENGE_MODES[other.challenge.mode].label, share.detail].filter(Boolean).join(' · ')}
                mode={other.challenge.mode}
                checked={wantsShare}
                onChange={setWantsShare}
                blockedReason={share.blockedReason}
                notice={
                  other.duel &&
                  `O casal adversário também verá ${needsPhoto ? 'a foto e a legenda' : 'este check-in e a legenda'}.`
                }
              />
            )}

            {activity?.counts_as_workout && (
              <TogetherToggle
                checked={effectiveTogether}
                bonusPoints={challenge.together_bonus_pts}
                couple={partner ? [me, partner] : [me]}
                partnerName={partnerName}
                bonusTarget={duel ? 'no placar do casal' : 'na meta do casal'}
                onChange={setTrainedTogether}
                lockedMessage={togetherLockedMessage}
              />
            )}

            {activity?.is_water && (
              <WaterCheckInSection
                goalMl={water.goalMl}
                valueMl={water.draft.ml}
                onChange={water.draft.setMl}
                showCustomizeHint={water.showCustomizeHint}
                disabled={createCheckIn.isPending || water.isGoalLoading}
              />
            )}

            {activity && (
              <>
                {!isWater && (
                  <ProofPicker
                    key={activity.id}
                    proof={activity.proof}
                    onChange={setPhoto}
                    onCompressingChange={setIsCompressing}
                  />
                )}
                {activity.counts_as_workout && <EffortSelector value={effort} onChange={setEffort} color={me.color} />}
                <CaptionField value={caption} onChange={setCaption} isWorkout={activity.counts_as_workout} />
              </>
            )}
          </>
        )}

        <ErrorMessage message={mutationError ? getErrorMessage(mutationError) : null} />
      </main>

      {timing.hasStarted && (
        <BottomActionBar>
          {mode === 'day_off' ? (
            <Button
              variant="cooperative"
              fullWidth
              isLoading={activateDayOff.isPending}
              disabled={Boolean(dayOffBlockedReason)}
              onClick={handleActivateDayOff}
              leftIcon={<Shield className="size-4" />}
            >
              Ativar Day Off (usar 1 de {cardsLeft ?? 0})
            </Button>
          ) : (
            <PublishButton
              activity={activity}
              missingPhoto={needsPhoto && !photo}
              waterMissingMl={water.missingMl}
              isLoading={createCheckIn.isPending}
              disabled={!canPublish}
              onClick={handlePublish}
            />
          )}
        </BottomActionBar>
      )}

      {confirmingDiscard && <DiscardSheet onDiscard={leave} onCancel={() => setConfirmingDiscard(false)} />}
    </div>
  )
}
