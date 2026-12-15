import { CalendarClock, Droplet, Info, Send, Shield, X } from 'lucide-react'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { BottomActionBar } from '@/components/layout/BottomActionBar'
import { PageSection } from '@/components/layout/PageSection'
import { Button, Card, ErrorMessage, IconButton, Sheet, TextArea } from '@/components/ui'
import { formatPoints } from '@/constants/activities'
import { formatLiters } from '@/constants/water'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useActivateDayOff, useCreateCheckIn } from '@/hooks/useCheckInMutations'
import { useScoreboard } from '@/hooks/useChallengeData'
import { useTodayStatus } from '@/hooks/useTodayStatus'
import { useChallengeTiming } from '@/hooks/useChallengeToday'
import { useMyWaterGoal } from '@/hooks/useDiary'
import { formatDateBR } from '@/lib/dates'
import { firstName } from '@/lib/names'
import { getErrorMessage } from '@/lib/errors'
import type { FlashState } from '@/components/layout/FlashMessage'
import type { Activity } from '@/types/domain'
import { ActivityPicker } from './ActivityPicker'
import { DayOffButton } from './DayOffButton'
import { DayOffPanel } from './DayOffPanel'
import { getDayOffBlockedReason } from './dayOffRules'
import { EffortSelector } from './EffortSelector'
import { ProofPicker } from './ProofPicker'
import { getPartnerTogetherLock } from './togetherRules'
import { TogetherToggle } from './TogetherToggle'
import { useWaterDraft } from './water/useWaterDraft'
import { WaterCheckInSection } from './water/WaterCheckInSection'

type Mode = 'activity' | 'day_off'

/** Mesmo limite do banco (check_ins.caption). */
const CAPTION_MAX = 280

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
  const [activity, setActivity] = useState<Activity | null>(null)
  const [trainedTogether, setTrainedTogether] = useState(false)
  const [photo, setPhoto] = useState<File | null>(null)
  const [isCompressing, setIsCompressing] = useState(false)
  const [effort, setEffort] = useState(3)
  const [caption, setCaption] = useState('')
  const [dayOffReason, setDayOffReason] = useState('')

  // Meta de Água: garrafinhas do dia ficam salvas no celular até publicar.
  const water = useWaterDraft(challenge.id, me.user_id, timing.today)
  // Meta pela última pesagem semanal (sem pesagem: 2 L).
  const waterGoal = useMyWaterGoal()
  const waterGoalMl = waterGoal.goalMl
  // Desafio com pesagem e nenhum peso registrado: convida a registrar.
  const showWaterHint = challenge.weekly_weight_enabled && !waterGoal.isLoading && waterGoal.lastLog === null

  const cardsLeft = scores?.find((score) => score.userId === me.user_id)?.cardsLeft
  const dayOffBlockedReason = getDayOffBlockedReason(today.me, cardsLeft)

  const [confirmingDiscard, setConfirmingDiscard] = useState(false)

  // Fecha o modal: volta para a tela anterior, ou para a Home se abriu direto pelo link.
  const leave = () => (location.key === 'default' ? navigate('/') : navigate(-1))
  // Já escolheu algo? Pergunta antes de jogar fora (atividade, foto ou texto).
  const hasDraft = activity !== null || photo !== null || caption.trim() !== '' || dayOffReason.trim() !== ''
  const close = () => (hasDraft ? setConfirmingDiscard(true) : leave())
  const finish = (flash: string) => navigate('/', { replace: true, state: { flash } satisfies FlashState })

  function selectActivity(next: Activity) {
    setActivity(next)
    // A foto vale só para a atividade escolhida (regras de comprovação diferentes).
    if (next.id !== activity?.id) setPhoto(null)
    if (!next.counts_as_workout) setTrainedTogether(false)
  }

  // Toggle travado se o parceiro já registrou esta atividade hoje (issue #2).
  // O valor travado é derivado (não copiado para o estado): se o check-in
  // do parceiro chegar pelo Realtime com o formulário aberto, já vale.
  const togetherLock = activity ? getPartnerTogetherLock(today.partner?.checkIns ?? [], activity.id) : null
  const effectiveTogether = togetherLock ? togetherLock === 'together' : trainedTogether
  const partnerName = partner ? firstName(partner.profile.display_name) : 'Seu parceiro'
  const togetherLockedMessage =
    togetherLock === 'solo'
      ? `${partnerName} já registrou esta atividade como treino individual hoje.`
      : togetherLock === 'together'
        ? `${partnerName} registrou esta atividade como treino junto hoje, então o seu também conta como junto.`
        : null

  const isWater = activity?.is_water ?? false
  // Água: sem foto, e só pontua com 100% da meta (o banco confere de novo).
  const needsPhoto = activity !== null && !isWater && activity.proof !== 'none'
  const waterMissingMl = isWater ? Math.max(0, waterGoalMl - water.ml) : 0
  const canPublish =
    activity !== null &&
    (!needsPhoto || photo !== null) &&
    waterMissingMl === 0 &&
    !(isWater && waterGoal.isLoading) &&
    !isCompressing

  function handlePublish() {
    if (!activity || !canPublish) return
    createCheckIn.mutate(
      {
        activityId: activity.id,
        // Esforço só em treinos (issue #3); nos hábitos vai null.
        effort: activity.counts_as_workout ? effort : null,
        caption,
        trainedTogether: effectiveTogether,
        photo: isWater ? null : photo,
        waterMl: isWater ? water.ml : null,
      },
      {
        onSuccess: () => {
          if (isWater) {
            water.clear()
            finish(`Meta de água batida! 💧 ${formatPoints(activity.points)}`)
          } else finish(`Check-in publicado! ${formatPoints(activity.points)}`)
        },
      },
    )
  }

  function publishLabel() {
    if (isWater && activity) {
      return waterMissingMl > 0
        ? `Faltam ${formatLiters(waterMissingMl)} para bater sua meta e pontuar hoje 💧`
        : `Bati minha meta de água! (${formatPoints(activity.points)})`
    }
    return needsPhoto && !photo && activity ? 'Adicione a foto para publicar' : 'Publicar Check-in'
  }

  // Na água, o "Faltam…" já traz o 💧: sem ícone, para a frase caber melhor.
  function publishIcon() {
    if (!isWater) return <Send className="size-4" />
    return waterMissingMl === 0 ? <Droplet className="size-4" /> : undefined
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
              <ActivityPicker
                activities={challenge.activities}
                selectedId={activity?.id ?? null}
                doneIds={today.doneActivityIds}
                disabled={today.isLoading || isCompressing}
                onSelect={selectActivity}
              />
              <DayOffButton
                cardsLeft={cardsLeft}
                blockedReason={dayOffBlockedReason}
                onClick={() => setMode('day_off')}
              />
            </div>

            {activity?.counts_as_workout && (
              <TogetherToggle
                checked={effectiveTogether}
                bonusPoints={challenge.together_bonus_pts}
                onChange={setTrainedTogether}
                lockedMessage={togetherLockedMessage}
              />
            )}

            {activity?.is_water && (
              <WaterCheckInSection
                goalMl={waterGoalMl}
                valueMl={water.ml}
                onChange={water.setMl}
                showCustomizeHint={showWaterHint}
                disabled={createCheckIn.isPending || waterGoal.isLoading}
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
                <PageSection title="Legenda" aside="Opcional">
                  <Card>
                    <TextArea
                      aria-label="Legenda para o diário"
                      placeholder={
                        activity.counts_as_workout
                          ? 'Como foi o treino de hoje? Conta para o seu parceiro…'
                          : 'Quer contar algo para o seu parceiro?'
                      }
                      maxLength={CAPTION_MAX}
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                      hint={
                        caption.length >= CAPTION_MAX
                          ? `${caption.length}/${CAPTION_MAX} · Limite de caracteres atingido`
                          : `${caption.length}/${CAPTION_MAX}`
                      }
                    />
                  </Card>
                </PageSection>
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
            <Button
              fullWidth
              isLoading={createCheckIn.isPending}
              disabled={!canPublish}
              onClick={handlePublish}
              leftIcon={publishIcon()}
            >
              {publishLabel()}
            </Button>
          )}
        </BottomActionBar>
      )}

      {confirmingDiscard && (
        <Sheet
          title="Descartar check-in?"
          description="O que você preencheu (atividade, foto e texto) não será salvo."
          onClose={() => setConfirmingDiscard(false)}
        >
          <div className="flex flex-col gap-2">
            <Button variant="danger" fullWidth onClick={leave}>
              Descartar
            </Button>
            <Button variant="tonal" fullWidth onClick={() => setConfirmingDiscard(false)}>
              Continuar editando
            </Button>
          </div>
        </Sheet>
      )}
    </div>
  )
}
