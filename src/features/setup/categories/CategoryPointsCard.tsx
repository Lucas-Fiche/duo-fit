import { List } from 'lucide-react'
import { ActivityIcon, Stepper, Toggle } from '@/components/ui'
import { formatPoints } from '@/constants/activities'
import type { CategorySetting } from '@/constants/activityCatalog'
import { MAX_ACTIVITY_POINTS, MIN_ACTIVITY_POINTS } from '@/lib/activityPoints'
import { CATEGORY_TONE, type CategoryTone } from '@/lib/categoryTone'
import { cn } from '@/lib/cn'

type Props = {
  name: string
  icon: string
  /** Linha embaixo do nome (hábitos: "Garrafinhas, sem foto"). As categorias de treino não têm. */
  subtitle?: string
  tone: CategoryTone
  setting: CategorySetting
  onChange: (setting: CategorySetting) => void
  /** Só nas categorias de treino: abre a lista de modalidades. */
  onShowModalities?: () => void
}

/**
 * Card de uma categoria de treino ou hábito no Setup: liga/desliga e,
 * se ligado, os pontos (de 0,5 em 0,5). Desligado, o card fica apagado e
 * os pontos somem (não vão para o desafio).
 */
export function CategoryPointsCard({ name, icon, subtitle, tone, setting, onChange, onShowModalities }: Props) {
  const styles = CATEGORY_TONE[tone]

  return (
    <li
      className={cn(
        'flex flex-col gap-3 rounded-md border-2 border-b-4 px-3 py-3 transition-colors duration-[120ms]',
        setting.enabled ? styles.card : 'border-stroke bg-surface-container-low',
      )}
    >
      <div className="flex items-center gap-3">
        <span
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-full',
            setting.enabled ? styles.icon : 'bg-surface-container-high text-on-surface-variant',
          )}
        >
          <ActivityIcon icon={icon} className="size-5" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span
            className={cn(
              'font-display text-title-md tracking-tight',
              setting.enabled ? 'text-on-surface' : 'text-on-surface-variant',
            )}
          >
            {name}
          </span>
          {subtitle && (
            <span className="text-body-sm text-on-surface-variant">{setting.enabled ? subtitle : 'Desativada'}</span>
          )}
          {onShowModalities && (
            // Fica visível mesmo desativada: ajuda a decidir se vale ativar.
            <button
              type="button"
              onClick={onShowModalities}
              className={cn(
                '-my-1 inline-flex min-h-8 items-center gap-1 self-start font-display text-label-lg font-extrabold',
                styles.text,
              )}
            >
              <List className="size-3.5" aria-hidden />
              Ver atividades
            </button>
          )}
        </span>
        <Toggle
          label={`Ativar ${name}`}
          tone={tone}
          checked={setting.enabled}
          onChange={(enabled) => onChange({ ...setting, enabled })}
        />
      </div>

      {setting.enabled && (
        <div className={cn('flex items-center justify-between gap-3 border-t-2 pt-2.5', styles.line)}>
          <span className="text-body-sm text-on-surface-variant">Pontos por check-in</span>
          <Stepper
            label={`pontos de ${name}`}
            value={setting.points}
            min={MIN_ACTIVITY_POINTS}
            max={MAX_ACTIVITY_POINTS}
            step={0.5}
            formatValue={formatPoints}
            valueClassName={styles.text}
            buttonClassName={styles.button}
            onChange={(points) => onChange({ ...setting, points })}
          />
        </div>
      )}
    </li>
  )
}
