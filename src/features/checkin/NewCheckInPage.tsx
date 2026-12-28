import { Shield } from 'lucide-react'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { BottomActionBar } from '@/components/layout/BottomActionBar'
import type { FlashState } from '@/components/layout/FlashMessage'
import { Button, ErrorMessage } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useChallengeTiming } from '@/hooks/useChallengeToday'
import { getErrorMessage } from '@/lib/errors'
import { formatRemaining } from '@/lib/format'
import { CheckInForm } from './CheckInForm'
import { DayOffButton } from './DayOffButton'
import { DayOffPanel } from './DayOffPanel'
import { DiscardSheet } from './DiscardSheet'
import { InfoNotice } from './InfoNotice'
import { NewCheckInHeader } from './NewCheckInHeader'
import { NotStartedCard } from './NotStartedCard'
import { ActivitySelector } from './picker/ActivitySelector'
import { PublishButton } from './PublishButton'
import { ShareToggle } from './ShareToggle'
import { useCheckInForm } from './useCheckInForm'
import { useDayOffForm } from './useDayOffForm'
import { useOtherChallengeDay } from './useOtherChallengeDay'

/** Novo Check-in (prints 3 e 3b), em dois modos: atividade (useCheckInForm) e Day Off (useDayOffForm). */
export function NewCheckInPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { challenge, other } = useChallenge()
  const { hasStarted } = useChallengeTiming()
  const [mode, setMode] = useState<'activity' | 'day_off'>('activity')
  const [confirmingDiscard, setConfirmingDiscard] = useState(false)

  const finish = (flash: string) => navigate('/', { replace: true, state: { flash } satisfies FlashState })
  // Com dois desafios: este check-in (ou Day Off) vale também no outro?
  const otherDay = useOtherChallengeDay()
  const form = useCheckInForm({ otherDay, onPublished: finish })
  const dayOff = useDayOffForm({ otherDay, onActivated: finish })
  const error = mode === 'activity' ? form.error : dayOff.error

  // Fecha o modal: volta para a tela anterior, ou para a Home se abriu direto pelo link.
  const leave = () => (location.key === 'default' ? navigate('/') : navigate(-1))
  // Já escolheu algo? Pergunta antes de jogar fora (atividade, foto ou texto).
  const close = () => (form.hasDraft || dayOff.hasDraft ? setConfirmingDiscard(true) : leave())

  return (
    <div className="mx-auto min-h-dvh max-w-md pb-action-bar">
      <NewCheckInHeader onClose={close} />

      <main className="flex flex-col gap-7 px-4 pt-5">
        {!hasStarted ? (
          <NotStartedCard startDate={challenge.start_date} />
        ) : mode === 'day_off' ? (
          <DayOffPanel
            cardsLeft={dayOff.cardsLeft ?? 0}
            reason={dayOff.reason}
            onReasonChange={dayOff.setReason}
            onCancel={() => setMode('activity')}
            shareToggle={
              other &&
              otherDay && (
                <ShareToggle
                  title={`Usar também em ${other.challenge.name}`}
                  detail={`Gasta 1 Day Off de lá (${formatRemaining(otherDay.cardsLeft).toLowerCase()})`}
                  mode={other.challenge.mode}
                  checked={dayOff.wantsInOther}
                  onChange={dayOff.setWantsInOther}
                  blockedReason={otherDay.dayOffBlockedReason}
                />
              )
            }
          />
        ) : (
          <>
            {dayOff.isActive && (
              <InfoNotice>Você está de Day Off hoje. Se registrar um treino, o Day Off volta para o seu saldo.</InfoNotice>
            )}

            {/* Atividades + Day Off ficam juntos: são as opções do dia. */}
            <div className="flex flex-col gap-2.5">
              <ActivitySelector
                activities={challenge.activities}
                day={form.day}
                choice={form.choice}
                disabled={form.isPickerDisabled}
                onChoose={form.selectChoice}
                onClear={form.clearChoice}
              />
              {!form.choice && (
                <DayOffButton
                  cardsLeft={dayOff.cardsLeft}
                  blockedReason={dayOff.blockedReason}
                  onClick={() => setMode('day_off')}
                />
              )}
            </div>

            <CheckInForm form={form} />
          </>
        )}

        <ErrorMessage message={error ? getErrorMessage(error) : null} />
      </main>

      {hasStarted && (
        <BottomActionBar>
          {mode === 'day_off' ? (
            <Button
              variant="cooperative"
              fullWidth
              isLoading={dayOff.isPending}
              disabled={dayOff.blockedReason !== null}
              onClick={dayOff.activate}
              leftIcon={<Shield className="size-4" />}
            >
              Ativar Day Off (usar 1 de {dayOff.cardsLeft ?? 0})
            </Button>
          ) : (
            <PublishButton
              activity={form.activity}
              missingPhoto={form.missingPhoto}
              waterMissingMl={form.water.missingMl}
              isLoading={form.isPending}
              disabled={!form.canPublish}
              onClick={form.publish}
            />
          )}
        </BottomActionBar>
      )}

      {confirmingDiscard && <DiscardSheet onDiscard={leave} onCancel={() => setConfirmingDiscard(false)} />}
    </div>
  )
}
