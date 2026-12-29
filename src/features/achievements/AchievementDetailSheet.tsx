import { CheckCircle2, Lock, Quote, RotateCcw } from 'lucide-react'
import { Confetti } from '@/components/brand/Confetti'
import { Button, Sheet } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { firstName } from '@/lib/names'
import { ShareButton } from '@/features/share/ShareButton'
import { achievementShareContent, achievementShareText } from '@/features/share/shareContent'
import { canWinAgain, type AchievementItem, type AchievementStatus } from '@/lib/achievements'
import { AchievementMedal } from './AchievementMedal'
import { MEDAL_TONES } from './medalStyles'

type AchievementDetailSheetProps = {
  item: AchievementItem
  partnerName: string | null
  timezone: string
  onClose: () => void
}

/** "14/12/2026" no fuso do desafio. */
function formatFullDate(iso: string, timezone: string) {
  return new Date(iso).toLocaleDateString('pt-BR', { timeZone: timezone })
}

/**
 * Detalhe de uma medalha: o que precisa fazer, frase motivacional e a
 * situação (do casal, ou a minha e a do parceiro nas individuais). Se já é
 * minha e repete, mostra quanto falta para ganhar de novo neste desafio.
 */
export function AchievementDetailSheet({ item, partnerName, timezone, onClose }: AchievementDetailSheetProps) {
  const { definition, mine, partner } = item
  const tone = MEDAL_TONES[definition.tone]
  const isCouple = definition.scope !== 'individual'
  const unlocked = mine.times > 0
  const { me } = useChallenge()

  return (
    <Sheet
      title={definition.name}
      description={unlocked ? definition.requirement : `Como desbloquear: ${definition.requirement}`}
      hero={
        unlocked ? (
          // Desbloqueada: confete leve e a medalha entrando com um "pulinho".
          <div className="relative flex h-28 w-full items-center justify-center">
            <Confetti />
            <AchievementMedal definition={definition} unlocked times={mine.times} size="lg" pop />
          </div>
        ) : (
          <AchievementMedal definition={definition} unlocked={false} size="lg" />
        )
      }
      onClose={onClose}
      footer={
        <div className="flex flex-col gap-2">
          {/* Só a medalha desbloqueada (do casal ou minha) vira card para compartilhar; as privadas, nunca. */}
          {unlocked && !definition.isPrivate && (
            <ShareButton
              label="Compartilhar conquista"
              content={achievementShareContent(definition, firstName(me.profile.display_name))}
              shareText={achievementShareText(definition)}
              prepareOnMount
            />
          )}
          <Button variant="outline" fullWidth onClick={onClose}>
            Fechar
          </Button>
        </div>
      }
    >
      <p className={cn('flex gap-2 rounded-2xl border-2 p-4 text-body-md text-on-surface', tone.soft)}>
        <Quote aria-hidden className={cn('mt-0.5 size-4 shrink-0', tone.text)} />
        {definition.phrase}
      </p>

      <ul className="flex flex-col gap-2">
        <StatusRow label={isCouple ? 'Casal' : 'Você'} status={mine} unit={definition.unit} barClass={tone.bar} timezone={timezone} />
        {partner && partnerName && (
          <StatusRow label={partnerName} status={partner} unit={definition.unit} barClass={tone.bar} timezone={timezone} />
        )}
        {canWinAgain(item) && (
          <li className="flex flex-col gap-2 px-4 pt-1">
            <div className="flex items-center justify-between gap-3 text-body-sm font-bold text-on-surface-variant">
              <span className="inline-flex items-center gap-1.5">
                <RotateCcw className="size-3.5 shrink-0" aria-hidden /> Ganhar de novo neste desafio
              </span>
              <ProgressText status={mine} unit={definition.unit} />
            </div>
            <ProgressTrack label="Progresso para ganhar de novo" status={mine} barClass={tone.bar} />
          </li>
        )}
      </ul>

      {definition.isPrivate && (
        <p className="flex items-center justify-center gap-1.5 text-body-sm text-on-surface-variant">
          <Lock className="size-3.5 shrink-0" aria-hidden /> Só você vê esta conquista
        </p>
      )}
    </Sheet>
  )
}

type StatusRowProps = {
  label: string
  status: AchievementStatus
  unit?: string
  barClass: string
  timezone: string
}

/** "3 de 7 dias" */
function ProgressText({ status, unit }: Pick<StatusRowProps, 'status' | 'unit'>) {
  if (status.target === null) return null
  return (
    <span className="shrink-0 text-body-sm font-bold text-on-surface-variant tabular-nums">
      {formatNumber(status.progress)} de {formatNumber(status.target)}
      {unit ? ` ${unit}` : ''}
    </span>
  )
}

function ProgressTrack({ label, status, barClass }: Pick<StatusRowProps, 'label' | 'status' | 'barClass'>) {
  if (status.target === null) return null
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={status.target}
      aria-valuenow={status.progress}
      className="h-2 w-full overflow-hidden rounded-full bg-surface-container-high"
    >
      <div
        className={cn('h-full rounded-full', barClass)}
        style={{ width: `${Math.min(100, (status.progress / status.target) * 100)}%` }}
      />
    </div>
  )
}

function StatusRow({ label, status, unit, barClass, timezone }: StatusRowProps) {
  const { times, firstUnlockedAt, lastUnlockedAt, target } = status
  return (
    <li className="flex flex-col gap-2 rounded-2xl border-2 border-stroke bg-surface-container-lowest px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <span className="truncate font-display text-[15px] font-extrabold text-on-surface">{label}</span>
        {firstUnlockedAt ? (
          <span className="inline-flex shrink-0 items-center gap-1 text-body-sm font-bold text-success">
            <CheckCircle2 aria-hidden className="size-4" />
            Desbloqueado em {formatFullDate(firstUnlockedAt, timezone)}
          </span>
        ) : target === null ? (
          <span className="shrink-0 text-body-sm font-bold text-on-surface-variant">Não vale neste desafio</span>
        ) : (
          <ProgressText status={status} unit={unit} />
        )}
      </div>
      {times > 1 && lastUnlockedAt && (
        <p className="text-body-sm text-on-surface-variant">
          Ganha {times} vezes, a última em {formatFullDate(lastUnlockedAt, timezone)}
        </p>
      )}
      {times === 0 && <ProgressTrack label={`Progresso de ${label}`} status={status} barClass={barClass} />}
    </li>
  )
}
