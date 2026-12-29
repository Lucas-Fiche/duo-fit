import { useNavigate } from 'react-router'
import { Confetti } from '@/components/brand/Confetti'
import { Mascot } from '@/components/brand/Mascot'
import { Button, Sheet } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { cn } from '@/lib/cn'
import { firstName } from '@/lib/names'
import { ShareButton } from '@/features/share/ShareButton'
import { achievementShareContent, achievementShareText } from '@/features/share/shareContent'
import { AchievementMedal } from './AchievementMedal'
import { MEDAL_TONES } from './medalStyles'
import { useAchievementCelebration } from './useAchievementCelebration'

/**
 * "Conquista Desbloqueada! 🏆": aparece por cima de qualquer aba quando
 * surge uma conquista nova (normalmente logo depois de um check-in, meu ou
 * do parceiro). Montada uma vez no AppShell; com várias novas, uma por vez.
 */
export function AchievementCelebration() {
  const { challenge } = useChallenge()
  return <CelebrationQueue key={challenge.id} />
}

function CelebrationQueue() {
  const { current, remaining, dismiss } = useAchievementCelebration()
  const { me } = useChallenge()
  const navigate = useNavigate()
  if (!current) return null

  const { definition, mine } = current
  const tone = MEDAL_TONES[definition.tone]

  function openBook() {
    dismiss()
    void navigate('/diario?livro=1')
  }

  return (
    <Sheet
      // Nova conquista = nova folha (refaz a animação e o foco).
      key={definition.key}
      title="Conquista Desbloqueada! 🏆"
      hero={
        <div className="relative flex h-36 w-full justify-center">
          <Confetti />
          <Mascot pose="goal-reached" className="mascot-hop w-40" />
        </div>
      }
      onClose={dismiss}
      footer={
        <div className="flex flex-col gap-2">
          {!definition.isPrivate && (
            <ShareButton
              label="Compartilhar conquista"
              content={achievementShareContent(definition, firstName(me.profile.display_name))}
              shareText={achievementShareText(definition)}
              prepareOnMount
            />
          )}
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={openBook}>
              Ver no Livro
            </Button>
            <Button className="flex-1" onClick={dismiss}>
              {remaining > 0 ? `Próxima (${remaining})` : 'Uhuu!'}
            </Button>
          </div>
        </div>
      }
    >
      <div className={cn('flex items-center gap-4 rounded-2xl border-2 p-4', tone.soft)}>
        <AchievementMedal definition={definition} unlocked times={mine.times} pop />
        <div className="flex min-w-0 flex-col gap-1">
          <p className="font-display text-[19px] leading-tight font-extrabold text-on-surface">{definition.name}</p>
          <p className="text-body-sm text-on-surface-variant">
            {mine.times > 1 ? `Ganha pela ${mine.times}ª vez!` : definition.requirement}
          </p>
        </div>
      </div>
      <p className="text-center text-body-md text-on-surface-variant">{definition.phrase}</p>
    </Sheet>
  )
}
