import { CHALLENGE_MODES } from '@/constants/challengeModes'
import { useChallenge } from '@/contexts/ChallengeContext'
import { CaptionField } from './CaptionField'
import { EffortSelector } from './EffortSelector'
import { RepeatedCategoryNotice } from './picker/RepeatedCategoryNotice'
import { ProofPicker } from './ProofPicker'
import { ShareToggle } from './ShareToggle'
import { TogetherToggle } from './TogetherToggle'
import type { useCheckInForm } from './useCheckInForm'
import { WaterCheckInSection } from './water/WaterCheckInSection'

/** O que preencher depois de escolher a atividade: "junto", água, foto, esforço e legenda. */
export function CheckInForm({ form }: { form: ReturnType<typeof useCheckInForm> }) {
  const { challenge, me, partner, duel, other } = useChallenge()
  const { activity, share, water } = form
  if (!activity) return null

  return (
    <>
      {form.repeatedCategory && (
        <RepeatedCategoryNotice categoryName={activity.name} points={Number(activity.points)} />
      )}

      {other && share && (
        <ShareToggle
          title={`Vale também em ${other.challenge.name}`}
          detail={[CHALLENGE_MODES[other.challenge.mode].label, share.detail].filter(Boolean).join(' · ')}
          mode={other.challenge.mode}
          checked={form.wantsShare}
          onChange={form.setWantsShare}
          blockedReason={share.blockedReason}
          notice={
            other.duel &&
            `O casal adversário também verá ${form.needsPhoto ? 'a foto e a legenda' : 'este check-in e a legenda'}.`
          }
        />
      )}

      {activity.counts_as_workout && (
        <TogetherToggle
          checked={form.together}
          bonusPoints={challenge.together_bonus_pts}
          couple={partner ? [me, partner] : [me]}
          partnerName={form.partnerName}
          bonusTarget={duel ? 'no placar do casal' : 'na meta do casal'}
          onChange={form.setTogether}
          lockedMessage={form.togetherLockedMessage}
        />
      )}

      {form.isWater ? (
        <WaterCheckInSection
          goalMl={water.goalMl}
          valueMl={water.draft.ml}
          onChange={water.draft.setMl}
          showCustomizeHint={water.showCustomizeHint}
          disabled={form.isPending || water.isGoalLoading}
        />
      ) : (
        <ProofPicker
          key={activity.id}
          proof={activity.proof}
          onChange={form.setPhoto}
          onCompressingChange={form.setIsCompressing}
        />
      )}

      {activity.counts_as_workout && <EffortSelector value={form.effort} onChange={form.setEffort} color={me.color} />}
      <CaptionField value={form.caption} onChange={form.setCaption} isWorkout={activity.counts_as_workout} />
    </>
  )
}
