import { CalendarClock, Info, Shield, X } from 'lucide-react'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { BottomActionBar } from '@/components/layout/BottomActionBar'
import { Button, Card, ErrorMessage, IconButton } from '@/components/ui'
import { formatPoints } from '@/constants/activities'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useActivateDayOff, useCreateCheckIn } from '@/hooks/useCheckInMutations'
import { useScoreboard } from '@/hooks/useChallengeData'
import { useTodayStatus } from '@/hooks/useTodayStatus'
import { useChallengeTiming } from '@/hooks/useChallengeToday'
import { formatDateBR } from '@/lib/dates'
import { firstName } from '@/lib/names'
import { getErrorMessage } from '@/lib/errors'
import type { FlashState } from '@/components/layout/FlashMessage'
import { CaptionField } from './CaptionField'
import { DayOffButton } from './DayOffButton'
import { DayOffPanel } from './DayOffPanel'
import { DiscardSheet } from './DiscardSheet'
import { getDayOffBlockedReason } from './dayOffRules'
import { EffortSelector } from './EffortSelector'
import { ProofPicker } from './ProofPicker'
import { PublishButton } from './PublishButton'
import { ActivitySelector } from './picker/ActivitySelector'
import { CoopOnlyNotice } from './picker/CoopOnlyNotice'
import { choiceName, scoresInX1, summarizeMyDay, type CheckInChoice } from './selection'
import { getPartnerTogetherLock } from './togetherRules'
import { TogetherToggle } from './TogetherToggle'
import { useWaterCheckIn } from './water/useWaterCheckIn'
import { WaterCheckInSection } from './water/WaterCheckInSection'

type Mode = 'activity' | 'day_off'

/** Novo Check-in (prints 3 e 3b). */
export function NewCheckInPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { challenge, me, partner } = useChallenge()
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

  const cardsLeft = scores?.find((score) => score.userId === me.user_id)?.cardsLeft
  const dayOffBlockedReason = getDayOffBlockedReason(today.me, cardsLeft)

  const [confirmingDiscard, setConfirmingDiscard] = useState(false)

  // Fecha o modal: volta para a tela anterior, ou para a Home se abriu direto pelo link.
  const leave = () => (location.key === 'default' ? navigate('/') : navigate(-1))
  // Já escolheu algo? Pergunta antes de jogar fora (atividade, foto ou texto).
  const hasDraft = activity !== null || photo !== null || caption.trim() !== '' || dayOffReason.trim() !== ''
  const close = () => (hasDraft ? setConfirmingDiscard(true) : leave())
  const finish = (flash: string) => navigate('/', { replace: true, state: { flash } satisfies FlashState })

  // Meu dia: categorias que já pontuaram no X1 e modalidades já feitas.
  const myDay = summarizeMyDay(today.me.checkIns, challenge.activities)
  // Categoria que já pontuou hoje: este check-in soma só para a Meta do Casal.
  const coopOnly = choice !== null && !scoresInX1(choice, myDay)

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
  const chosenName = choice ? choiceName(choice) : ''
  const togetherLockedMessage =
    togetherLock === 'solo'
      ? `${partnerName} já registrou ${chosenName} como treino individual hoje.`
      : togetherLock === 'together'
        ? `${partnerName} registrou ${chosenName} como treino junto hoje, então o seu também conta como junto.`
        : null

  const isWater = activity?.is_water ?? false
  // Meta de Água: garrafinhas do dia + meta pela pesagem (sem foto; só pontua com 100%).
  const water = useWaterCheckIn(isWater)
  const needsPhoto = activity !== null && !isWater && activity.proof !== 'none'
  const canPublish =
    activity !== null &&
    (!needsPhoto || photo !== null) &&
    water.missingMl === 0 &&
    !(isWater && water.isGoalLoading) &&
    !isCompressing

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
      },
      {
        onSuccess: () => {
          const points = formatPoints(activity.points)
          if (isWater) {
            water.draft.clear()
            finish(`Meta de água batida! 💧 ${points}`)
          } else if (effectiveTogether) finish(`Treino de vocês dois publicado! 🤝 ${points}`)
          else if (coopOnly) finish(`Check-in publicado! ${points} para a Meta do Casal 💜`)
          else finish(`Check-in publicado! ${points}`)
        },
      },
    )
  }

  function handleActivateDayOff() {
    activateDayOff.mutate(dayOffReason, {
      onSuccess: () => finish('Day Off ativado. Seu streak está protegido! 🛡️'),
    })
  }

  const mutationError = mode === 'activity' ? createCheckIn.error : activateDayOff.error

  return (
    <div className="mx-auto min-h-dvh max-w-md pb-28">
      <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b-2 border-stroke bg-surface px-4 pt-4 pb-3">
        <div className="flex flex-col gap-0.5">
          <span className="font-display text-label-lg font-extrabold text-on-surface-variant">Registro diário</span>
          <h1 className="font-display text-headline-lg font-black tracking-tight text-on-surface">Novo Check-in</h1>
        </div>
        <IconButton label="Fechar" onClick={close}>
          <X className="size-5" />
        </IconButton>
      </header>

      <main className="flex flex-col gap-7 px-4 pt-5">
        {!timing.hasStarted ? (
          <Card className="flex flex-col items-center gap-2 py-8 text-center">
            <CalendarClock className="size-8 text-primary" aria-hidden />
            <p className="font-display text-title-md">O desafio começa em {formatDateBR(challenge.start_date)}</p>
            <p className="text-body-sm text-on-surface-variant">Os check-ins são liberados a partir desse dia.</p>
          </Card>
        ) : mode === 'day_off' ? (
          <DayOffPanel
            cardsLeft={cardsLeft ?? 0}
            reason={dayOffReason}
            onReasonChange={setDayOffReason}
            onCancel={() => setMode('activity')}
          />
        ) : (
          <>
            {today.me.dayOff && (
              <div className="flex items-start gap-2 rounded-2xl border-2 border-tertiary-line bg-tertiary-soft p-3 text-body-sm text-on-tertiary-container">
                <Info className="mt-px size-4 shrink-0 text-tertiary" aria-hidden />
                Você está de Day Off hoje. Se registrar um treino, o Day Off volta para o seu saldo.
              </div>
            )}

            {/* Atividades + Day Off ficam juntos: são as opções do dia. */}
            <div className="flex flex-col gap-2.5">
              <ActivitySelector
                activities={challenge.activities}
                day={myDay}
                choice={choice}
                disabled={today.isLoading || isCompressing}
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

            {coopOnly && activity && <CoopOnlyNotice categoryName={activity.name} points={Number(activity.points)} />}

            {activity?.counts_as_workout && (
              <TogetherToggle
                checked={effectiveTogether}
                bonusPoints={challenge.together_bonus_pts}
                partnerName={partnerName}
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
