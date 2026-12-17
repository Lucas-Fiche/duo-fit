import { RefreshCw } from 'lucide-react'
import { ActivityIcon, Button } from '@/components/ui'
import { formatPoints } from '@/constants/activities'
import { findModalityIcon, findWorkoutCategory } from '@/constants/activityCatalog'
import { activityTone, CATEGORY_TONE } from '@/lib/categoryTone'
import { cn } from '@/lib/cn'
import { choiceName, type CheckInChoice } from '../selection'

type Props = {
  choice: CheckInChoice
  disabled?: boolean
  /** "Trocar": volta para a lista completa de atividades. */
  onChange: () => void
}

/**
 * A atividade escolhida, sozinha no lugar da lista: com ela escolhida, o
 * Novo Check-in mostra só o que falta preencher (junto, foto, esforço e
 * legenda). "Trocar" abre a lista de novo.
 */
export function SelectedChoiceCard({ choice, disabled, onChange }: Props) {
  const { activity, modality } = choice
  const tone = CATEGORY_TONE[activityTone(activity)]
  const category = findWorkoutCategory(activity.category_key)
  const icon = (modality && findModalityIcon(modality)) || activity.icon
  // Modalidade de uma categoria: "Funcional" com "Força & Academia" embaixo.
  const subtitle = modality && category ? category.name : null

  return (
    <div className={cn('flex items-center gap-3 rounded-2xl border-2 border-b-4 px-3.5 py-3', tone.selected)}>
      <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-full', tone.selectedIcon)}>
        <ActivityIcon icon={icon} className="size-5" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate font-display text-title-md tracking-tight text-on-surface">{choiceName(choice)}</span>
        <span className="text-body-sm text-on-surface-variant">
          {subtitle ? `${subtitle} • ` : ''}
          <span className={cn('font-bold', tone.text)}>{formatPoints(Number(activity.points))}</span>
        </span>
      </span>
      <Button
        variant="tonal"
        size="sm"
        leftIcon={<RefreshCw className="size-3.5" />}
        disabled={disabled}
        onClick={onChange}
      >
        Trocar
      </Button>
    </div>
  )
}
